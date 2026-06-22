"use client";
import React from "react";
import { DRUM_PADS, DRUM_PATTERNS, type DrumId } from "./DrumSection";

// ─── Modo Ritmo de batería (estilo Melodics) ───────────────────────────────
// Misma mecánica que RiffHighway (notas que viajan hacia una línea de
// impacto y se juzgan Perfect/Bien/Fallo), pero el "instrumento" es el set
// de pads de batería: en vez de micrófono, el acierto se mide por clic o
// tecla en el momento correcto. El sonido se reutiliza vía el prop `playDrum`
// para no duplicar el motor de síntesis de audio de DrumSection.

const LANE_IDS: DrumId[] = ["crash", "hihat_c", "tom1", "tom2", "snare", "kick"];

const HIT_X = 70;
const PX_PER_SEC = 140;
const PERFECT_WINDOW = 0.12;
const HIT_WINDOW = 0.3;
const TICK_MS = 40;

type Judgement = "pending" | "perfect" | "good" | "miss";
interface HwNote { time: number; drumId: DrumId; }

function buildNotes(patIdx: number): { notes: HwNote[]; stepSec: number; totalSec: number; bpm: number; name: string } {
  const pat = DRUM_PATTERNS[patIdx];
  const stepSec = (60 / pat.bpm) / 4; // pasos de semicorchea, igual que el secuenciador
  const notes: HwNote[] = [];
  pat.steps.forEach((step, i) => {
    step.forEach(d => { if (d) notes.push({ time: i * stepSec, drumId: d }); });
  });
  return { notes, stepSec, totalSec: pat.steps.length * stepSec, bpm: pat.bpm, name: pat.name };
}

