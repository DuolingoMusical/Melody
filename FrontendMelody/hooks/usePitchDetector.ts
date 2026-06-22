import { useCallback, useEffect, useRef, useState } from "react";

// ── Note mapping ─────────────────────────────────────────────
const NOTE_NAMES = ["Do","Do#","Re","Re#","Mi","Fa","Fa#","Sol","Sol#","La","La#","Si"];

export function freqToNote(freq: number): { note: string; octave: number; cents: number } | null {
  if (freq <= 50 || freq > 2500) return null;
  const noteNum = 12 * Math.log2(freq / 440) + 69;
  const rounded  = Math.round(noteNum);
  const cents    = Math.round((noteNum - rounded) * 100);
  const note     = NOTE_NAMES[((rounded % 12) + 12) % 12];
  const octave   = Math.floor(rounded / 12) - 1;
  return { note, octave, cents };
}

// ── YIN Pitch Detection Algorithm ───────────────────────────
// YIN (de Cheveigne & Kawahara, 2002) es mucho más preciso que la
// detección por pico FFT para voz e instrumentos con armónicos
// complejos. Elimina casi por completo los errores de octava.
//
// 1) Función de diferencia cuadrática  d(τ)
// 2) Función de diferencia normalizada (CMNDF)
// 3) Umbral absoluto: primer τ < threshold
// 4) Interpolación parabólica para precisión sub-sample
//
// Optimizaciones: procesamos solo los primeros `bufferSize` muestras
// y limitamos el rango τ al equivalente de 60–2500 Hz.

const YIN_THRESHOLD = 0.12;  // Umbral de confianza (más bajo = más estricto)

function detectYIN(timeDomainData: Float32Array, sampleRate: number): number {
  const N      = timeDomainData.length;
  // Limitar rango de periodo τ a frecuencias musicales relevantes
  const tauMin = Math.floor(sampleRate / 2500); // ~2500 Hz máximo
  const tauMax = Math.min(Math.floor(sampleRate / 60), Math.floor(N / 2) - 1); // ~60 Hz mínimo

  if (tauMax <= tauMin) return -1;

  // ── Paso 1: Función de diferencia cuadrática (optimizada) ──
  // d(τ) = Σ_{j=0}^{W-τ} (x(j) - x(j+τ))²
  // Usamos la forma expandida: d(τ) = r(0) + r(τ,τ) - 2·r(0,τ)
  // donde r(τ1,τ2) = Σ x(j+τ1)·x(j+τ2)
  const diff = new Float32Array(tauMax + 1);
  diff[0] = 1;

  // Autocorrelación acumulada usando ventana deslizante
  let runSum = 0;
  for (let j = 0; j < tauMax; j++) {
    const v = timeDomainData[j];
    runSum += v * v;
  }

  for (let tau = 1; tau <= tauMax; tau++) {
    let d = 0;
    for (let j = 0; j < tauMax; j++) {
      const delta = timeDomainData[j] - timeDomainData[j + tau];
      d += delta * delta;
    }
    diff[tau] = d;
  }

  // ── Paso 2: CMNDF — Cumulative Mean Normalized Difference ──
  // Elimina sesgo del estimador hacia τ pequeños
  let cumulativeSum = 0;
  const cmndf = new Float32Array(tauMax + 1);
  cmndf[0] = 1;
  for (let tau = 1; tau <= tauMax; tau++) {
    cumulativeSum += diff[tau];
    cmndf[tau] = cumulativeSum > 0 ? diff[tau] * tau / cumulativeSum : 0;
  }

  // ── Paso 3: Umbral absoluto ────────────────────────────────
  // Encontrar primer τ donde CMNDF < threshold (mínimo local)
  let bestTau = -1;
  for (let tau = tauMin; tau <= tauMax; tau++) {
    if (cmndf[tau] < YIN_THRESHOLD) {
      // Buscar el mínimo real en esta zona
      while (tau + 1 <= tauMax && cmndf[tau + 1] < cmndf[tau]) {
        tau++;
      }
      bestTau = tau;
      break;
    }
  }

  // Fallback: mínimo global si no se encontró nada bajo el umbral
  if (bestTau === -1) {
    let minVal = Infinity;
    for (let tau = tauMin; tau <= tauMax; tau++) {
      if (cmndf[tau] < minVal) { minVal = cmndf[tau]; bestTau = tau; }
    }
    // Si el mínimo global sigue siendo alto, no hay pitch claro
    if (minVal > 0.35) return -1;
  }

  // ── Paso 4: Interpolación parabólica (precisión sub-sample) ──
  if (bestTau > 0 && bestTau < tauMax) {
    const y1 = cmndf[bestTau - 1];
    const y2 = cmndf[bestTau];
    const y3 = cmndf[bestTau + 1];
    const denom = y1 - 2 * y2 + y3;
    const delta = denom !== 0 ? 0.5 * (y1 - y3) / denom : 0;
    bestTau = bestTau - delta;
  }

  return sampleRate / bestTau;
}

