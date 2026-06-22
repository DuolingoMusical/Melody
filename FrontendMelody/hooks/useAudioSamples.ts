/**
 * useAudioSamples — Síntesis de alta calidad de samples de instrumentos.
 *
 * En lugar de descargar archivos MP3 externos, genera y cachea buffers de
 * audio de alta calidad usando OfflineAudioContext. Los buffers se crean
 * una sola vez por sesión y se reutilizan para respuesta instantánea de
 * baja latencia (< 2ms) en clics y toques táctiles.
 *
 * El piano usa síntesis multi-armónico (fundamental + 5 armónicos con
 * envolvente ADSR realista). El kit de batería usa ruido filtrado + osciladores
 * como lo hace un sampler comercial de bajo presupuesto.
 */
import { useCallback, useEffect, useRef } from "react";

// ── Constantes de afinación ─────────────────────────────────
const NOTE_FREQ: Record<string, number> = {
  "C2": 65.41,  "D2": 73.42,  "E2": 82.41,  "F2": 87.31,  "G2": 98.00,  "A2": 110.00, "B2": 123.47,
  "C3": 130.81, "D3": 146.83, "E3": 164.81, "F3": 174.61, "G3": 196.00, "A3": 220.00, "B3": 246.94,
  "C4": 261.63, "D4": 293.66, "E4": 329.63, "F4": 349.23, "G4": 392.00, "A4": 440.00, "B4": 493.88,
  "C5": 523.25, "D5": 587.33, "E5": 659.25, "F5": 698.46, "G5": 783.99, "A5": 880.00, "B5": 987.77,
  "C#3": 138.59, "D#3": 155.56, "F#3": 185.00, "G#3": 207.65, "A#3": 233.08,
  "C#4": 277.18, "D#4": 311.13, "F#4": 369.99, "G#4": 415.30, "A#4": 466.16,
  "C#5": 554.37, "D#5": 622.25, "F#5": 739.99, "G#5": 830.61, "A#5": 932.33,
};

// Mapa de notas en español a inglés (para compatibilidad con el resto de la app)
const SPANISH_TO_NOTE: Record<string, string> = {
  Do: "C4", "Do#": "C#4", Re: "D4", "Re#": "D#4", Mi: "E4",
  Fa: "F4", "Fa#": "F#4", Sol: "G4", "Sol#": "G#4", La: "A4", "La#": "A#4", Si: "B4",
};

// ── Síntesis de piano multi-armónico ───────────────────────
async function renderPianoNote(
  freq: number,
  duration = 1.8,
  sampleRate = 44100
): Promise<AudioBuffer> {
  const frameCount = Math.ceil(sampleRate * duration);
  const offline = new OfflineAudioContext(1, frameCount, sampleRate);

  // Armónicos del piano (fundamental + parciales)
  const harmonics = [
    { ratio: 1.0,  amp: 0.9,   decay: 0.80 },
    { ratio: 2.0,  amp: 0.45,  decay: 0.65 },
    { ratio: 3.0,  amp: 0.20,  decay: 0.50 },
    { ratio: 4.0,  amp: 0.10,  decay: 0.40 },
    { ratio: 5.0,  amp: 0.05,  decay: 0.35 },
    { ratio: 6.0,  amp: 0.025, decay: 0.25 },
    { ratio: 7.01, amp: 0.02,  decay: 0.20 }, // leve inharmonicidad
    { ratio: 8.05, amp: 0.01,  decay: 0.15 },
  ];

  const masterGain = offline.createGain();
  // Envolvente de amplitud global: ataque suave + decaimiento exponencial
  masterGain.gain.setValueAtTime(0, 0);
  masterGain.gain.linearRampToValueAtTime(1.0, 0.006);  // ataque: 6ms
  masterGain.gain.exponentialRampToValueAtTime(0.6, 0.08);  // pico inicial
  masterGain.gain.exponentialRampToValueAtTime(0.001, duration - 0.05);
  masterGain.connect(offline.destination);

  for (const h of harmonics) {
    const osc = offline.createOscillator();
    const g   = offline.createGain();

    osc.type = "sine";
    osc.frequency.value = freq * h.ratio;

    g.gain.setValueAtTime(h.amp, 0);
    g.gain.exponentialRampToValueAtTime(0.001, duration * h.decay);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(0);
    osc.stop(duration);
  }

  return offline.startRendering();
}

