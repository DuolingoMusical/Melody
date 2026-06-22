"use client";
import React from "react";
import type { PitchState } from "../hooks/usePitchDetector";
import { RiffHighway } from "./RiffHighway";

// ─── Chord data ──────────────────────────────────────────────────────────────
// frets: [E_low, A, D, G, B, e_high]
// -1 = muted (X), 0 = open (O), 1-5 = fret number
type Chord = {
  name: string; fullName: string; frets: number[];
  fingers: { str: number; fret: number; f: number }[]; // string (0=low E), fret, finger num
  capo?: number;
  color: string;
};

const GUITAR_CHORDS: Chord[] = [
  {
    name: "C", fullName: "Do Mayor", color: "#7c3aed",
    frets: [-1, 3, 2, 0, 1, 0],
    fingers: [{ str: 1, fret: 3, f: 3 }, { str: 2, fret: 2, f: 2 }, { str: 4, fret: 1, f: 1 }],
  },
  {
    name: "G", fullName: "Sol Mayor", color: "#06b6d4",
    frets: [3, 2, 0, 0, 0, 3],
    fingers: [{ str: 0, fret: 3, f: 3 }, { str: 1, fret: 2, f: 2 }, { str: 5, fret: 3, f: 4 }],
  },
  {
    name: "D", fullName: "Re Mayor", color: "#10b981",
    frets: [-1, -1, 0, 2, 3, 2],
    fingers: [{ str: 3, fret: 2, f: 1 }, { str: 4, fret: 3, f: 3 }, { str: 5, fret: 2, f: 2 }],
  },
  {
    name: "A", fullName: "La Mayor", color: "#f59e0b",
    frets: [-1, 0, 2, 2, 2, 0],
    fingers: [{ str: 2, fret: 2, f: 1 }, { str: 3, fret: 2, f: 2 }, { str: 4, fret: 2, f: 3 }],
  },
  {
    name: "E", fullName: "Mi Mayor", color: "#f97316",
    frets: [0, 2, 2, 1, 0, 0],
    fingers: [{ str: 1, fret: 2, f: 2 }, { str: 2, fret: 2, f: 3 }, { str: 3, fret: 1, f: 1 }],
  },
  {
    name: "Am", fullName: "La Menor", color: "#ec4899",
    frets: [-1, 0, 2, 2, 1, 0],
    fingers: [{ str: 2, fret: 2, f: 2 }, { str: 3, fret: 2, f: 3 }, { str: 4, fret: 1, f: 1 }],
  },
  {
    name: "Em", fullName: "Mi Menor", color: "#a78bfa",
    frets: [0, 2, 2, 0, 0, 0],
    fingers: [{ str: 1, fret: 2, f: 2 }, { str: 2, fret: 2, f: 3 }],
  },
  {
    name: "Dm", fullName: "Re Menor", color: "#34d399",
    frets: [-1, -1, 0, 2, 3, 1],
    fingers: [{ str: 3, fret: 2, f: 2 }, { str: 4, fret: 3, f: 3 }, { str: 5, fret: 1, f: 1 }],
  },
];

