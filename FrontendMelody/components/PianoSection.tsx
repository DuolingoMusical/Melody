"use client";
import React from "react";

// ─── Piano note data ────────────────────────────────────────────────────────
type PianoKey = {
  note: string; freq: number; type: "white" | "black";
  whiteIdx?: number; leftPx?: number; key: string;
};

const PIANO_KEYS: PianoKey[] = [
  // ─── Octave 4 ───
  { note: "C4",  freq: 261.63, type: "white", whiteIdx: 0,  key: "a" },
  { note: "C#4", freq: 277.18, type: "black", leftPx: 27,   key: "w" },
  { note: "D4",  freq: 293.66, type: "white", whiteIdx: 1,  key: "s" },
  { note: "D#4", freq: 311.13, type: "black", leftPx: 67,   key: "e" },
  { note: "E4",  freq: 329.63, type: "white", whiteIdx: 2,  key: "d" },
  { note: "F4",  freq: 349.23, type: "white", whiteIdx: 3,  key: "f" },
  { note: "F#4", freq: 369.99, type: "black", leftPx: 147,  key: "t" },
  { note: "G4",  freq: 392.00, type: "white", whiteIdx: 4,  key: "g" },
  { note: "G#4", freq: 415.30, type: "black", leftPx: 187,  key: "y" },
  { note: "A4",  freq: 440.00, type: "white", whiteIdx: 5,  key: "h" },
  { note: "A#4", freq: 466.16, type: "black", leftPx: 227,  key: "u" },
  { note: "B4",  freq: 493.88, type: "white", whiteIdx: 6,  key: "j" },
  // ─── Octave 5 ───
  { note: "C5",  freq: 523.25, type: "white", whiteIdx: 7,  key: "k" },
  { note: "C#5", freq: 554.37, type: "black", leftPx: 307,  key: "i" },
  { note: "D5",  freq: 587.33, type: "white", whiteIdx: 8,  key: "l" },
  { note: "D#5", freq: 622.25, type: "black", leftPx: 347,  key: "o" },
  { note: "E5",  freq: 659.25, type: "white", whiteIdx: 9,  key: ";" },
  { note: "F5",  freq: 698.46, type: "white", whiteIdx: 10, key: "'" },
  { note: "F#5", freq: 739.99, type: "black", leftPx: 427,  key: "p" },
  { note: "G5",  freq: 783.99, type: "white", whiteIdx: 11, key: "z" },
  { note: "G#5", freq: 830.61, type: "black", leftPx: 467,  key: "[" },
  { note: "A5",  freq: 880.00, type: "white", whiteIdx: 12, key: "x" },
  { note: "A#5", freq: 932.33, type: "black", leftPx: 507,  key: "]" },
  { note: "B5",  freq: 987.77, type: "white", whiteIdx: 13, key: "c" },
];

// ─── Simple melodies to learn ────────────────────────────────────────────────
const LEARN_MELODIES: { name: string; notes: string[] }[] = [
  { name: "Cumpleaños", notes: ["C4","C4","D4","C4","F4","E4","C4","C4","D4","C4","G4","F4"] },
  { name: "Estrellita", notes: ["C4","C4","G4","G4","A4","A4","G4","F4","F4","E4","E4","D4","D4","C4"] },
  { name: "Oda a la Alegría", notes: ["E4","E4","F4","G4","G4","F4","E4","D4","C4","C4","D4","E4","E4","D4","D4"] },
  { name: "Jingle Bells", notes: ["E4","E4","E4","E4","E4","E4","E4","G4","C4","D4","E4"] },
];