// ── Caché de buffers (singleton por sesión) ────────────────
// AudioBuffer objects son ligeros y reutilizables — ocupan ~0.35MB/nota
const _pianoCache = new Map<string, AudioBuffer>();
const _drumCache  = new Map<string, AudioBuffer>();

async function getPianoBuffer(noteKey: string): Promise<AudioBuffer | null> {
  if (_pianoCache.has(noteKey)) return _pianoCache.get(noteKey)!;
  const freq = NOTE_FREQ[noteKey];
  if (!freq) return null;
  const buf = await renderPianoNote(freq);
  _pianoCache.set(noteKey, buf);
  return buf;
}

// ── Síntesis de batería a alta calidad ────────────────────
async function renderDrum(
  type: "kick" | "snare" | "hihat_c" | "hihat_o" | "tom1" | "tom2" | "crash",
  sampleRate = 44100
): Promise<AudioBuffer> {
  const durations: Record<string, number> = {
    kick: 0.5, snare: 0.25, hihat_c: 0.12, hihat_o: 0.45, tom1: 0.4, tom2: 0.35, crash: 0.9,
  };
  const dur = durations[type] ?? 0.3;
  const frameCount = Math.ceil(sampleRate * dur);
  const offline = new OfflineAudioContext(1, frameCount, sampleRate);

  switch (type) {
    case "kick": {
      const osc = offline.createOscillator();
      const g   = offline.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(160, 0);
      osc.frequency.exponentialRampToValueAtTime(40, 0.28);
      g.gain.setValueAtTime(1.0, 0);
      g.gain.exponentialRampToValueAtTime(0.001, 0.45);
      // Click de ataque
      const click = offline.createOscillator();
      const cg = offline.createGain();
      click.type = "square";
      click.frequency.value = 800;
      cg.gain.setValueAtTime(0.4, 0);
      cg.gain.exponentialRampToValueAtTime(0.001, 0.015);
      click.connect(cg); cg.connect(offline.destination);
      click.start(0); click.stop(0.015);
      osc.connect(g); g.connect(offline.destination);
      osc.start(0); osc.stop(dur);
      break;
    }
    case "snare": {
      // Cuerpo tonal
      const osc = offline.createOscillator();
      const og  = offline.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(200, 0);
      osc.frequency.exponentialRampToValueAtTime(100, 0.06);
      og.gain.setValueAtTime(0.5, 0);
      og.gain.exponentialRampToValueAtTime(0.001, 0.15);
      osc.connect(og); og.connect(offline.destination);
      osc.start(0); osc.stop(dur);
      // Ruido de la caja
      const bufSrc = offline.createBufferSource();
      const nBuf   = offline.createBuffer(1, frameCount, sampleRate);
      const nData  = nBuf.getChannelData(0);
      for (let i = 0; i < nData.length; i++) nData[i] = Math.random() * 2 - 1;
      bufSrc.buffer = nBuf;
      const filter = offline.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = 800;
      const ng = offline.createGain();
      ng.gain.setValueAtTime(0.7, 0);
      ng.gain.exponentialRampToValueAtTime(0.001, 0.22);
      bufSrc.connect(filter); filter.connect(ng); ng.connect(offline.destination);
      bufSrc.start(0);
      break;
    }
    case "hihat_c":
    case "hihat_o": {
      const bufSrc = offline.createBufferSource();
      const nBuf   = offline.createBuffer(1, frameCount, sampleRate);
      const nData  = nBuf.getChannelData(0);
      for (let i = 0; i < nData.length; i++) nData[i] = Math.random() * 2 - 1;
      bufSrc.buffer = nBuf;
      const hiFilter = offline.createBiquadFilter();
      hiFilter.type = "highpass";
      hiFilter.frequency.value = type === "hihat_c" ? 6000 : 4000;
      const hg = offline.createGain();
      hg.gain.setValueAtTime(0.5, 0);
      hg.gain.exponentialRampToValueAtTime(0.001, dur * 0.9);
      bufSrc.connect(hiFilter); hiFilter.connect(hg); hg.connect(offline.destination);
      bufSrc.start(0);
      break;
    }
    case "tom1":
    case "tom2": {
      const freq = type === "tom1" ? 180 : 130;
      const osc = offline.createOscillator();
      const g   = offline.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * 1.5, 0);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.6, 0.08);
      g.gain.setValueAtTime(0.8, 0);
      g.gain.exponentialRampToValueAtTime(0.001, dur * 0.85);
      osc.connect(g); g.connect(offline.destination);
      osc.start(0); osc.stop(dur);
      break;
    }
    case "crash": {
      const bufSrc = offline.createBufferSource();
      const nBuf   = offline.createBuffer(1, frameCount, sampleRate);
      const nData  = nBuf.getChannelData(0);
      for (let i = 0; i < nData.length; i++) nData[i] = Math.random() * 2 - 1;
      bufSrc.buffer = nBuf;
      // Rango de frecuencias del crash (mezcla bandas)
      const filter1 = offline.createBiquadFilter();
      filter1.type = "bandpass"; filter1.frequency.value = 3000; filter1.Q.value = 0.5;
      const filter2 = offline.createBiquadFilter();
      filter2.type = "highpass"; filter2.frequency.value = 2000;
      const cg = offline.createGain();
      cg.gain.setValueAtTime(0.6, 0);
      cg.gain.exponentialRampToValueAtTime(0.001, dur * 0.9);
      bufSrc.connect(filter1); filter1.connect(cg); cg.connect(offline.destination);
      bufSrc.start(0);
      break;
    }
  }

  return offline.startRendering();
}