// SVG Chord diagram renderer
function ChordDiagram({ chord, size = 1 }: { chord: Chord; size?: number }) {
  const W = 80 * size;
  const H = 100 * size;
  const TOP = 22 * size;
  const LEFT = 12 * size;
  const strGap = 13 * size;
  const fretGap = 15 * size;
  const dotR = 5 * size;
  const numStrings = 6;
  const numFrets = 5;

  // Determine if we need to shift display (for high-position chords)
  const minFret = Math.min(...chord.frets.filter(f => f > 0));
  const maxFret = Math.max(...chord.frets);
  const startFret = maxFret > 5 ? minFret : 1;
  const showNut = startFret === 1;

  const strings = chord.frets.map((fret, idx) => {
    const x = LEFT + idx * strGap;
    return { x, fret, idx };
  });

  return (
    <svg width={W} height={H + 10} xmlns="http://www.w3.org/2000/svg">
      {/* String names at bottom */}
      {["E", "A", "D", "G", "B", "e"].map((n, i) => (
        <text key={i} x={LEFT + i * strGap} y={H + 8 * size} textAnchor="middle" fontSize={7 * size} fill="#6a6490">{n}</text>
      ))}

      {/* Nut or position indicator */}
      {showNut
        ? <rect x={LEFT - 4 * size} y={TOP - 4 * size} width={(numStrings - 1) * strGap + 8 * size} height={4 * size} rx={2 * size} fill="#a0a0b0" />
        : <text x={LEFT + (numStrings - 1) * strGap + 6 * size} y={TOP + fretGap / 2} fontSize={8 * size} fill="#9490b5">{startFret}</text>
      }

      {/* Fret lines */}
      {Array.from({ length: numFrets + 1 }, (_, i) => (
        <line key={i}
          x1={LEFT} y1={TOP + i * fretGap}
          x2={LEFT + (numStrings - 1) * strGap} y2={TOP + i * fretGap}
          stroke="#333355" strokeWidth={i === 0 && showNut ? 0 : size}
        />
      ))}

      {/* String lines */}
      {Array.from({ length: numStrings }, (_, i) => (
        <line key={i}
          x1={LEFT + i * strGap} y1={TOP}
          x2={LEFT + i * strGap} y2={TOP + numFrets * fretGap}
          stroke="#444466" strokeWidth={size}
        />
      ))}

      {/* Muted / open string indicators */}
      {strings.map(({ x, fret }) => {
        if (fret === -1) return (
          <text key={x} x={x} y={TOP - 6 * size} textAnchor="middle" fontSize={9 * size} fill="#ef4444" fontWeight="bold">×</text>
        );
        if (fret === 0) return (
          <circle key={x} cx={x} cy={TOP - 6 * size} r={4 * size} fill="none" stroke={chord.color} strokeWidth={size} />
        );
        return null;
      })}

      {/* Finger dots */}
      {chord.fingers.map((f) => {
        const adjustedFret = f.fret - (startFret - 1);
        const cx = LEFT + f.str * strGap;
        const cy = TOP + (adjustedFret - 0.5) * fretGap;
        return (
          <g key={`${f.str}-${f.fret}`}>
            <circle cx={cx} cy={cy} r={dotR} fill={chord.color} />
            <text x={cx} y={cy + 3.5 * size} textAnchor="middle" fontSize={7 * size} fill="#fff" fontWeight="bold">{f.f}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function GuitarChordsSection({ pitch }: { pitch?: PitchState }) {
  const [selected, setSelected] = React.useState<Chord | null>(null);
  const [filter,   setFilter]   = React.useState<"all" | "major" | "minor">("all");
  const [view,     setView]     = React.useState<"chords" | "rhythm">("chords");

  const filtered = filter === "all" ? GUITAR_CHORDS
    : filter === "major" ? GUITAR_CHORDS.filter(c => !c.name.includes("m"))
    : GUITAR_CHORDS.filter(c => c.name.includes("m"));

  return (
    <div className="fade-in">
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "6px", display: "flex", alignItems: "center", gap: "10px" }}>
        🎸 Acordes de Guitarra
        <span className="badge badge-accent" style={{ fontSize: "0.65rem" }}>{view === "chords" ? "Diagramas SVG" : "Modo Ritmo"}</span>
      </h2>
      <p className="text-secondary mb-4">
        {view === "chords"
          ? "Los acordes más usados para principiantes. Haz clic en un acorde para ver el diagrama ampliado con las posiciones de cada dedo."
          : "Practica riffs reales tocando las notas a tiempo, como en un juego de ritmo."}
      </p>

      {/* View tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        <button className={`btn btn-sm ${view === "chords" ? "btn-primary" : "btn-secondary"}`} onClick={() => setView("chords")}>
          🎼 Acordes
        </button>
        <button className={`btn btn-sm ${view === "rhythm" ? "btn-primary" : "btn-secondary"}`} onClick={() => setView("rhythm")} disabled={!pitch}>
          🎮 Ritmo
        </button>
      </div>

      {view === "rhythm" && pitch && <RiffHighway pitch={pitch} />}

      {view === "chords" && (<>

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        {(["all", "major", "minor"] as const).map(f => (
          <button key={f} className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setFilter(f)}>
            {f === "all" ? "🎵 Todos" : f === "major" ? "☀ Mayores" : "🌙 Menores"}
          </button>
        ))}
      </div>

      {/* Chord grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "12px", marginBottom: "24px" }}>
        {filtered.map(chord => (
          <button key={chord.name}
            onClick={() => setSelected(selected?.name === chord.name ? null : chord)}
            style={{
              background: selected?.name === chord.name
                ? `${chord.color}22`
                : "var(--bg-card)",
              border: `2px solid ${selected?.name === chord.name ? chord.color : "var(--border)"}`,
              borderRadius: "var(--radius-sm)", padding: "16px 12px",
              cursor: "pointer", textAlign: "center",
              transition: "all 0.15s",
              boxShadow: selected?.name === chord.name ? `0 0 20px ${chord.color}44` : "",
            }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "8px" }}>
              <ChordDiagram chord={chord} size={0.85} />
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", fontWeight: 800, color: chord.color }}>
              {chord.name}
            </div>
            <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", marginTop: "2px" }}>
              {chord.fullName}
            </div>
          </button>
        ))}
      </div>

      {/* Expanded chord detail */}
      {selected && (
        <div className="card fade-in" style={{ border: `1px solid ${selected.color}55`, background: `${selected.color}0a` }}>
          <div style={{ display: "flex", gap: "24px", alignItems: "flex-start", flexWrap: "wrap" }}>
            {/* Big diagram */}
            <div style={{ flexShrink: 0 }}>
              <ChordDiagram chord={selected} size={1.5} />
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: "180px" }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", margin: "0 0 4px", color: selected.color }}>
                {selected.name} — {selected.fullName}
              </h3>
              <div style={{ display: "flex", gap: "8px", marginBottom: "14px", flexWrap: "wrap" }}>
                {selected.name.includes("m") && !selected.name.endsWith("M")
                  ? <span className="badge badge-muted">Acorde menor</span>
                  : <span className="badge badge-muted">Acorde mayor</span>}
                <span className="badge badge-muted">6 cuerdas</span>
              </div>

              <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginBottom: "12px", lineHeight: 1.7 }}>
                <strong style={{ color: "var(--text-primary)" }}>Posiciones de los dedos:</strong>
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {selected.fingers.map((f, i) => {
                  const strings = ["Mi grave (E)", "La (A)", "Re (D)", "Sol (G)", "Si (B)", "Mi agudo (e)"];
                  const fingers = ["", "Índice", "Medio", "Anular", "Meñique"];
                  return (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{
                        width: "22px", height: "22px", borderRadius: "50%",
                        background: selected.color, color: "#fff",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "0.72rem", fontWeight: 700, flexShrink: 0,
                      }}>{f.f}</div>
                      <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                        <strong style={{ color: "var(--text-primary)" }}>{fingers[f.f]}</strong>
                        {" · Cuerda "}{strings[f.str]}{" · Traste "}{f.fret}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Open/muted strings */}
              <div style={{ marginTop: "12px" }}>
                {selected.frets.map((fret, i) => {
                  const strings = ["E", "A", "D", "G", "B", "e"];
                  if (fret === -1) return (
                    <span key={i} style={{ marginRight: "8px", fontSize: "0.75rem" }}>
                      <span style={{ color: "#ef4444", fontWeight: 700 }}>× </span>
                      <span style={{ color: "var(--text-muted)" }}>{strings[i]}</span>
                    </span>
                  );
                  if (fret === 0) return (
                    <span key={i} style={{ marginRight: "8px", fontSize: "0.75rem" }}>
                      <span style={{ color: selected.color, fontWeight: 700 }}>○ </span>
                      <span style={{ color: "var(--text-muted)" }}>{strings[i]} abierta</span>
                    </span>
                  );
                  return null;
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tip */}
      <div style={{ marginTop: "16px", padding: "12px 16px", background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: "var(--radius-sm)" }}>
        <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.7 }}>
          💡 <strong style={{ color: "#10b981" }}>Consejo:</strong> Empieza con <strong>Em</strong> y <strong>Am</strong> — son los acordes más fáciles de tocar. Una vez los domines, pasa a <strong>G</strong> y <strong>C</strong>. Con estos 4 acordes puedes tocar cientos de canciones.
        </p>
      </div>
      </>)}
    </div>
  );
}
