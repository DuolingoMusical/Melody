"use client";
import React from "react";
import { DrumHighway } from "./DrumHighway";

// ── Drum Trainer — synthesized sounds via Web Audio API ─────────────────
export type DrumId = "kick"|"snare"|"hihat_c"|"hihat_o"|"tom1"|"tom2"|"crash";

export const DRUM_PADS: { id: DrumId; label: string; key: string; color: string; emoji: string; }[] = [
  { id:"crash",   label:"Crash",      key:"Q",     color:"#ec4899", emoji:"🎵" },
  { id:"hihat_c", label:"Hi-Hat x",   key:"W",     color:"#10b981", emoji:"🎩" },
  { id:"hihat_o", label:"HH Abierto", key:"E",     color:"#34d399", emoji:"🎩" },
  { id:"tom1",    label:"Tom 1",      key:"U",     color:"#f59e0b", emoji:"🥁" },
  { id:"tom2",    label:"Tom 2",      key:"I",     color:"#f97316", emoji:"🥁" },
  { id:"snare",   label:"Caja",       key:"J",     color:"#06b6d4", emoji:"🥁" },
  { id:"kick",    label:"Bombo",      key:"SPACE", color:"#7c3aed", emoji:"🥁" },
];

export const DRUM_PATTERNS: { name: string; bpm: number; steps: (DrumId|null)[][]; }[] = [
  {
    name: "Rock 4/4", bpm: 90,
    steps: [
      ["kick","hihat_c"],[null],["snare","hihat_c"],[null],
      ["kick","hihat_c"],[null],["snare","hihat_c"],[null],
      ["kick","hihat_c"],[null],["snare","hihat_c"],[null],
      ["kick","hihat_c"],[null],["snare","hihat_c","crash"],[null],
    ],
  },
  {
    name: "Cumbia", bpm: 100,
    steps: [
      ["kick"],["hihat_c"],["tom1","hihat_c"],["hihat_c"],
      ["snare"],["hihat_c"],["kick","hihat_c"],[null],
      ["kick"],["hihat_c"],["tom2","hihat_c"],["hihat_c"],
      ["snare"],["hihat_c"],["kick"],["crash"],
    ],
  },
  {
    name: "Samba", bpm: 120,
    steps: [
      ["kick","hihat_c"],[null],["snare"],["hihat_c"],
      ["kick"],["hihat_c"],["snare","kick"],[null],
      ["hihat_c"],[null],["snare"],["hihat_c"],
      ["kick"],["tom1"],["snare"],["crash"],
    ],
  },
];