export function DrumHighway({ playDrum }: { playDrum: (id: DrumId) => void }) {
  const [patIdx, setPatIdx] = React.useState(0);
  const { notes, totalSec, bpm, name } = React.useMemo(() => buildNotes(patIdx), [patIdx]);

  const [playing, setPlaying]       = React.useState(false);
  const [now, setNow]               = React.useState(0);
  const [judgements, setJudgements] = React.useState<Judgement[]>(() => notes.map(() => "pending"));
  const [combo, setCombo]           = React.useState(0);
  const [maxCombo, setMaxCombo]     = React.useState(0);
  const [done, setDone]             = React.useState(false);
  const [feedback, setFeedback]     = React.useState<{ text: string; color: string; key: number } | null>(null);
  const [hitFlash, setHitFlash]     = React.useState<DrumId | null>(null);

  const judgementsRef = React.useRef<Judgement[]>(judgements);
  judgementsRef.current = judgements;
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const nowRef = React.useRef(0);
  const startRef = React.useRef(0);
  const tickRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const feedbackKeyRef = React.useRef(0);

  const reset = React.useCallback(() => {
    setJudgements(notes.map(() => "pending"));
    setCombo(0); setMaxCombo(0); setDone(false); setNow(0); nowRef.current = 0; setFeedback(null);
  }, [notes]);

  React.useEffect(() => { reset(); }, [patIdx, reset]);

  const stop = React.useCallback(() => {
    setPlaying(false);
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
  }, []);

  const start = React.useCallback(() => {
    reset();
    setPlaying(true);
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
  }, [reset, totalSec]);

  React.useEffect(() => () => { if (tickRef.current) clearInterval(tickRef.current); }, []);

  // Marcar "miss" cuando la ventana de una nota ya pasó
  React.useEffect(() => {
    if (!playing) return;
    notes.forEach((_, i) => {
      if (judgementsRef.current[i] !== "pending") return;
      if (now - notes[i].time > HIT_WINDOW) {
        setJudgements(prev => { const n = [...prev]; n[i] = "miss"; return n; });
        setCombo(0);
      }
    });
  }, [now, playing, notes]);

  const handlePadHit = React.useCallback((id: DrumId) => {
    playDrum(id);
    setHitFlash(id);
    setTimeout(() => setHitFlash(f => (f === id ? null : f)), 110);
    if (!playing) return;

    const t = nowRef.current;
    let bestIdx = -1, bestDiff = Infinity;
    notes.forEach((n, i) => {
      if (judgementsRef.current[i] !== "pending" || n.drumId !== id) return;
      const diff = Math.abs(t - n.time);
      if (diff <= HIT_WINDOW && diff < bestDiff) { bestDiff = diff; bestIdx = i; }
    });
    if (bestIdx === -1) return; // golpe "extra" — no penaliza, solo suena

    const verdict: Judgement = bestDiff <= PERFECT_WINDOW ? "perfect" : "good";
    setJudgements(prev => { const n = [...prev]; n[bestIdx] = verdict; return n; });
    setCombo(c => { const nc = c + 1; setMaxCombo(m => Math.max(m, nc)); return nc; });
    feedbackKeyRef.current += 1;
    setFeedback({ text: verdict === "perfect" ? "¡Perfect!" : "¡Bien!", color: verdict === "perfect" ? "#10b981" : "#f59e0b", key: feedbackKeyRef.current });
  }, [playing, notes, playDrum]);

  // Teclado propio de este modo (independiente del de DrumSection en modo libre)
  React.useEffect(() => {
    const map: Record<string, DrumId> = { q: "crash", w: "hihat_c", e: "hihat_o", u: "tom1", i: "tom2", j: "snare", " ": "kick" };
    const handler = (ev: KeyboardEvent) => {
      if (ev.repeat || (ev.target as HTMLElement)?.tagName === "INPUT") return;
      const d = map[ev.key.toLowerCase()];
      if (d) { ev.preventDefault(); handlePadHit(d); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handlePadHit]);

  const hits = judgements.filter(j => j === "perfect" || j === "good").length;
  const perfects = judgements.filter(j => j === "perfect").length;
  const accuracy = notes.length > 0 ? Math.round((hits / notes.length) * 100) : 0;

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
      LANE_IDS.forEach((id, li) => {
        const pad = DRUM_PADS.find(p => p.id === id)!;
        const y = 24 + li * 38;
        
        ctx.fillStyle = `${pad.color}30`;
        ctx.fillRect(0, y, canvas.width, 1);
        
        ctx.fillStyle = pad.color;
        ctx.font = "bold 10px sans-serif";
        ctx.fillText(pad.label, 8, y - 4);
      });

      // Draw impact line
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.shadowColor = "rgba(255,255,255,0.5)";
      ctx.shadowBlur = 10;
      ctx.fillRect(HIT_X, 0, 2, canvas.height);
      ctx.shadowBlur = 0;

      // Draw notes
      notes.forEach((n, i) => {
        const laneIdx = LANE_IDS.indexOf(n.drumId);
        if (laneIdx === -1) return;
        const pad = DRUM_PADS.find(p => p.id === n.drumId)!;
        const x = HIT_X + (n.time - nowRef.current) * PX_PER_SEC;
        
        if (x < -40 || x > canvas.width) return;
        
        const y = 24 + laneIdx * 38;
        const judgement = judgementsRef.current[i];
        const dimmed = judgement === "perfect" || judgement === "good";
        const missed = judgement === "miss";

        ctx.globalAlpha = dimmed ? 0.35 : missed ? 0.5 : 1;
        const strokeColor = missed ? "#ef4444" : pad.color;
        const fillColor = missed ? "rgba(239,68,68,0.25)" : dimmed ? `${pad.color}30` : pad.color;

        ctx.beginPath();
        ctx.arc(x, y, 15, 0, 2 * Math.PI);
        ctx.fillStyle = fillColor;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = strokeColor;
        ctx.stroke();

        ctx.fillStyle = "#fff";
        ctx.font = "15px sans-serif"; // For emoji
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pad.emoji, x, y + 1); // +1 visual tweak for emojis
      });

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [notes]);

  return (
    <div className="fade-in">
      <p className="text-secondary mb-4" style={{ fontSize: "0.85rem" }}>
        Los golpes vienen desde la derecha — toca el pad correcto (clic o tecla) justo cuando cruce la línea blanca, como en Melodics.
      </p>

      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap", alignItems: "center" }}>
        {DRUM_PATTERNS.map((p, i) => (
          <button key={i} className={`btn btn-sm ${patIdx === i ? "btn-primary" : "btn-secondary"}`}
            onClick={() => { stop(); setPatIdx(i); }} disabled={playing}>
            {p.name}
          </button>
        ))}
        <span className="badge badge-muted">{bpm} BPM · {notes.length} golpes</span>
      </div>

      <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "14px" }}>
        <button className={`btn btn-sm ${playing ? "btn-secondary" : "btn-primary"}`} onClick={playing ? stop : start}>
          {playing ? "⏹ Detener" : "▶ Tocar"}
        </button>
        {playing && (
          <>
            <span className="badge badge-accent">Combo x{combo}</span>
            <span className="badge badge-green">{hits}/{notes.length} aciertos</span>
          </>
        )}
      </div>

      {/* Highway */}
      <div className="card" style={{ padding: 0, overflow: "hidden", background: "linear-gradient(180deg,#0a0a14,#13131f)" }}>
        <div style={{ position: "relative", height: `${30 + LANE_IDS.length * 38}px`, overflow: "hidden" }}>
          <canvas
            ref={canvasRef}
            width={800}
            height={30 + LANE_IDS.length * 38}
            style={{ width: "100%", height: "100%", display: "block" }}
          />

          {feedback && playing && (
            <div key={feedback.key} className="fade-in" style={{
              position: "absolute", left: `${HIT_X - 30}px`, top: "4px",
              fontWeight: 900, fontSize: "0.95rem", color: feedback.color, textShadow: `0 0 12px ${feedback.color}80`,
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

      {/* Pads de entrada */}
      <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginTop: "16px", flexWrap: "wrap" }}>
        {DRUM_PADS.map(pad => (
          <button key={pad.id} onClick={() => handlePadHit(pad.id)} style={{
            width: "78px", height: "56px", cursor: "pointer", fontWeight: 700, fontSize: "0.68rem",
            background: hitFlash === pad.id ? pad.color : `${pad.color}22`,
            border: `2px solid ${pad.color}`, borderRadius: "var(--radius-sm)",
            color: hitFlash === pad.id ? "#fff" : pad.color, transition: "all 0.08s",
            transform: hitFlash === pad.id ? "scale(0.91)" : "scale(1)",
            boxShadow: hitFlash === pad.id ? `0 0 16px ${pad.color}88` : "",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "2px",
          }}>
            <span style={{ fontSize: "1rem" }}>{pad.emoji}</span>
            <span>{pad.label}</span>
            <span style={{ fontSize: "0.55rem", opacity: 0.6 }}>[{pad.key}]</span>
          </button>
        ))}
      </div>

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
            {hits}/{notes.length} golpes · {perfects} ¡Perfect! · Combo máximo x{maxCombo} · {name}
          </p>
          <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
            <button className="btn btn-primary btn-sm" onClick={start}>🔁 Reintentar</button>
            <button className="btn btn-secondary btn-sm" onClick={() => setPatIdx(i => (i + 1) % DRUM_PATTERNS.length)}>
              Siguiente patrón →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
