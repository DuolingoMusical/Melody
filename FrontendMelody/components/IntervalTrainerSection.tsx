"use client";
import React from "react";

// ─── Entrenamiento auditivo de intervalos ──────────────────────────────────
// Escuchas un intervalo (2 notas) y debes reproducirlo a oído en el piano.
// Las canciones de referencia están verificadas: Soundfly/Flypaper
// "Interval Cheat Sheet" (ascendentes) y su guía de intervalos descendentes.

const NOTE_NAMES = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
function midiToLabel(midi: number) {
  const name = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${name}${octave}`;
}
function midiToFreq(midi: number) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface IntervalDef { semitones: number; name: string; short: string; asc: string; desc: string; }

const INTERVALS: IntervalDef[] = [
  { semitones: 1,  name: "Segunda menor", short: "m2", asc: "🎬 Tiburón (Jaws) — el famoso tema de John Williams",        desc: "🎼 Para Elise — Beethoven (primeras 2 notas)" },
  { semitones: 2,  name: "Segunda mayor", short: "M2", asc: "🎂 Cumpleaños Feliz — notas 2ª y 3ª (\"-py\" → \"Bir-\")",      desc: "🎵 Yesterday — The Beatles (\"Yes-ter...\")" },
  { semitones: 3,  name: "Tercera menor", short: "m3", asc: "🎄 Greensleeves — primeras 2 notas",                          desc: "🎵 Hey Jude — The Beatles (las primeras 2 notas)" },
  { semitones: 4,  name: "Tercera mayor", short: "M3", asc: "⛪ When the Saints Go Marching In",                           desc: "🎼 5ª Sinfonía de Beethoven (motivo inicial)" },
  { semitones: 5,  name: "Cuarta justa",  short: "4J", asc: "👰 Aquí Viene la Novia (marcha nupcial)",                     desc: "🚂 I've Been Working on the Railroad" },
  { semitones: 7,  name: "Quinta justa",  short: "5J", asc: "⭐ Estrellita (Twinkle Twinkle Little Star)",                 desc: "🦢 El Lago de los Cisnes — Tchaikovsky (solo de oboe)" },
  { semitones: 10, name: "Séptima menor", short: "m7", asc: "🎭 Somewhere — West Side Story",                             desc: "🍉 Watermelon Man — Herbie Hancock" },
  { semitones: 11, name: "Séptima mayor", short: "M7", asc: "🎹 Take On Me — a-ha (\"Take ooon...\")",                     desc: "🎤 I Love You — Cole Porter" },
  { semitones: 12, name: "Octava",        short: "8J", asc: "🌈 Somewhere Over the Rainbow",                              desc: "📺 Tema de Doogie Howser, M.D." },
];

type Direction = "asc" | "desc";
interface Question { interval: IntervalDef; direction: Direction; root: number; target: number; }

const LOW = 60, HIGH = 72; // C4..C5 — rango del mini-piano

function buildSession(n = 10): Question[] {
  const pool: { interval: IntervalDef; direction: Direction }[] = [];
  INTERVALS.forEach(iv => { pool.push({ interval: iv, direction: "asc" }); pool.push({ interval: iv, direction: "desc" }); });
  // Shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, Math.min(n, pool.length));
  return picked.map(({ interval, direction }) => {
    let root: number, target: number;
    if (direction === "asc") {
      root = LOW + Math.floor(Math.random() * (HIGH - interval.semitones - LOW + 1));
      target = root + interval.semitones;
    } else {
      root = LOW + interval.semitones + Math.floor(Math.random() * (HIGH - interval.semitones - LOW + 1));
      target = root - interval.semitones;
    }
    return { interval, direction, root, target };
  });
}

// ─── Mini piano (1 octava, sin etiquetas — para escuchar "a ciegas") ──────
const WHITE_OFFSETS = [0, 1, 2, 3, 4, 5, 6, 7]; // C D E F G A B C (whiteIdx)
const KEY_MIDI_WHITE = [60, 62, 64, 65, 67, 69, 71, 72];
const KEY_MIDI_BLACK: { midi: number; leftPx: number }[] = [
  { midi: 61, leftPx: 27 }, { midi: 63, leftPx: 67 }, { midi: 66, leftPx: 147 },
  { midi: 68, leftPx: 187 }, { midi: 70, leftPx: 227 },
];

function MiniPiano({ onPlay, pressedMidis, revealed }: {
  onPlay: (midi: number) => void;
  pressedMidis: Set<number>;
  revealed: boolean;
}) {
  return (
    <div style={{ position: "relative", width: "320px", height: "130px", margin: "0 auto", userSelect: "none" }}>
      {KEY_MIDI_WHITE.map((midi, i) => {
        const isPressed = pressedMidis.has(midi);
        return (
          <div key={midi} onMouseDown={() => onPlay(midi)}
            style={{
              position: "absolute", left: `${WHITE_OFFSETS[i] * 40}px`, top: 0,
              width: "38px", height: "122px",
              background: isPressed ? "linear-gradient(180deg,#7c3aed,#a78bfa)" : "linear-gradient(180deg,#ffffff,#f0f0f0)",
              border: isPressed ? "none" : "1px solid #ccc", borderRadius: "0 0 6px 6px",
              cursor: "pointer", zIndex: 1, display: "flex", alignItems: "flex-end", justifyContent: "center",
              paddingBottom: "8px", boxShadow: isPressed ? "0 0 16px rgba(124,58,237,0.6)" : "2px 4px 6px rgba(0,0,0,0.25)",
              transition: "background 0.08s",
            }}>
            {revealed && <span style={{ fontSize: "0.55rem", color: isPressed ? "#fff" : "#9490b5", fontWeight: 700 }}>{midiToLabel(midi)}</span>}
          </div>
        );
      })}
      {KEY_MIDI_BLACK.map(({ midi, leftPx }) => {
        const isPressed = pressedMidis.has(midi);
        return (
          <div key={midi} onMouseDown={() => onPlay(midi)}
            style={{
              position: "absolute", left: `${leftPx}px`, top: 0, width: "26px", height: "78px",
              background: isPressed ? "linear-gradient(180deg,#7c3aed,#5b21b6)" : "linear-gradient(180deg,#1a1a2e,#0a0a18)",
              borderRadius: "0 0 5px 5px", cursor: "pointer", zIndex: 2,
              boxShadow: isPressed ? "0 0 14px rgba(124,58,237,0.8)" : "2px 4px 4px rgba(0,0,0,0.5)",
              transition: "background 0.08s",
            }} />
        );
      })}
    </div>
  );
}

export function IntervalTrainerSection() {
  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const [session, setSession]   = React.useState<Question[]>(() => buildSession());
  const [qIdx, setQIdx]         = React.useState(0);
  const [clicked, setClicked]   = React.useState<number[]>([]);
  const [pressed, setPressed]   = React.useState<Set<number>>(new Set());
  const [score, setScore]       = React.useState(0);
  const [slow, setSlow]         = React.useState(false);
  const [done, setDone]         = React.useState(false);

  const q = session[qIdx];
  const revealed = clicked.length >= 2;
  const isCorrect = revealed && clicked[0] === q.root && clicked[1] === q.target;

  function getCtx() {
    if (!audioCtxRef.current || audioCtxRef.current.state === "closed")
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (audioCtxRef.current.state === "suspended") audioCtxRef.current.resume();
    return audioCtxRef.current;
  }

  const flash = (midi: number) => {
    setPressed(p => new Set(p).add(midi));
    setTimeout(() => setPressed(p => { const n = new Set(p); n.delete(midi); return n; }), 260);
  };

  const playTone = (midi: number, when = 0) => {
    const ctx = getCtx();
    const t = ctx.currentTime + when;
    const f = midiToFreq(midi);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle"; osc.frequency.value = f;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.5, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.5);
    setTimeout(() => flash(midi), when * 1000);
  };

  const playExample = () => {
    const gap = slow ? 0.95 : 0.55;
    playTone(q.root, 0);
    playTone(q.target, gap);
  };

  const handleKeyClick = (midi: number) => {
    if (revealed) return; // ya respondió esta pregunta
    playTone(midi, 0);
    setClicked(prev => {
      if (prev.length >= 2) return prev;
      const next = [...prev, midi];
      return next;
    });
  };

  const nextQuestion = () => {
    if (isCorrect) setScore(s => s + 1);
    if (qIdx + 1 >= session.length) { setDone(true); return; }
    setQIdx(i => i + 1);
    setClicked([]);
  };

  const restart = () => {
    setSession(buildSession());
    setQIdx(0); setClicked([]); setScore(0); setDone(false);
  };

  const accuracy = Math.round((score / session.length) * 100);
  const songRef = q ? (q.direction === "asc" ? q.interval.asc : q.interval.desc) : "";

  if (done) {
    return (
      <div className="fade-in">
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "6px", display: "flex", alignItems: "center", gap: "10px" }}>
          👂 Entrenamiento de Intervalos
        </h2>
        <div className="card" style={{
          padding: "28px", textAlign: "center",
          background: accuracy >= 80 ? "rgba(16,185,129,0.1)" : accuracy >= 50 ? "rgba(245,158,11,0.1)" : "rgba(239,68,68,0.1)",
          border: `1px solid ${accuracy >= 80 ? "var(--green)" : accuracy >= 50 ? "#f59e0b" : "var(--red)"}40`,
        }}>
          <div style={{ fontSize: "3rem", fontWeight: 900, fontFamily: "var(--font-display)",
            color: accuracy >= 80 ? "var(--green)" : accuracy >= 50 ? "#f59e0b" : "var(--red)" }}>
            {accuracy}%
          </div>
          <p style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "4px" }}>
            {score} de {session.length} intervalos correctos
          </p>
          <p className="text-secondary mb-4" style={{ fontSize: "0.85rem" }}>
            {accuracy >= 80 ? "¡Tienes muy buen oído!" : accuracy >= 50 ? "Buen progreso, sigue practicando." : "El oído musical se entrena — repite la sesión."}
          </p>
          <button className="btn btn-primary" onClick={restart}>🔁 Nueva ronda</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "6px", display: "flex", alignItems: "center", gap: "10px" }}>
        👂 Entrenamiento de Intervalos
        <span className="badge badge-accent" style={{ fontSize: "0.65rem" }}>Oído musical</span>
      </h2>
      <p className="text-secondary mb-4">
        Escucha el ejemplo y reprodúcelo a oído en el piano (sin ver los nombres de las notas). Al responder, te mostramos
        el intervalo y una canción real donde puedes encontrarlo.
      </p>

      {/* Progress */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
        <span className="badge badge-muted">{qIdx + 1} de {session.length} preguntas</span>
        <span className="badge badge-green">✓ {score}</span>
        <div style={{ flex: 1, height: "6px", background: "var(--border)", borderRadius: "99px", overflow: "hidden" }}>
          <div style={{ width: `${(qIdx / session.length) * 100}%`, height: "100%", background: "var(--gradient-main)", transition: "width 0.3s" }} />
        </div>
      </div>

      <div className="card" style={{ padding: "24px", textAlign: "center" }}>
        {/* Controls */}
        <div style={{ display: "flex", gap: "8px", justifyContent: "center", marginBottom: "20px", flexWrap: "wrap" }}>
          <button className="btn btn-primary btn-sm" onClick={playExample}>🔊 Escuchar ejemplo</button>
          <button className={`btn btn-sm ${slow ? "btn-primary" : "btn-secondary"}`} onClick={() => setSlow(s => !s)}>🐢 Lento</button>
          {clicked.length > 0 && !revealed && (
            <button className="btn btn-secondary btn-sm" onClick={() => setClicked([])}>↺ Borrar intento</button>
          )}
        </div>

        {/* Attempt indicator */}
        <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "14px" }}>
          {revealed ? "Respuesta registrada" : clicked.length === 0 ? "Toca 2 notas en el piano para reproducir el ejemplo" : "Toca la 2ª nota…"}
        </p>

        <MiniPiano onPlay={handleKeyClick} pressedMidis={pressed} revealed={revealed} />

        {/* Feedback */}
        {revealed && (
          <div className="fade-in" style={{
            marginTop: "20px", padding: "16px", borderRadius: "var(--radius-sm)", textAlign: "left",
            background: isCorrect ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
            border: `1px solid ${isCorrect ? "var(--green)" : "var(--red)"}40`,
          }}>
            <p style={{ fontWeight: 800, fontSize: "1rem", marginBottom: "8px", color: isCorrect ? "var(--green)" : "var(--red)" }}>
              {isCorrect ? "✓ ¡Correcto!" : "✗ No era esa nota"}
            </p>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "6px" }}>
              <strong style={{ color: "var(--text-primary)" }}>{q.interval.name} ({q.interval.short})</strong>
              {" "}{q.direction === "asc" ? "ascendente" : "descendente"} ·{" "}
              {midiToLabel(q.root)} → {midiToLabel(q.target)}
            </p>
            <p style={{ fontSize: "0.82rem", color: "var(--accent-light)" }}>
              Suena como: {songRef}
            </p>
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "6px" }}>
              Tu intento: {clicked.map(midiToLabel).join(" → ")}
            </p>
            <button className="btn btn-primary btn-sm" style={{ marginTop: "12px" }} onClick={nextQuestion}>
              {qIdx + 1 >= session.length ? "Ver resultados →" : "Siguiente →"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