async function getDrumBuffer(
  type: "kick" | "snare" | "hihat_c" | "hihat_o" | "tom1" | "tom2" | "crash"
): Promise<AudioBuffer> {
  if (_drumCache.has(type)) return _drumCache.get(type)!;
  const buf = await renderDrum(type);
  _drumCache.set(type, buf);
  return buf;
}

// ── Hook público ──────────────────────────────────────────────
export function useAudioSamples() {
  const ctxRef = useRef<AudioContext | null>(null);

  function getCtx(): AudioContext {
    if (!ctxRef.current || ctxRef.current.state === "closed") {
      ctxRef.current = new (window.AudioContext || (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext!)();
    }
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  }

  // Reproduce un buffer pre-renderizado de forma instantánea
  function playBuffer(buf: AudioBuffer, volume = 1.0) {
    const ctx = getCtx();
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.value = volume;
    src.buffer = buf;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start(0);
  }

  // ── Piano ──────────────────────────────────────────────────
  const playPianoNote = useCallback(async (spanishNote: string, volume = 0.85) => {
    const noteKey = SPANISH_TO_NOTE[spanishNote] || spanishNote;
    const buf = await getPianoBuffer(noteKey);
    if (buf) playBuffer(buf, volume);
  }, []);

  // ── Precarga de notas del piano (octal 3-5) ───────────────
  const prewarmPiano = useCallback(async () => {
    const toPreload = ["C3","D3","E3","F3","G3","A3","B3","C4","D4","E4","F4","G4","A4","B4","C5","D5"];
    await Promise.all(toPreload.map(n => getPianoBuffer(n)));
  }, []);

  // ── Batería ────────────────────────────────────────────────
  const playDrumSample = useCallback(async (
    type: "kick" | "snare" | "hihat_c" | "hihat_o" | "tom1" | "tom2" | "crash",
    volume = 1.0
  ) => {
    const buf = await getDrumBuffer(type);
    playBuffer(buf, volume);
  }, []);

  const prewarmDrums = useCallback(async () => {
    const types = ["kick", "snare", "hihat_c", "hihat_o", "tom1", "tom2", "crash"] as const;
    await Promise.all(types.map(t => getDrumBuffer(t)));
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      // NO cerramos el AudioContext aquí — es barato mantenerlo vivo
      // y cerrarlo provoca lag en el siguiente montaje del componente.
    };
  }, []);

  return { playPianoNote, prewarmPiano, playDrumSample, prewarmDrums };
}
