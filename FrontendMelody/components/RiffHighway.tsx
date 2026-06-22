"use client";
import React from "react";
import type { PitchState } from "../hooks/usePitchDetector";

// ─── "Highway" de notas tipo Guitar Hero, para practicar riffs de guitarra ─
// Las notas se desplazan de derecha a izquierda hacia la línea de impacto,
// cubriendo las 6 cuerdas reales. Las notas sostenidas se dibujan como
// barras que se rellenan mientras mantienes el tono correcto, y los aciertos
// consecutivos suben un multiplicador de puntaje (x1 → x2 → x4).

type StringId = "E" | "A" | "D" | "G" | "B" | "e";
const STRING_ORDER: StringId[] = ["E", "A", "D", "G", "B", "e"]; // grave → agudo
const STRING_LABEL: Record<StringId, string> = { E: "Mi (E) grave", A: "La (A)", D: "Re (D)", G: "Sol (G)", B: "Si (B)", e: "Mi (e) aguda" };
const STRING_COLOR: Record<StringId, string> = { E: "#ef4444", A: "#f59e0b", D: "#eab308", G: "#10b981", B: "#7c3aed", e: "#06b6d4" };
const OPEN_SEMITONE: Record<StringId, number> = { E: 4, A: 9, D: 2, G: 7, B: 11, e: 4 };
const NOTE_SEMITONE: Record<string, number> = { Do: 0, "Do#": 1, Re: 2, "Re#": 3, Mi: 4, Fa: 5, "Fa#": 6, Sol: 7, "Sol#": 8, La: 9, "La#": 10, Si: 11 };

function fretFor(note: string, str: StringId): number {
  const target = NOTE_SEMITONE[note] ?? 0;
  return (((target - OPEN_SEMITONE[str]) % 12) + 12) % 12;
}
function baseNote(n: string) { return n.replace("#", "").replace("b", ""); }
function notesMatch(a: string, b: string) { return a === b || baseNote(a) === baseNote(b); }

interface RiffNoteDef { note: string; string: StringId; dur?: number } // dur en beats (default 1)
interface Riff { name: string; bpm: number; notes: RiffNoteDef[] }

const RIFFS: Riff[] = [
  {
    name: "Estrellita ¿Dónde Estás?", bpm: 80, notes: [
      { note: "Do", string: "B" }, { note: "Do", string: "B" }, { note: "Sol", string: "G" }, { note: "Sol", string: "G" },
      { note: "La", string: "G" }, { note: "La", string: "G" }, { note: "Sol", string: "G", dur: 2 },
      { note: "Fa", string: "e" }, { note: "Fa", string: "e" }, { note: "Mi", string: "e" }, { note: "Mi", string: "e" },
      { note: "Re", string: "B" }, { note: "Re", string: "B" }, { note: "Do", string: "B", dur: 2 },
    ],
  },
  {
    name: "Cumpleaños Feliz", bpm: 100, notes: [
      { note: "Sol", string: "G" }, { note: "Sol", string: "G" }, { note: "La", string: "G" }, { note: "Sol", string: "G" },
      { note: "Do", string: "B" }, { note: "Si", string: "B", dur: 2 },
    ],
  },
  {
    name: "Oda a la Alegría", bpm: 75, notes: [
      { note: "Mi", string: "e" }, { note: "Mi", string: "e" }, { note: "Fa", string: "e" }, { note: "Sol", string: "G" },
      { note: "Sol", string: "G" }, { note: "Fa", string: "e" }, { note: "Mi", string: "e" }, { note: "Re", string: "B" },
      { note: "Do", string: "B", dur: 2 }, { note: "Do", string: "B" }, { note: "Re", string: "B" }, { note: "Mi", string: "e" },
      { note: "Mi", string: "e", dur: 1.5 }, { note: "Re", string: "B" }, { note: "Re", string: "B", dur: 2 },
    ],
  },
  {
    name: "Ejercicio de Cuerdas Graves", bpm: 70, notes: [
      { note: "Mi", string: "E", dur: 2 }, { note: "Fa", string: "E" }, { note: "Sol", string: "E" },
      { note: "La", string: "A", dur: 2 }, { note: "Si", string: "A" }, { note: "Do", string: "A" },
      { note: "Re", string: "D", dur: 2 }, { note: "Mi", string: "D" }, { note: "Mi", string: "E", dur: 3 },
    ],
  },
];

interface HwNote { note: string; string: StringId; fret: number; dur: number; time: number; endTime: number }