export function DrumSection() {
  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const [hitFlash,   setHitFlash]   = React.useState<DrumId | null>(null);
  const [hits,       setHits]       = React.useState(0);
  const [mode,       setMode]       = React.useState<"free"|"sequencer"|"highway">("free");
  const [patIdx,     setPatIdx]     = React.useState(0);
  const [isPlaying,  setIsPlaying]  = React.useState(false);
  const [step,       setStep]       = React.useState(-1);
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  function getCtx() {
    if (!audioCtxRef.current || audioCtxRef.current.state === "closed")
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (audioCtxRef.current.state === "suspended") audioCtxRef.current.resume();
    return audioCtxRef.current;
  }

  const playDrum = React.useCallback((id: DrumId) => {
    try {
      const ctx = getCtx();
      const t = ctx.currentTime;

      if (id === "kick") {
        const osc = ctx.createOscillator(); const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(160, t);
        osc.frequency.exponentialRampToValueAtTime(40, t + 0.28);
        g.gain.setValueAtTime(1.0, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t); osc.stop(t + 0.45);

      } else if (id === "snare") {
        const nb = ctx.createBuffer(1, ctx.sampleRate * 0.18, ctx.sampleRate);
        const nd = nb.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        const ns = ctx.createBufferSource(); ns.buffer = nb;
        const hpf = ctx.createBiquadFilter(); hpf.type = "highpass"; hpf.frequency.value = 1200;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.85, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        ns.connect(hpf); hpf.connect(ng); ng.connect(ctx.destination);
        ns.start(t); ns.stop(t + 0.18);
        const o2 = ctx.createOscillator(); const g2 = ctx.createGain();
        o2.frequency.value = 190;
        g2.gain.setValueAtTime(0.6, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        o2.connect(g2); g2.connect(ctx.destination); o2.start(t); o2.stop(t + 0.08);

      } else if (id === "hihat_c" || id === "hihat_o") {
        const dur = id === "hihat_o" ? 0.28 : 0.06;
        const nb = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
        const nd = nb.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        const ns = ctx.createBufferSource(); ns.buffer = nb;
        const bpf = ctx.createBiquadFilter(); bpf.type = "bandpass"; bpf.frequency.value = 9000; bpf.Q.value = 1;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        ns.connect(bpf); bpf.connect(g); g.connect(ctx.destination);
        ns.start(t); ns.stop(t + dur);

      } else if (id === "tom1" || id === "tom2") {
        const [sf, ef, dur] = id === "tom1" ? [130, 70, 0.30] : [90, 50, 0.35];
        const osc = ctx.createOscillator(); const g = ctx.createGain();
        osc.frequency.setValueAtTime(sf, t);
        osc.frequency.exponentialRampToValueAtTime(ef, t + dur);
        g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(g); g.connect(ctx.destination); osc.start(t); osc.stop(t + dur);

      } else if (id === "crash") {
        const nb = ctx.createBuffer(1, ctx.sampleRate * 0.9, ctx.sampleRate);
        const nd = nb.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        const ns = ctx.createBufferSource(); ns.buffer = nb;
        const bpf = ctx.createBiquadFilter(); bpf.type = "bandpass"; bpf.frequency.value = 5500; bpf.Q.value = 0.4;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.65, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
        ns.connect(bpf); bpf.connect(g); g.connect(ctx.destination);
        ns.start(t); ns.stop(t + 0.9);
      }

      setHitFlash(id);
      setTimeout(() => setHitFlash(f => f === id ? null : f), 110);
      setHits(n => n + 1);
    } catch { /* audio ctx not available */ }
  }, []);

  // Keyboard shortcuts
  React.useEffect(() => {
    const map: Record<string, DrumId> = {
      q: "crash", w: "hihat_c", e: "hihat_o",
      u: "tom1",  i: "tom2",    j: "snare", " ": "kick",
    };
    const handler = (ev: KeyboardEvent) => {
      if (mode === "highway") return; // DrumHighway tiene su propio listener de teclado
      if (ev.repeat || (ev.target as HTMLElement)?.tagName === "INPUT") return;
      const d = map[ev.key.toLowerCase()];
      if (d) { ev.preventDefault(); playDrum(d); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [playDrum, mode]);

  // Sequencer
  const startSeq = React.useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    const pat = DRUM_PATTERNS[patIdx];
    const ms = (60 / pat.bpm) * 1000 / 4;
    let s = 0;
    setIsPlaying(true); setStep(0);
    timerRef.current = setInterval(() => {
      const sd = pat.steps[s % pat.steps.length];
      sd.forEach(d => { if (d) playDrum(d); });
      setStep(s % pat.steps.length);
      s++;
    }, ms);
  }, [patIdx, playDrum]);

  const stopSeq = React.useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    setIsPlaying(false); setStep(-1);
  }, []);

  React.useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const pat = DRUM_PATTERNS[patIdx];

  return (
    <div className="fade-in">
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "6px", display: "flex", alignItems: "center", gap: "10px" }}>
        {"\uD83E\uDD41"} Entrenador de Batería
        <span className="badge badge-accent" style={{ fontSize: "0.65rem" }}>Web Audio API</span>
      </h2>
      <p className="text-secondary mb-4">Toca los pads con el ratón o el teclado. Practica patrones de ritmo reales sin necesidad de un instrumento.</p>

      {/* Mode selector */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        {(["free", "sequencer", "highway"] as const).map(m => (
          <button key={m} className={`btn btn-sm ${mode === m ? "btn-primary" : "btn-secondary"}`}
            onClick={() => { setMode(m); if (isPlaying) stopSeq(); }}>
            {m === "free" ? "\uD83C\uDFB5 Práctica libre" : m === "sequencer" ? "\uD83C\uDFBC Secuenciador" : "🎮 Modo Ritmo"}
          </button>
        ))}
      </div>

      {mode === "highway" && <DrumHighway playDrum={playDrum} />}

      {mode !== "highway" && (<>

      {/* DRUM PADS */}
      <div className="card mb-4" style={{ background: "linear-gradient(180deg,#0f0f1a,#150b2a)", border: "1px solid rgba(124,58,237,0.35)", padding: "20px" }}>

        {/* Top row: crash / hihats */}
        <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginBottom: "10px" }}>
          {DRUM_PADS.slice(0, 3).map(pad => (
            <button key={pad.id} onClick={() => playDrum(pad.id)} style={{
              width: "96px", height: "58px", cursor: "pointer", fontWeight: 700, fontSize: "0.72rem",
              background: hitFlash === pad.id ? pad.color : `${pad.color}22`,
              border: `2px solid ${pad.color}`, borderRadius: "var(--radius-sm)",
              color: hitFlash === pad.id ? "#fff" : pad.color,
              transition: "all 0.08s",
              transform: hitFlash === pad.id ? "scale(0.91)" : "scale(1)",
              boxShadow: hitFlash === pad.id ? `0 0 18px ${pad.color}88` : "",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1px",
            }}>
              <span style={{ fontSize: "1rem" }}>{pad.emoji}</span>
              <span>{pad.label}</span>
              <span style={{ fontSize: "0.55rem", opacity: 0.6 }}>[{pad.key}]</span>
            </button>
          ))}
        </div>

        {/* Mid row: toms + snare */}
        <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginBottom: "10px" }}>
          {DRUM_PADS.slice(3, 6).map(pad => (
            <button key={pad.id} onClick={() => playDrum(pad.id)} style={{
              width: "96px", height: "74px", cursor: "pointer", fontWeight: 700, fontSize: "0.75rem",
              background: hitFlash === pad.id ? pad.color : `${pad.color}22`,
              border: `2px solid ${pad.color}`, borderRadius: "var(--radius-sm)",
              color: hitFlash === pad.id ? "#fff" : pad.color,
              transition: "all 0.08s",
              transform: hitFlash === pad.id ? "scale(0.91)" : "scale(1)",
              boxShadow: hitFlash === pad.id ? `0 0 18px ${pad.color}88` : "",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "2px",
            }}>
              <span style={{ fontSize: "1.2rem" }}>{pad.emoji}</span>
              <span>{pad.label}</span>
              <span style={{ fontSize: "0.6rem", opacity: 0.6 }}>[{pad.key}]</span>
            </button>
          ))}
        </div>

        {/* Bottom: kick (wide) */}
        <div style={{ display: "flex", justifyContent: "center" }}>
          <button onClick={() => playDrum("kick")} style={{
            width: "308px", height: "70px", cursor: "pointer", fontWeight: 800, fontSize: "1rem",
            background: hitFlash === "kick" ? "#7c3aed" : "rgba(124,58,237,0.18)",
            border: "2px solid #7c3aed", borderRadius: "var(--radius-sm)",
            color: hitFlash === "kick" ? "#fff" : "#a78bfa",
            transition: "all 0.08s",
            transform: hitFlash === "kick" ? "scale(0.95)" : "scale(1)",
            boxShadow: hitFlash === "kick" ? "0 0 28px rgba(124,58,237,0.65)" : "",
            display: "flex", alignItems: "center", justifyContent: "center", gap: "12px",
          }}>
            {"\uD83E\uDD41"} Bombo <span style={{ fontSize: "0.65rem", opacity: 0.6 }}>[SPACE]</span>
          </button>
        </div>

        <div style={{ textAlign: "center", marginTop: "12px", fontSize: "0.73rem", color: "var(--text-muted)" }}>
          {hits > 0
            ? <>{"\uD83E\uDD41"} <strong style={{ color: "var(--accent-light)" }}>{hits}</strong> golpes totales</>
            : "Toca los pads o usa las teclas Q W E U I J SPACE"
          }
        </div>
      </div>

      {/* SEQUENCER */}
      {mode === "sequencer" && (
        <div className="card fade-in">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1rem", margin: 0 }}>
              {"\uD83C\uDFBC"} Patrón: <span style={{ color: "var(--accent-light)" }}>{pat.name}</span>
              <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginLeft: "8px" }}>{pat.bpm} BPM</span>
            </h3>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {DRUM_PATTERNS.map((p, i) => (
                <button key={i} className={`btn btn-sm ${patIdx === i ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => { stopSeq(); setPatIdx(i); }}>
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* 16-step grid */}
          <div style={{ overflowX: "auto", marginBottom: "16px" }}>
            {(["kick", "snare", "hihat_c", "tom1", "tom2"] as DrumId[]).map(drumId => {
              const pi = DRUM_PADS.find(p => p.id === drumId)!;
              return (
                <div key={drumId} style={{ display: "flex", alignItems: "center", gap: "4px", marginBottom: "5px" }}>
                  <span style={{ width: "70px", fontSize: "0.67rem", color: pi.color, fontWeight: 700, textAlign: "right", paddingRight: "6px", flexShrink: 0 }}>
                    {pi.label}
                  </span>
                  {pat.steps.map((sd, i) => {
                    const on = sd.includes(drumId);
                    const cur = step === i;
                    return (
                      <div key={i} style={{
                        width: "26px", height: "20px", borderRadius: "4px", flexShrink: 0, transition: "all 0.05s",
                        background: cur && on ? pi.color : cur ? "rgba(255,255,255,0.1)" : on ? `${pi.color}50` : "var(--bg-secondary)",
                        border: `1px solid ${on ? pi.color + "80" : "var(--border)"}`,
                        boxShadow: cur && on ? `0 0 6px ${pi.color}` : "",
                      }} />
                    );
                  })}
                </div>
              );
            })}
            {/* Beat numbers */}
            <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "4px" }}>
              <span style={{ width: "70px" }} />
              {pat.steps.map((_, i) => (
                <div key={i} style={{
                  width: "26px", textAlign: "center", fontSize: "0.58rem", flexShrink: 0,
                  color: step === i ? "var(--accent-light)" : i % 4 === 0 ? "var(--text-secondary)" : "var(--text-muted)",
                  fontWeight: step === i ? 700 : 400,
                }}>
                  {i % 4 === 0 ? i / 4 + 1 : "\u00B7"}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <button className={`btn ${isPlaying ? "btn-secondary" : "btn-primary"}`}
              onClick={isPlaying ? stopSeq : startSeq}
              style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              {isPlaying ? "\u23F9 Detener" : "\u25B6 Reproducir patrón"}
            </button>
            {isPlaying && (
              <span className="badge badge-accent" style={{ fontSize: "0.68rem" }}>
                {"\u25CF"} EN CURSO
              </span>
            )}
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", margin: 0 }}>
              Escucha el patrón y luego tócalo tú en los pads de arriba.
            </p>
          </div>
        </div>
      )}

      </>)}

      {/* Keyboard guide */}
      <div style={{ marginTop: "16px", padding: "12px 16px", background: "rgba(124,58,237,0.05)", border: "1px solid rgba(124,58,237,0.15)", borderRadius: "var(--radius-sm)" }}>
        <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.9 }}>
          <strong style={{ color: "var(--accent-light)" }}>{"\u2328"} Atajos de teclado:</strong>{" "}
          {DRUM_PADS.map(p => (
            <span key={p.id} style={{ marginRight: "10px" }}>
              <kbd style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "4px", padding: "1px 5px", fontSize: "0.68rem", color: p.color, fontFamily: "monospace" }}>
                {p.key}
              </kbd>
              {" "}{p.label}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
