"use client";
import React from "react";
import type { PitchState } from "../hooks/usePitchDetector";

// ─── Calentamiento vocal: respiración guiada + ejercicios de voz ──────────

// ── Técnicas de respiración ────────────────────────────────────────────────
interface BreathTechnique { name: string; desc: string; phases: { label: string; sec: number }[]; }

const TECHNIQUES: BreathTechnique[] = [
  {
    name: "4-7-8 (relajante)",
    desc: "Calma el sistema nervioso antes de cantar o tocar. Ideal si sientes nervios.",
    phases: [{ label: "Inhala", sec: 4 }, { label: "Sostén", sec: 7 }, { label: "Exhala", sec: 8 }],
  },
  {
    name: "Caja 4-4-4-4",
    desc: "Respiración cuadrada — equilibra el ritmo respiratorio antes de una sesión larga.",
    phases: [{ label: "Inhala", sec: 4 }, { label: "Sostén", sec: 4 }, { label: "Exhala", sec: 4 }, { label: "Sostén", sec: 4 }],
  },
  {
    name: "Diafragmática 4-6",
    desc: "La base de la respiración para cantar: usa el diafragma, no el pecho.",
    phases: [{ label: "Inhala (infla el abdomen)", sec: 4 }, { label: "Exhala despacio", sec: 6 }],
  },
];