function buildNotes(riff: Riff): { notes: HwNote[]; beatSec: number; totalSec: number } {
  const beatSec = 60 / riff.bpm;
  let t = 0;
  const notes: HwNote[] = riff.notes.map(n => {
    const dur = n.dur ?? 1;
    const time = t * beatSec;
    const endTime = (t + dur) * beatSec;
    t += dur;
    return { note: n.note, string: n.string, fret: fretFor(n.note, n.string), dur, time, endTime };
  });
  return { notes, beatSec, totalSec: t * beatSec };
}

const HIT_X = 70;
const PX_PER_SEC = 130;
const PERFECT_WINDOW = 0.15;
const HIT_WINDOW = 0.4;
const TICK_MS = 40;
const SUSTAIN_THRESHOLD = 1.2; // beats — por encima de esto se trata como nota sostenida

function multiplierFor(combo: number) { return combo >= 7 ? 4 : combo >= 3 ? 2 : 1; }

type Judgement = "pending" | "perfect" | "good" | "miss";

export function RiffHighway({ pitch }: { pitch: PitchState }) {
  const [riffIdx, setRiffIdx] = React.useState(0);
  const riff = RIFFS[riffIdx];
  const { notes, totalSec } = React.useMemo(() => buildNotes(riff), [riff]);

  const [playing, setPlaying]     = React.useState(false);
  const [now, setNow]             = React.useState(0);
  const [judgements, setJudgements] = React.useState<Judgement[]>(() => notes.map(() => "pending"));
  const [combo, setCombo]         = React.useState(0);
  const [maxCombo, setMaxCombo]   = React.useState(0);
  const [score, setScore]         = React.useState(0);
  const [done, setDone]           = React.useState(false);
  const [feedback, setFeedback]   = React.useState<{ text: string; color: string; key: number } | null>(null);

  const startRef = React.useRef(0);
  const tickRef  = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const judgementsRef = React.useRef<Judgement[]>(judgements);
  judgementsRef.current = judgements;
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const nowRef = React.useRef(0);
  const holdStatsRef = React.useRef<{ correct: number; total: number }[]>(notes.map(() => ({ correct: 0, total: 0 })));
  const feedbackKeyRef = React.useRef(0);

  const reset = React.useCallback(() => {
    setJudgements(notes.map(() => "pending"));
    holdStatsRef.current = notes.map(() => ({ correct: 0, total: 0 }));
    setCombo(0); setMaxCombo(0); setScore(0); setDone(false); setNow(0); setFeedback(null);
  }, [notes]);

  React.useEffect(() => { reset(); }, [riffIdx, reset]);

  const stop = React.useCallback(() => {
    setPlaying(false);
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
  }, []);

  const start = React.useCallback(() => {
    reset();
    setPlaying(true);
    if (!pitch.isListening) pitch.start();
    startRef.current = performance.now();
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = setInterval(() => {
      const elapsed = (performance.now() - startRef.current) / 1000;
      nowRef.current = elapsed;
      setNow(elapsed);
      if (elapsed > totalSec + HIT_WINDOW + 0.3) {
        setDone(true); setPlaying(false);
        if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
      }
    }, TICK_MS);
  }, [reset, pitch, totalSec]);

  React.useEffect(() => () => { if (tickRef.current) clearInterval(tickRef.current); }, []);

  const finalize = React.useCallback((i: number, verdict: Judgement) => {
    setJudgements(prev => {
      if (prev[i] !== "pending") return prev;
      const n = [...prev]; n[i] = verdict; return n;
    });
    setCombo(c => {
      const nc = verdict === "miss" ? 0 : c + 1;
      setMaxCombo(m => Math.max(m, nc));
      feedbackKeyRef.current += 1;
      if (verdict === "miss") {
        setFeedback({ text: "Fallo", color: "#ef4444", key: feedbackKeyRef.current });
      } else {
        const mult = multiplierFor(nc);
        const pts = (verdict === "perfect" ? 100 : 50) * mult;
        setScore(s => s + pts);
        setFeedback({ text: `${verdict === "perfect" ? "¡Perfect!" : "¡Bien!"} x${mult}`, color: verdict === "perfect" ? "#10b981" : "#f59e0b", key: feedbackKeyRef.current });
      }
      return nc;
    });
  }, []);

  // Evaluación: notas cortas se juzgan por ataque; las sostenidas por cuánto tiempo se mantiene el tono correcto
  React.useEffect(() => {
    if (!playing) return;
    notes.forEach((n, i) => {
      if (judgementsRef.current[i] !== "pending") return;
      const isSustain = n.dur > SUSTAIN_THRESHOLD;

      if (!isSustain) {
        const diff = now - n.time;
        if (Math.abs(diff) <= HIT_WINDOW) {
          if (pitch.isListening && pitch.note && notesMatch(pitch.note, n.note)) {
            finalize(i, Math.abs(diff) <= PERFECT_WINDOW ? "perfect" : "good");
          }
        } else if (diff > HIT_WINDOW) {
          finalize(i, "miss");
        }
        return;
      }

      // Nota sostenida: acumula estadística de sostenimiento mientras está cruzando la línea
      if (now >= n.time - HIT_WINDOW && now <= n.endTime) {
        const stats = holdStatsRef.current[i];
        stats.total += 1;
        if (pitch.isListening && pitch.note && notesMatch(pitch.note, n.note)) stats.correct += 1;
      }
      if (now > n.endTime + 0.15) {
        const stats = holdStatsRef.current[i];
        const ratio = stats.total > 0 ? stats.correct / stats.total : 0;
        finalize(i, ratio >= 0.7 ? "perfect" : ratio >= 0.35 ? "good" : "miss");
      }
    });
  }, [now, pitch.note, pitch.isListening, playing, notes, finalize]);

  const hits = judgements.filter(j => j === "perfect" || j === "good").length;
  const perfects = judgements.filter(j => j === "perfect").length;
  const accuracy = notes.length > 0 ? Math.round((hits / notes.length) * 100) : 0;
  const multiplier = multiplierFor(combo);
  const laneHeight = 34;
  const highwayHeight = 20 + STRING_ORDER.length * laneHeight;

  // Render loop using Canvas
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw lanes
      STRING_ORDER.forEach((sid, li) => {
        const y = 20 + li * laneHeight;
        ctx.fillStyle = `${STRING_COLOR[sid]}30`;
        ctx.fillRect(0, y, canvas.width, 1);
        
        ctx.fillStyle = STRING_COLOR[sid];
        ctx.font = "bold 10px sans-serif";
        ctx.fillText(STRING_LABEL[sid], 8, y - 4);
      });

      // Draw impact line
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.shadowColor = "rgba(255,255,255,0.5)";
      ctx.shadowBlur = 10;
      ctx.fillRect(HIT_X, 0, 2, canvas.height);
      ctx.shadowBlur = 0;

      // Draw notes
      notes.forEach((n, i) => {
        const laneIdx = STRING_ORDER.indexOf(n.string);
        const color = STRING_COLOR[n.string];
        const xStart = HIT_X + (n.time - nowRef.current) * PX_PER_SEC;
        const xEnd = HIT_X + (n.endTime - nowRef.current) * PX_PER_SEC;
        
        if (xEnd < -40 || xStart > canvas.width) return;
        
        const y = 20 + laneIdx * laneHeight;
        const judgement = judgementsRef.current[i];
        const dimmed = judgement === "perfect" || judgement === "good";
        const missed = judgement === "miss";
        const isSustain = n.dur > SUSTAIN_THRESHOLD;

        ctx.globalAlpha = dimmed ? 0.35 : missed ? 0.5 : 1;
        const strokeColor = missed ? "#ef4444" : color;

        if (!isSustain) {
          ctx.beginPath();
          ctx.arc(xStart, y, 15, 0, 2 * Math.PI);
          ctx.fillStyle = missed ? "rgba(239,68,68,0.25)" : dimmed ? `${color}30` : color;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = strokeColor;
          ctx.stroke();

          ctx.fillStyle = "#fff";
          ctx.font = "800 12.8px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(n.fret.toString(), xStart, y);
        } else {
          const width = Math.max(8, xEnd - xStart);
          const crossed = Math.max(0, Math.min(width, HIT_X - xStart));
          const currentlyMatching = pitch.isListening && pitch.note && notesMatch(pitch.note, n.note);

          // Background
          ctx.fillStyle = missed ? "rgba(239,68,68,0.2)" : `${color}25`;
          ctx.beginPath();
          ctx.roundRect(xStart, y - 13, width, 26, 8);
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = strokeColor;
          ctx.stroke();

          // Progress fill
          if (crossed > 0 && !dimmed && !missed) {
            ctx.fillStyle = currentlyMatching ? "#10b981" : "rgba(255,255,255,0.18)";
            ctx.beginPath();
            ctx.roundRect(xStart, y - 13, crossed, 26, 8);
            ctx.fill();
          }

          ctx.fillStyle = "#fff";
          ctx.font = "800 11px sans-serif";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(n.fret.toString(), xStart + 4, y);
        }
      });

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [notes, pitch.isListening, pitch.note]);

  return (
    <div className="fade-in">
      <p className="text-secondary mb-4" style={{ fontSize: "0.85rem" }}>
        Las notas vienen desde la derecha — toca la nota correcta en tu guitarra justo cuando cruce la línea blanca.
        Las barras largas son notas sostenidas: mantén el tono mientras cruzan para llenarlas de verde.
      </p>

      {/* Selector de riff */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap", alignItems: "center" }}>
        {RIFFS.map((r, i) => (
          <button key={i} className={`btn btn-sm ${riffIdx === i ? "btn-primary" : "btn-secondary"}`}
            onClick={() => { stop(); setRiffIdx(i); }} disabled={playing}>
            {r.name}
          </button>
        ))}
        <span className="badge badge-muted">{riff.bpm} BPM · {notes.length} notas</span>
      </div>

      {/* Controles + score */}
      <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "14px", flexWrap: "wrap" }}>
        <button className={`btn btn-sm ${playing ? "btn-secondary" : "btn-primary"}`} onClick={playing ? stop : start}>
          {playing ? "⏹ Detener" : "▶ Tocar"}
        </button>
        {playing && (
          <>
            <span className="badge badge-accent" style={{ fontSize: multiplier > 1 ? "0.85rem" : undefined, fontWeight: 800 }}>
              x{multiplier}
            </span>
            <span className="badge badge-muted">Combo {combo}</span>
            <span className="badge badge-green">{hits}/{notes.length} aciertos</span>
            <span className="badge badge-muted">⭐ {score} pts</span>
          </>
        )}
      </div>

      {pitch.error && (
        <div style={{ background: "var(--red-glow)", borderRadius: "var(--radius)", padding: "12px 18px", marginBottom: "16px", color: "var(--red)", fontSize: "0.875rem", fontWeight: 600 }}>
          {pitch.error}
        </div>
      )}

      {/* Highway */}
      <div className="card" style={{ padding: 0, overflow: "hidden", background: "#121212" }}>
        <div style={{ position: "relative", height: `${highwayHeight}px`, overflow: "hidden" }}>
          <canvas
            ref={canvasRef}
            width={800}
            height={highwayHeight}
            style={{ width: "100%", height: "100%", display: "block" }}
          />

          {/* Feedback flotante (aún sobre DOM para usar text-shadow CSS y transiciones fácilmente, es solo un elemento) */}
          {feedback && playing && (
            <div key={feedback.key} className="fade-in" style={{
              position: "absolute", left: `${HIT_X - 30}px`, top: "2px",
              fontWeight: 900, fontSize: "1rem", color: feedback.color,
              textShadow: `0 0 12px ${feedback.color}80`,
              pointerEvents: "none",
            }}>
              {feedback.text}
            </div>
          )}

          {!playing && !done && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Presiona "▶ Tocar" para empezar</span>
            </div>
          )}
        </div>
      </div>

      {/* Resultados */}
      {done && (
        <div className="card fade-in mt-4" style={{
          padding: "20px", textAlign: "center",
          background: accuracy >= 80 ? "rgba(16,185,129,0.1)" : accuracy >= 50 ? "rgba(245,158,11,0.1)" : "rgba(239,68,68,0.1)",
          border: `1px solid ${accuracy >= 80 ? "var(--green)" : accuracy >= 50 ? "#f59e0b" : "var(--red)"}40`,
        }}>
          <div style={{ fontSize: "2.4rem", fontWeight: 900, fontFamily: "var(--font-display)",
            color: accuracy >= 80 ? "var(--green)" : accuracy >= 50 ? "#f59e0b" : "var(--red)" }}>
            {accuracy}%
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "14px" }}>
            {hits}/{notes.length} notas · {perfects} ¡Perfect! · Combo máximo x{maxCombo > 0 ? multiplierFor(maxCombo) : 1} ({maxCombo}) · ⭐ {score} pts
          </p>
          <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
            <button className="btn btn-primary btn-sm" onClick={start}>🔁 Reintentar</button>
            <button className="btn btn-secondary btn-sm" onClick={() => { setRiffIdx(i => (i + 1) % RIFFS.length); }}>
              Siguiente riff →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