// ── Throttle: cuánto esperar entre actualizaciones de estado (ms) ──
// rAF sigue corriendo a ~60fps para análisis de audio;
// React solo se re-renderiza cada ~80ms.
const STATE_UPDATE_INTERVAL_MS = 80;

// ── Hook público ──────────────────────────────────────────────
export interface PitchState {
  note: string;        // e.g. "La"
  octave: number;      // e.g. 4
  cents: number;       // -50 to +50
  frequency: number;   // Hz
  volume: number;      // 0-255 (raw loudness)
  isListening: boolean;
  error: string;
  start: () => Promise<void>;
  stop: () => void;
}

export function usePitchDetector(): PitchState {
  const [note,        setNote]        = useState("");
  const [octave,      setOctave]      = useState(4);
  const [cents,       setCents]       = useState(0);
  const [frequency,   setFrequency]   = useState(0);
  const [volume,      setVolume]      = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [error,       setError]       = useState("");

  const ctxRef      = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode  | null>(null);
  const streamRef   = useRef<MediaStream  | null>(null);
  const rafRef      = useRef<number       | null>(null);

  // Throttle state updates
  const lastUpdateRef  = useRef(0);
  // Track previous values to avoid no-op setState calls
  const prevNoteRef    = useRef("");
  const prevFreqRef    = useRef(0);
  const prevCentsRef   = useRef(0);
  const prevOctaveRef  = useRef(4);
  const prevVolumeRef  = useRef(0);

  const stop = useCallback(() => {
    if (rafRef.current)    cancelAnimationFrame(rafRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (ctxRef.current && ctxRef.current.state !== "closed") ctxRef.current.close();
    rafRef.current = null; streamRef.current = null; ctxRef.current = null;
    setIsListening(false);
    setNote(""); setFrequency(0); setVolume(0);
    prevNoteRef.current = ""; prevFreqRef.current = 0; prevVolumeRef.current = 0;
  }, []);

  const start = useCallback(async () => {
    try {
      setError("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      streamRef.current = stream;

      const ctx = new AudioContext();
      ctxRef.current = ctx;

      // YIN trabaja en el dominio del tiempo — usamos buffer más grande
      // para mayor resolución en frecuencias bajas (guitarra, bajo, voz)
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0.0; // Sin suavizado — YIN es estable solo
      analyserRef.current = analyser;

      ctx.createMediaStreamSource(stream).connect(analyser);
      setIsListening(true);

      // Buffer reutilizable para el dominio del tiempo (evita GC)
      const timeDom     = new Float32Array(analyser.fftSize);
      const timeDomByte = new Uint8Array(analyser.fftSize); // para volumen RMS

      const loop = () => {
        // ── Análisis de audio a ~60fps ──────────────────────────
        analyser.getFloatTimeDomainData(timeDom);

        // Volumen RMS
        analyser.getByteTimeDomainData(timeDomByte);
        let sum = 0;
        for (let i = 0; i < timeDomByte.length; i++) {
          const v = (timeDomByte[i] - 128) / 128;
          sum += v * v;
        }
        const vol = Math.round(Math.sqrt(sum / timeDomByte.length) * 255);

        // Detección de pitch con YIN
        const freq = detectYIN(timeDom, ctx.sampleRate);

        // ── Throttle: actualizar estado React cada 80ms ─────────
        const now = performance.now();
        if (now - lastUpdateRef.current >= STATE_UPDATE_INTERVAL_MS) {
          lastUpdateRef.current = now;

          if (Math.abs(vol - prevVolumeRef.current) > 3) {
            prevVolumeRef.current = vol;
            setVolume(vol);
          }

          if (freq > 0) {
            const roundedFreq = Math.round(freq * 10) / 10;
            if (roundedFreq !== prevFreqRef.current) {
              prevFreqRef.current = roundedFreq;
              setFrequency(roundedFreq);
            }
            const result = freqToNote(freq);
            if (result) {
              if (result.note !== prevNoteRef.current) {
                prevNoteRef.current = result.note;
                setNote(result.note);
              }
              if (result.octave !== prevOctaveRef.current) {
                prevOctaveRef.current = result.octave;
                setOctave(result.octave);
              }
              if (result.cents !== prevCentsRef.current) {
                prevCentsRef.current = result.cents;
                setCents(result.cents);
              }
            }
          } else if (prevFreqRef.current !== 0) {
            prevFreqRef.current = 0;
            prevNoteRef.current = "";
            setFrequency(0);
            setNote("");
          }
        }

        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);

    } catch (e: unknown) {
      const err = e as { name?: string };
      const msg = err?.name === "NotAllowedError"
        ? "Permiso de micrófono denegado. Habilítalo en el navegador."
        : "No se pudo acceder al micrófono.";
      setError(msg);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => () => stop(), [stop]);

  return { note, octave, cents, frequency, volume, isListening, error, start, stop };
}