function BreathingPacer() {
  const [techIdx, setTechIdx]   = React.useState(0);
  const [running, setRunning]   = React.useState(false);
  const [phaseIdx, setPhaseIdx] = React.useState(0);
  const [remaining, setRemaining] = React.useState(0);
  const [cycles, setCycles]     = React.useState(0);
  const [targetCycles, setTargetCycles] = React.useState(4);
  const tickRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const tech = TECHNIQUES[techIdx];
  const phase = tech.phases[phaseIdx];

  const stop = React.useCallback(() => {
    setRunning(false);
    if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null; }
  }, []);

  const start = React.useCallback(() => {
    setRunning(true); setPhaseIdx(0); setRemaining(tech.phases[0].sec); setCycles(0);
    if (tickRef.current) clearInterval(tickRef.current);
    let pIdx = 0, rem = tech.phases[0].sec, cyc = 0;
    tickRef.current = setInterval(() => {
      rem -= 0.1;
      if (rem <= 0) {
        pIdx++;
        if (pIdx >= tech.phases.length) {
          pIdx = 0; cyc++;
          setCycles(cyc);
          if (cyc >= targetCycles) { stop(); return; }
        }
        rem = tech.phases[pIdx].sec;
        setPhaseIdx(pIdx);
      }
      setRemaining(rem);
    }, 100);
  }, [tech, targetCycles, stop]);

  React.useEffect(() => () => { if (tickRef.current) clearInterval(tickRef.current); }, []);
  React.useEffect(() => { stop(); }, [techIdx, stop]);

  const scale = !running ? 0.7
    : phase.label.startsWith("Inhala") ? 0.7 + (1 - remaining / phase.sec) * 0.6
    : phase.label.startsWith("Exhala") ? 1.3 - (1 - remaining / phase.sec) * 0.6
    : 1.3; // Sostén — mantiene el tamaño máximo

  return (
    <div>
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
        {TECHNIQUES.map((t, i) => (
          <button key={i} className={`btn btn-sm ${techIdx === i ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setTechIdx(i)} disabled={running}>
            {t.name}
          </button>
        ))}
      </div>
      <p className="text-secondary mb-4" style={{ fontSize: "0.85rem" }}>{tech.desc}</p>

      <div className="card" style={{ padding: "32px", textAlign: "center" }}>
        <div style={{ position: "relative", width: "200px", height: "200px", margin: "0 auto 20px" }}>
          <div style={{
            position: "absolute", inset: 0, margin: "auto", width: "180px", height: "180px",
            top: "50%", left: "50%", transform: `translate(-50%,-50%) scale(${scale})`,
            borderRadius: "50%", background: "radial-gradient(circle,rgba(124,58,237,0.35),rgba(6,182,212,0.15))",
            border: "2px solid var(--accent)", transition: "transform 0.1s linear",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <div>
              <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "#fff" }}>{running ? phase.label : "Lista"}</div>
              {running && <div style={{ fontSize: "1.8rem", fontWeight: 900, fontFamily: "var(--font-display)", color: "#fff" }}>{Math.ceil(remaining)}</div>}
            </div>
          </div>
        </div>

        <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "16px" }}>
          {running ? `Ciclo ${cycles + 1} de ${targetCycles}` : "Sigue el círculo: inhala cuando crece, exhala cuando se encoge."}
        </p>

        <div style={{ display: "flex", gap: "8px", justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
          <button className={`btn btn-sm ${running ? "btn-secondary" : "btn-primary"}`} onClick={running ? stop : start}>
            {running ? "⏹ Detener" : "▶ Empezar"}
          </button>
          {!running && (
            <select value={targetCycles} onChange={e => setTargetCycles(Number(e.target.value))}
              className="btn btn-sm btn-secondary" style={{ background: "var(--bg-secondary)", color: "var(--text-primary)", border: "1px solid var(--border)" }}>
              {[3, 4, 6, 8].map(n => <option key={n} value={n}>{n} ciclos</option>)}
            </select>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Ejercicios de calentamiento vocal ──────────────────────────────────────
const SCALE_NOTES = ["Do", "Re", "Mi", "Fa", "Sol", "Fa", "Mi", "Re", "Do"];

type StepKey = "trill" | "siren" | "scale";
const STEPS: { key: StepKey; title: string; emoji: string; desc: string }[] = [
  { key: "trill", title: "Labios vibrados", emoji: "💨", desc: "Vibra los labios (como un motor) mientras sostienes el sonido. Relaja la voz antes de cantar." },
  { key: "siren", title: "Sirena (glissando)", emoji: "🚨", desc: "Desliza tu voz suavemente de grave a agudo y de regreso, sin saltos, como una sirena." },
  { key: "scale", title: "Escala 1-2-3-4-5", emoji: "🎵", desc: "Canta Do-Re-Mi-Fa-Sol-Fa-Mi-Re-Do. Sigue la nota objetivo con tu voz." },
];

function TrillStep() {
  const [running, setRunning] = React.useState(false);
  const [elapsed, setElapsed] = React.useState(0);
  const DURATION = 15;
  const tickRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const start = () => {
    setRunning(true); setElapsed(0);
    if (tickRef.current) clearInterval(tickRef.current);
    let e = 0;
    tickRef.current = setInterval(() => {
      e += 0.1;
      setElapsed(e);
      if (e >= DURATION) { setRunning(false); if (tickRef.current) clearInterval(tickRef.current); }
    }, 100);
  };
  const stop = () => { setRunning(false); if (tickRef.current) clearInterval(tickRef.current); };
  React.useEffect(() => () => { if (tickRef.current) clearInterval(tickRef.current); }, []);

  const pct = Math.min(100, (elapsed / DURATION) * 100);
  const done = elapsed >= DURATION;

  return (
    <div style={{ textAlign: "center" }}>
      <div style={{
        width: "120px", height: "120px", borderRadius: "50%", margin: "0 auto 18px",
        background: "radial-gradient(circle,rgba(6,182,212,0.3),rgba(124,58,237,0.15))",
        border: "2px solid var(--cyan)", display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "2.2rem", animation: running ? "pulse 0.4s infinite" : "none",
      }}>
        💨
      </div>
      <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "14px" }}>
        {done ? "¡Listo! 15 segundos completados." : running ? `Sigue vibrando los labios… ${Math.ceil(DURATION - elapsed)}s` : "Presiona empezar y vibra los labios sin parar por 15 segundos."}
      </p>
      <div style={{ height: "6px", background: "var(--border)", borderRadius: "99px", overflow: "hidden", marginBottom: "16px", maxWidth: "260px", margin: "0 auto 16px" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: "var(--gradient-main)", transition: "width 0.1s" }} />
      </div>
      <button className={`btn btn-sm ${running ? "btn-secondary" : "btn-primary"}`} onClick={running ? stop : start}>
        {running ? "⏹ Detener" : done ? "🔁 Repetir" : "▶ Empezar"}
      </button>
    </div>
  );
}

function SirenStep({ pitch }: { pitch: PitchState }) {
  const [running, setRunning] = React.useState(false);
  const DURATION = 8;
  const [elapsed, setElapsed] = React.useState(0);
  const tickRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const start = () => {
    if (!pitch.isListening) pitch.start();
    setRunning(true); setElapsed(0);
    if (tickRef.current) clearInterval(tickRef.current);
    let e = 0;
    tickRef.current = setInterval(() => {
      e += 0.1; setElapsed(e);
      if (e >= DURATION) { setRunning(false); if (tickRef.current) clearInterval(tickRef.current); }
    }, 100);
  };
  const stop = () => { setRunning(false); if (tickRef.current) clearInterval(tickRef.current); };
  React.useEffect(() => () => { if (tickRef.current) clearInterval(tickRef.current); }, []);

  // Guía visual: sube en la primera mitad, baja en la segunda (como una sirena)
  const half = DURATION / 2;
  const guidePct = elapsed <= half ? (elapsed / half) * 100 : 100 - ((elapsed - half) / half) * 100;
  const done = elapsed >= DURATION;

  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ position: "relative", height: "100px", marginBottom: "14px", background: "var(--bg-secondary)", borderRadius: "var(--radius-sm)", overflow: "hidden" }}>
        <div style={{
          position: "absolute", left: "8%", right: "8%", bottom: `${10 + guidePct * 0.7}%`,
          width: "14px", height: "14px", borderRadius: "50%", background: "var(--cyan)",
          boxShadow: "0 0 12px rgba(6,182,212,0.7)", transition: "bottom 0.1s linear",
          transform: "translateX(-50%)",
        }} />
        <div style={{ position: "absolute", bottom: "6px", left: "8px", fontSize: "0.65rem", color: "var(--text-muted)" }}>Grave</div>
        <div style={{ position: "absolute", top: "6px", left: "8px", fontSize: "0.65rem", color: "var(--text-muted)" }}>Agudo</div>
      </div>

      <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "10px" }}>
        {done ? "¡Sirena completa!" : running ? "Sigue el punto: sube y baja tu voz suavemente…" : "Presiona empezar y desliza tu voz siguiendo el punto."}
      </p>

      {pitch.isListening && (
        <div style={{ fontSize: "1.6rem", fontWeight: 900, fontFamily: "var(--font-display)", color: "var(--accent-light)", marginBottom: "10px" }}>
          {pitch.note || "—"} <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontFamily: "monospace" }}>{pitch.frequency > 0 ? `${pitch.frequency} Hz` : ""}</span>
        </div>
      )}

      <button className={`btn btn-sm ${running ? "btn-secondary" : "btn-primary"}`} onClick={running ? stop : start}>
        {running ? "⏹ Detener" : done ? "🔁 Repetir" : "▶ Empezar"}
      </button>
    </div>
  );
}

function ScaleStep({ pitch }: { pitch: PitchState }) {
  const [idx, setIdx] = React.useState(0);
  const [running, setRunning] = React.useState(false);
  const holdRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const idxRef = React.useRef(0);
  idxRef.current = idx;

  const start = () => {
    if (!pitch.isListening) pitch.start();
    setRunning(true); setIdx(0); idxRef.current = 0;
  };
  const stop = () => { setRunning(false); if (holdRef.current) { clearTimeout(holdRef.current); holdRef.current = null; } };
  React.useEffect(() => () => { if (holdRef.current) clearTimeout(holdRef.current); }, []);

  React.useEffect(() => {
    if (!running || !pitch.isListening || !pitch.note) return;
    const i = idxRef.current;
    if (i >= SCALE_NOTES.length) return;
    const target = SCALE_NOTES[i];
    const match = pitch.note === target;
    if (match && !holdRef.current) {
      holdRef.current = setTimeout(() => {
        holdRef.current = null;
        const next = i + 1;
        if (next >= SCALE_NOTES.length) { setRunning(false); }
        setIdx(next);
        idxRef.current = next;
      }, 600);
    } else if (!match && holdRef.current) {
      clearTimeout(holdRef.current); holdRef.current = null;
    }
  }, [pitch.note, pitch.isListening, running]);

  const done = idx >= SCALE_NOTES.length;

  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ display: "flex", gap: "6px", justifyContent: "center", flexWrap: "wrap", marginBottom: "16px" }}>
        {SCALE_NOTES.map((n, i) => (
          <div key={i} style={{
            width: "38px", height: "38px", borderRadius: "var(--radius-xs)", display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "0.75rem", fontWeight: 700,
            background: i < idx ? "var(--green)" : i === idx && running ? "var(--accent)" : "var(--bg-secondary)",
            color: i <= idx ? "#fff" : "var(--text-muted)",
            border: i === idx && running ? "2px solid var(--accent-light)" : "1px solid var(--border)",
            transform: i === idx && running ? "scale(1.15)" : "scale(1)",
            transition: "all 0.2s",
          }}>{n}</div>
        ))}
      </div>

      <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "10px" }}>
        {done ? "¡Escala completa!" : running ? `Canta: ${SCALE_NOTES[idx]}` : "Presiona empezar y sigue la escala con tu voz."}
      </p>

      {running && pitch.isListening && (
        <div style={{ fontSize: "1.4rem", fontWeight: 900, fontFamily: "var(--font-display)", marginBottom: "10px",
          color: pitch.note === SCALE_NOTES[idx] ? "var(--green)" : "var(--text-muted)" }}>
          {pitch.note || "—"}
        </div>
      )}

      <button className={`btn btn-sm ${running ? "btn-secondary" : "btn-primary"}`} onClick={running ? stop : start}>
        {running ? "⏹ Detener" : done ? "🔁 Repetir" : "▶ Empezar"}
      </button>
    </div>
  );
}

function WarmupRoutine({ pitch }: { pitch: PitchState }) {
  const [stepIdx, setStepIdx] = React.useState(0);
  const step = STEPS[stepIdx];

  return (
    <div>
      {/* Progreso */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "18px" }}>
        {STEPS.map((s, i) => (
          <button key={s.key} onClick={() => setStepIdx(i)}
            className={`btn btn-sm ${stepIdx === i ? "btn-primary" : "btn-secondary"}`}
            style={{ flex: 1 }}>
            {s.emoji} {s.title}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: "24px" }}>
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.05rem", marginBottom: "6px" }}>{step.emoji} {step.title}</h3>
        <p className="text-secondary mb-4" style={{ fontSize: "0.82rem" }}>{step.desc}</p>

        {step.key === "trill" && <TrillStep />}
        {step.key === "siren" && <SirenStep pitch={pitch} />}
        {step.key === "scale" && <ScaleStep pitch={pitch} />}

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>
          <button className="btn btn-secondary btn-sm" disabled={stepIdx === 0} onClick={() => setStepIdx(i => i - 1)}>← Anterior</button>
          <button className="btn btn-secondary btn-sm" disabled={stepIdx === STEPS.length - 1} onClick={() => setStepIdx(i => i + 1)}>Siguiente →</button>
        </div>
      </div>
    </div>
  );
}

export function VocalWarmupSection({ pitch }: { pitch: PitchState }) {
  const [view, setView] = React.useState<"breathing" | "warmup">("breathing");

  return (
    <div className="fade-in">
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "6px", display: "flex", alignItems: "center", gap: "10px" }}>
        🎤 Calentamiento Vocal
        <span className="badge badge-accent" style={{ fontSize: "0.65rem" }}>Respiración + Voz</span>
      </h2>
      <p className="text-secondary mb-4">
        Antes de cantar (o tocar cualquier instrumento), prepara tu cuerpo y tu voz. La respiración correcta mejora tu control y tu afinación.
      </p>

      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        <button className={`btn btn-sm ${view === "breathing" ? "btn-primary" : "btn-secondary"}`} onClick={() => setView("breathing")}>
          🫁 Respiración
        </button>
        <button className={`btn btn-sm ${view === "warmup" ? "btn-primary" : "btn-secondary"}`} onClick={() => setView("warmup")}>
          🎤 Calentamiento de voz
        </button>
      </div>

      {view === "breathing" ? <BreathingPacer /> : <WarmupRoutine pitch={pitch} />}

      <div style={{ marginTop: "16px", padding: "12px 16px", background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: "var(--radius-sm)" }}>
        <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.7 }}>
          💡 <strong style={{ color: "#10b981" }}>Consejo:</strong> Dedica 3-5 minutos a esto antes de cualquier sesión de canto o de práctica con un instrumento de viento. Tu voz (y tu oído) se cansan menos.
        </p>
      </div>
    </div>
  );
}
