"use client";
import React from "react";
import type { PitchState } from "../hooks/usePitchDetector";

// ─── Afinación estándar (de la más gruesa a la más fina) ──────────────────
interface StringDef { label: string; octave: number; freq: number; num: number; }

const STRINGS: StringDef[] = [
  { label: "E", octave: 2, freq: 82.41,  num: 6 }, // Mi grave
  { label: "A", octave: 2, freq: 110.00, num: 5 }, // La
  { label: "D", octave: 3, freq: 146.83, num: 4 }, // Re
  { label: "G", octave: 3, freq: 196.00, num: 3 }, // Sol
  { label: "B", octave: 3, freq: 246.94, num: 2 }, // Si
  { label: "E", octave: 4, freq: 329.63, num: 1 }, // Mi agudo
];

// Posiciones en el clavijero (3 a cada lado), de arriba hacia abajo
const LEFT_ORDER  = [2, 1, 0]; // D, A, E(grave)
const RIGHT_ORDER = [3, 4, 5]; // G, B, E(agudo)

// Puntos de anclaje en la cejuela, de izquierda a derecha: E A D G B e
const NUT_X = [92, 99.2, 106.4, 113.6, 120.8, 128];

const TOLERANCE_CENTS = 70; // si está más lejos que esto de cualquier cuerda, no resaltamos nada

function centsBetween(freq: number, target: number) {
  return 1200 * Math.log2(freq / target);
}

type StatusKey = "intune" | "close" | "off";

function statusOf(cents: number): { key: StatusKey; color: string; label: string } {
  const a = Math.abs(cents);
  if (a <= 5) return { key: "intune", color: "var(--accent)", label: "Afinada" };
  if (a <= 20) return { key: "close", color: "#FFB020", label: cents > 0 ? "Un poco alta" : "Un poco baja" };
  return { key: "off", color: "var(--red)", label: cents > 0 ? "Muy alta" : "Muy baja" };
}

// ─── Headstock SVG ──────────────────────────────────────────────────────────
function Peg({ x, y, label, freqLabel, active, color, onRight }: {
  x: number; y: number; label: string; freqLabel: string;
  active: boolean; color: string; onRight: boolean;
}) {
  return (
    <g>
      <circle cx={x} cy={y} r={13} fill={active ? `${color}26` : "var(--bg-secondary)"}
        stroke={active ? color : "var(--border)"} strokeWidth={active ? 2.5 : 1.5}
        style={{ transition: "all 0.15s" }} />
      <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight={800}
        fill={active ? color : "var(--text-secondary)"}>{label}</text>
      <text x={onRight ? x + 20 : x - 20} y={y + 3.5} textAnchor={onRight ? "start" : "end"}
        fontSize="8.5" fill="var(--text-muted)">{freqLabel}</text>
    </g>
  );
}