export function PianoSection() {
  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const [pressed,    setPressed]    = React.useState<Set<string>>(new Set());
  const [lastNote,   setLastNote]   = React.useState<string>("");
  const [totalHits,  setTotalHits]  = React.useState(0);
  const [mode,       setMode]       = React.useState<"free" | "learn">("free");
  const [melodyIdx,  setMelodyIdx]  = React.useState(0);
  const [stepIdx,    setStepIdx]    = React.useState(0);
  const [correct,    setCorrect]    = React.useState(0);

  function getCtx() {
    if (!audioCtxRef.current || audioCtxRef.current.state === "closed")
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (audioCtxRef.current.state === "suspended") audioCtxRef.current.resume();
    return audioCtxRef.current;
  }

  const playNote = React.useCallback((key: PianoKey) => {
    try {
      const ctx = getCtx();
      const t = ctx.currentTime;
      const f = key.freq;

      // 3 oscillators for a richer piano tone
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      osc1.type = "triangle"; osc1.frequency.value = f;
      osc2.type = "sine";     osc2.frequency.value = f * 2;
      osc3.type = "sine";     osc3.frequency.value = f * 4;

      const g1 = ctx.createGain();
      const g2 = ctx.createGain();
      const g3 = ctx.createGain();

      // ADSR: fast attack, natural piano decay
      g1.gain.setValueAtTime(0, t);
      g1.gain.linearRampToValueAtTime(0.65, t + 0.008);
      g1.gain.exponentialRampToValueAtTime(0.22, t + 0.3);
      g1.gain.exponentialRampToValueAtTime(0.001, t + 2.8);

      g2.gain.setValueAtTime(0, t);
      g2.gain.linearRampToValueAtTime(0.18, t + 0.008);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.6);

      g3.gain.setValueAtTime(0, t);
      g3.gain.linearRampToValueAtTime(0.06, t + 0.008);
      g3.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -20; comp.ratio.value = 12;
      comp.attack.value = 0.003; comp.release.value = 0.25;

      osc1.connect(g1); g1.connect(comp);
      osc2.connect(g2); g2.connect(comp);
      osc3.connect(g3); g3.connect(comp);
      comp.connect(ctx.destination);

      [osc1, osc2, osc3].forEach(o => o.start(t));
      osc1.stop(t + 3.0);
      osc2.stop(t + 1.0);
      osc3.stop(t + 0.5);
    } catch { /* audio ctx unavailable */ }

    setPressed(p => { const n = new Set(p); n.add(key.note); return n; });
    setTimeout(() => setPressed(p => { const n = new Set(p); n.delete(key.note); return n; }), 300);
    setLastNote(key.note);
    setTotalHits(h => h + 1);

    // Learn mode: check if correct
    if (mode === "learn") {
      const mel = LEARN_MELODIES[melodyIdx];
      if (key.note === mel.notes[stepIdx]) {
        setCorrect(c => c + 1);
        setStepIdx(s => {
          const next = s + 1;
          if (next >= mel.notes.length) { setTimeout(() => setStepIdx(0), 800); return s; }
          return next;
        });
      }
    }
  }, [mode, melodyIdx, stepIdx]);

  // Keyboard support
  React.useEffect(() => {
    const keyMap: Record<string, PianoKey> = {};
    PIANO_KEYS.forEach(k => { keyMap[k.key] = k; });
    const handler = (ev: KeyboardEvent) => {
      if (ev.repeat || (ev.target as HTMLElement)?.tagName === "INPUT") return;
      const k = keyMap[ev.key.toLowerCase()];
      if (k) { ev.preventDefault(); playNote(k); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [playNote]);

  const whiteKeys = PIANO_KEYS.filter(k => k.type === "white");
  const blackKeys = PIANO_KEYS.filter(k => k.type === "black");
  const mel = LEARN_MELODIES[melodyIdx];
  const nextNote = mode === "learn" ? mel.notes[stepIdx] : null;
  const accuracy = totalHits > 0 ? Math.round((correct / totalHits) * 100) : 0;

  return (
    <div className="fade-in">
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "6px", display: "flex", alignItems: "center", gap: "10px" }}>
        🎹 Piano Virtual
        <span className="badge badge-accent" style={{ fontSize: "0.65rem" }}>Web Audio API</span>
      </h2>
      <p className="text-secondary mb-4">Toca las teclas con el ratón o el teclado del ordenador. Aprende melodías en Modo Guiado.</p>

      {/* Mode selector */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap", alignItems: "center" }}>
        {(["free", "learn"] as const).map(m => (
          <button key={m} className={`btn btn-sm ${mode === m ? "btn-primary" : "btn-secondary"}`}
            onClick={() => { setMode(m); setStepIdx(0); setCorrect(0); }}>
            {m === "free" ? "🎵 Práctica libre" : "📚 Modo guiado"}
          </button>
        ))}
        {mode === "learn" && (
          <div style={{ display: "flex", gap: "6px", marginLeft: "8px" }}>
            {LEARN_MELODIES.map((ml, i) => (
              <button key={i} className={`btn btn-sm ${melodyIdx === i ? "btn-primary" : "btn-secondary"}`}
                onClick={() => { setMelodyIdx(i); setStepIdx(0); setCorrect(0); }}>
                {ml.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Learn mode indicator */}
      {mode === "learn" && (
        <div className="card mb-4 fade-in" style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.3)", padding: "12px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
            <div>
              <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px" }}>Siguiente nota</span>
              <div style={{ fontSize: "2rem", fontWeight: 900, fontFamily: "var(--font-display)", color: "var(--accent-light)", lineHeight: 1 }}>
                {nextNote || "✓"}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginBottom: "6px" }}>
                {mel.notes.map((n, i) => (
                  <span key={i} style={{
                    padding: "2px 6px", borderRadius: "4px", fontSize: "0.7rem", fontWeight: 700,
                    background: i < stepIdx ? "rgba(16,185,129,0.2)" : i === stepIdx ? "var(--accent)" : "var(--bg-secondary)",
                    color: i < stepIdx ? "#10b981" : i === stepIdx ? "#fff" : "var(--text-muted)",
                    border: i === stepIdx ? "none" : "1px solid var(--border)",
                  }}>{n}</span>
                ))}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                Paso {Math.min(stepIdx + 1, mel.notes.length)} / {mel.notes.length}
                {totalHits > 0 && <span style={{ marginLeft: "12px", color: accuracy >= 70 ? "#10b981" : "#f59e0b" }}>Precisión: {accuracy}%</span>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Piano keyboard */}
      <div className="card" style={{ padding: "20px", background: "linear-gradient(180deg,#1a1a2e,#0f0f1a)", border: "1px solid rgba(124,58,237,0.3)", overflowX: "auto" }}>
        <div style={{ position: "relative", width: "560px", height: "160px", userSelect: "none", margin: "0 auto" }}>

          {/* White keys */}
          {whiteKeys.map(k => {
            const isPressed = pressed.has(k.note);
            const isNext = mode === "learn" && k.note === nextNote;
            return (
              <div key={k.note}
                onMouseDown={() => playNote(k)}
                style={{
                  position: "absolute",
                  left: `${k.whiteIdx! * 40}px`,
                  top: 0, width: "38px", height: "150px",
                  background: isPressed
                    ? "linear-gradient(180deg,#7c3aed,#a78bfa)"
                    : isNext
                    ? "linear-gradient(180deg,#d1fae5,#a7f3d0)"
                    : "linear-gradient(180deg,#ffffff,#f0f0f0)",
                  border: isPressed ? "none" : "1px solid #ccc",
                  borderRadius: "0 0 6px 6px",
                  cursor: "pointer",
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "flex-end",
                  paddingBottom: "10px",
                  zIndex: 1,
                  transition: "background 0.06s",
                  boxShadow: isPressed ? "0 0 20px rgba(124,58,237,0.6)" : isNext ? "0 0 12px rgba(16,185,129,0.5)" : "2px 4px 6px rgba(0,0,0,0.3)",
                }}>
                <span style={{ fontSize: "0.6rem", fontWeight: 700, color: isPressed ? "#fff" : isNext ? "#059669" : "#9490b5", letterSpacing: "0.5px" }}>{k.note}</span>
                <span style={{ fontSize: "0.5rem", color: isPressed ? "#e9d5ff" : "#c0c0c0", marginTop: "2px" }}>[{k.key}]</span>
              </div>
            );
          })}

          {/* Black keys */}
          {blackKeys.map(k => {
            const isPressed = pressed.has(k.note);
            const isNext = mode === "learn" && k.note === nextNote;
            return (
              <div key={k.note}
                onMouseDown={() => playNote(k)}
                style={{
                  position: "absolute",
                  left: `${k.leftPx}px`,
                  top: 0, width: "26px", height: "96px",
                  background: isPressed
                    ? "linear-gradient(180deg,#7c3aed,#5b21b6)"
                    : isNext
                    ? "linear-gradient(180deg,#059669,#047857)"
                    : "linear-gradient(180deg,#1a1a2e,#0a0a18)",
                  borderRadius: "0 0 5px 5px",
                  cursor: "pointer",
                  zIndex: 2,
                  transition: "background 0.06s",
                  boxShadow: isPressed ? "0 0 16px rgba(124,58,237,0.8)" : "2px 4px 4px rgba(0,0,0,0.5)",
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "flex-end",
                  paddingBottom: "6px",
                }}>
                <span style={{ fontSize: "0.45rem", color: isPressed ? "#e9d5ff" : "#555", fontWeight: 700 }}>{k.key}</span>
              </div>
            );
          })}
        </div>

        {/* Note display */}
        <div style={{ textAlign: "center", marginTop: "14px", minHeight: "28px" }}>
          {lastNote ? (
            <span style={{ fontSize: "1.1rem", fontWeight: 900, fontFamily: "var(--font-display)", color: "var(--accent-light)" }}>
              🎵 {lastNote}
              <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 400, marginLeft: "8px" }}>
                {totalHits} notas tocadas
              </span>
            </span>
          ) : (
            <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Haz clic en las teclas o usa el teclado: A–J (blancas) · W E T Y U (negras)</span>
          )}
        </div>
      </div>

      {/* Keyboard shortcut reference */}
      <div style={{ marginTop: "14px", padding: "12px 16px", background: "rgba(124,58,237,0.05)", border: "1px solid rgba(124,58,237,0.15)", borderRadius: "var(--radius-sm)", overflowX: "auto" }}>
        <p style={{ fontSize: "0.73rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.9, whiteSpace: "nowrap" }}>
          <strong style={{ color: "var(--accent-light)" }}>⌨ Octava 4:</strong>{" "}
          {["a=C4","w=C#4","s=D4","e=D#4","d=E4","f=F4","t=F#4","g=G4","y=G#4","h=A4","u=A#4","j=B4"].map(s => (
            <span key={s} style={{ marginRight: "8px" }}>
              <kbd style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "3px", padding: "1px 5px", fontSize: "0.65rem", fontFamily: "monospace", color: "var(--accent-light)" }}>
                {s.split("=")[0]}
              </kbd>
              {" "}{s.split("=")[1]}{" "}
            </span>
          ))}
          &nbsp;|&nbsp;
          <strong style={{ color: "var(--accent-light)" }}>Octava 5:</strong>{" "}
          {["k=C5","l=D5","z=G5","x=A5","c=B5"].map(s => (
            <span key={s} style={{ marginRight: "8px" }}>
              <kbd style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "3px", padding: "1px 5px", fontSize: "0.65rem", fontFamily: "monospace", color: "var(--accent-light)" }}>
                {s.split("=")[0]}
              </kbd>
              {" "}{s.split("=")[1]}{" "}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