function Headstock({ activeIdx, color }: { activeIdx: number | null; color: string }) {
  const pegY = [58, 95, 132];
  const leftX = 42, rightX = 178;

  return (
    <svg viewBox="0 0 220 300" width="220" height="300" xmlns="http://www.w3.org/2000/svg">
      {/* Paddle / headstock shape */}
      <path
        d="M110,8 C152,8 180,30 180,68 C180,108 154,128 132,140 L132,168 L88,168 L88,140
           C66,128 40,108 40,68 C40,30 68,8 110,8 Z"
        fill="var(--bg-card)" stroke="var(--border)" strokeWidth={1.5}
      />
      {/* Accent stripe */}
      <path d="M110,8 C152,8 180,30 180,68 C180,108 154,128 132,140 L132,168 L88,168 L88,140 C66,128 40,108 40,68 C40,30 68,8 110,8 Z"
        fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={1} opacity={0.5}/>
      <defs>
        <linearGradient id="tunerGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.2)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.05)" />
        </linearGradient>
      </defs>

      {/* Nut */}
      <rect x={86} y={166} width={48} height={5} rx={2} fill="#a0a0b0" />

      {/* Strings: peg -> nut */}
      {LEFT_ORDER.map((idx, row) => {
        const isActive = activeIdx === idx;
        const stroke = isActive ? color : "var(--border)";
        return (
          <path key={`l-${idx}`} d={`M${leftX + 13},${pegY[row]} Q${70},${pegY[row]} ${NUT_X[idx]},168`}
            fill="none" stroke={stroke} strokeWidth={isActive ? 2 : 1} />
        );
      })}
      {RIGHT_ORDER.map((idx, row) => {
        const isActive = activeIdx === idx;
        const stroke = isActive ? color : "var(--border)";
        return (
          <path key={`r-${idx}`} d={`M${rightX - 13},${pegY[row]} Q${150},${pegY[row]} ${NUT_X[idx]},168`}
            fill="none" stroke={stroke} strokeWidth={isActive ? 2 : 1} />
        );
      })}

      {/* Fretboard hint */}
      {[188, 208, 228, 248, 268].map((y, i) => (
        <line key={i} x1={82} y1={y} x2={138} y2={y} stroke="var(--border)" strokeWidth={1} opacity={0.5} />
      ))}
      {NUT_X.map((x, idx) => (
        <line key={idx} x1={x} y1={171} x2={x} y2={288}
          stroke={activeIdx === idx ? color : "var(--border)"}
          strokeWidth={activeIdx === idx ? 2 : 1} opacity={activeIdx === idx ? 1 : 0.6} />
      ))}

      {/* Pegs */}
      {LEFT_ORDER.map((idx, row) => {
        const s = STRINGS[idx];
        return <Peg key={`pl-${idx}`} x={leftX} y={pegY[row]} label={s.label} freqLabel={`${s.freq.toFixed(1)}Hz`}
          active={activeIdx === idx} color={color} onRight={false} />;
      })}
      {RIGHT_ORDER.map((idx, row) => {
        const s = STRINGS[idx];
        return <Peg key={`pr-${idx}`} x={rightX} y={pegY[row]} label={s.label} freqLabel={`${s.freq.toFixed(1)}Hz`}
          active={activeIdx === idx} color={color} onRight={true} />;
      })}
    </svg>
  );
}

// ─── Main section ───────────────────────────────────────────────────────────
export function GuitarTunerSection({ pitch }: { pitch: PitchState }) {
  const tuning = React.useMemo(() => {
    if (!pitch.isListening || !pitch.frequency || pitch.frequency <= 0) return null;
    let best: { idx: number; cents: number } | null = null;
    STRINGS.forEach((s, idx) => {
      const c = centsBetween(pitch.frequency, s.freq);
      if (best === null || Math.abs(c) < Math.abs(best.cents)) best = { idx, cents: c };
    });
    if (!best || Math.abs(best.cents) > TOLERANCE_CENTS) return null;
    return best;
  }, [pitch.frequency, pitch.isListening]);

  const status = tuning ? statusOf(tuning.cents) : null;
  const activeString = tuning ? STRINGS[tuning.idx] : null;

  const guidance = !pitch.isListening
    ? "Activa el micrófono y toca una cuerda al aire (sin pisar ningún traste)."
    : !tuning
      ? "Toca una cuerda al aire para empezar…"
      : status!.key === "intune"
        ? `✓ ¡Cuerda ${activeString!.label}${activeString!.octave} afinada!`
        : tuning.cents > 0
          ? `🔻 Afloja un poco la clavija de la cuerda ${activeString!.label}${activeString!.octave} (string ${activeString!.num}) — suena muy alta`
          : `🔺 Aprieta un poco la clavija de la cuerda ${activeString!.label}${activeString!.octave} (string ${activeString!.num}) — suena muy baja`;

  const needlePos = tuning ? Math.max(0, Math.min(100, 50 + tuning.cents)) : 50;
  const needleColor = status?.color ?? "var(--text-muted)";

  return (
    <div className="fade-in">
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "6px", display: "flex", alignItems: "center", gap: "10px" }}>
        🎚 Afinador de Guitarra
        <span className="badge badge-accent" style={{ fontSize: "0.65rem" }}>Afinación estándar E A D G B e</span>
      </h2>
      <p className="text-secondary mb-4">
        Activa el micrófono, toca una cuerda al aire y sigue la guía para afinarla. Detectamos automáticamente cuál cuerda estás tocando.
      </p>

      {/* Mic control */}
      <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "16px", flexWrap: "wrap" }}>
        <button
          className={`btn btn-sm ${pitch.isListening ? "btn-secondary" : "btn-primary"}`}
          onClick={() => (pitch.isListening ? pitch.stop() : pitch.start())}
        >
          {pitch.isListening ? "⏹ Detener micrófono" : "🎙 Activar micrófono"}
        </button>
        {tuning && status && (
          <span className={`badge ${status.key === "intune" ? "badge-green" : status.key === "close" ? "badge-accent" : "badge-red"}`}>
            {status.label}
          </span>
        )}
      </div>

      {pitch.error && (
        <div style={{ background: "rgba(255,82,82,0.1)", border: "1px solid var(--red)", borderRadius: "var(--radius-sm)", padding: "10px 14px", marginBottom: "16px", color: "var(--red-light)", fontSize: "0.875rem" }}>
          {pitch.error}
        </div>
      )}

      {/* Main tuner card */}
      <div className="card" style={{ display: "flex", gap: "28px", flexWrap: "wrap", alignItems: "center", justifyContent: "center", padding: "24px" }}>
        <Headstock activeIdx={tuning?.idx ?? null} color={needleColor} />

        <div style={{ flex: 1, minWidth: "240px", maxWidth: "340px", textAlign: "center" }}>
          {/* Detected note big */}
          <div style={{
            fontFamily: "var(--font-display)", fontSize: "3.2rem", fontWeight: 900, lineHeight: 1,
            color: tuning ? needleColor : "var(--text-muted)", transition: "color 0.2s", marginBottom: "4px",
          }}>
            {activeString ? `${activeString.label}${activeString.octave}` : "—"}
          </div>
          <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "18px", fontFamily: "monospace" }}>
            {pitch.frequency > 0 ? `${pitch.frequency} Hz` : "—"}
          </div>

          {/* Needle rail */}
          <div style={{ marginBottom: "14px" }}>
            <div style={{ position: "relative", height: "6px", background: "var(--border)", borderRadius: "99px", marginBottom: "4px" }}>
              <div style={{ position: "absolute", left: "50%", top: "-2px", width: "2px", height: "10px", background: "var(--border-light)", borderRadius: "1px" }} />
              <div style={{
                position: "absolute", top: "-4px", left: `${needlePos}%`,
                width: "14px", height: "14px", background: needleColor,
                borderRadius: "50%", transform: "translateX(-50%)",
                transition: "left 0.1s, background 0.2s",
                boxShadow: `0 0 8px ${needleColor}80`,
              }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.65rem", color: "var(--text-muted)" }}>
              <span>Baja</span>
              <span style={{ color: needleColor, fontWeight: 600 }}>{tuning ? `${tuning.cents > 0 ? "+" : ""}${Math.round(tuning.cents)}¢` : "—"}</span>
              <span>Alta</span>
            </div>
          </div>

          {/* Guidance message */}
          <div style={{
            padding: "10px 14px", borderRadius: "var(--radius-sm)",
            background: tuning ? `${needleColor}15` : "var(--bg-secondary)",
            border: `1px solid ${tuning ? needleColor : "var(--border)"}40`,
            fontSize: "0.82rem", fontWeight: 600, color: tuning ? needleColor : "var(--text-secondary)",
          }}>
            {guidance}
          </div>
        </div>
      </div>

      {/* All 6 strings reference grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "10px", marginTop: "20px" }}>
        {STRINGS.map((s, idx) => {
          const isActive = tuning?.idx === idx;
          const c = isActive ? statusOf(tuning!.cents) : null;
          return (
            <div key={idx} className="card" style={{
              padding: "12px 14px", textAlign: "center",
              border: isActive ? `2px solid ${c!.color}` : "1px solid var(--border)",
              background: isActive ? `${c!.color}12` : "var(--bg-card)",
            }}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 800, color: isActive ? c!.color : "var(--text-primary)" }}>
                {s.label}{s.octave}
              </div>
              <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", marginTop: "2px" }}>
                Cuerda {s.num} · {s.freq.toFixed(2)} Hz
              </div>
            </div>
          );
        })}
      </div>

      {/* Tips */}
      <div style={{ marginTop: "16px", padding: "12px 16px", background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: "var(--radius-sm)" }}>
        <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", margin: 0, lineHeight: 1.7 }}>
          💡 <strong style={{ color: "#10b981" }}>Consejo:</strong> Afina siempre de la cuerda más gruesa (6, Mi grave) a la más fina (1, Mi agudo).
          Gira las clavijas despacio y vuelve a tocar la cuerda después de cada ajuste — si la giras de golpe puedes pasarte de afinación o romperla.
        </p>
      </div>
    </div>
  );
}
