"use client";
import React from "react";
import { FiMusic, FiSliders } from "react-icons/fi";
import { GiPianoKeys } from "react-icons/gi";
import { MdLightbulb } from "react-icons/md";
import dynamic from "next/dynamic";
import { ErrorBoundary } from "../../../components/ErrorBoundary";

const HandPoseCard = dynamic(
  () => import("../../../components/HandPoseCard").then((mod) => mod.HandPoseCard),
  {
    ssr: false,
    loading: () => (
      <div className="card" style={{ padding: "20px", display: "flex", justifyContent: "center" }}>
        <div className="skeleton" style={{ width: "100%", height: "80px", borderRadius: "8px" }} />
      </div>
    ),
  }
);

interface PitchState {
  note: string;
  isListening: boolean;
  cents: number;
  frequency: number;
  volume: number;
  octave?: number;
  error: string | null;
  start: () => void;
  stop: () => void;
}

interface FreePracticeSectionProps {
  pitch: PitchState;
  user: any;
  instruments: any[];
  selectedInstrument: number | null;
}

export const FreePracticeSection = ({
  pitch,
  user,
  instruments,
  selectedInstrument,
}: FreePracticeSectionProps) => {
  const ALL_NOTES = [
    "Do",
    "Do#",
    "Re",
    "Re#",
    "Mi",
    "Fa",
    "Fa#",
    "Sol",
    "Sol#",
    "La",
    "La#",
    "Si",
  ];
  const WHITE_KEYS = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"];
  const BLACK_KEYS: Record<number, string> = {
    0: "Do#",
    1: "Re#",
    3: "Fa#",
    4: "Sol#",
    5: "La#",
  };

  const needlePos = Math.max(0, Math.min(100, 50 + (pitch.cents ?? 0)));
  const centsState = Math.abs(pitch.cents) < 10 ? "ok" : Math.abs(pitch.cents) < 25 ? "warn" : "err";
  const centsColor = centsState === "ok" ? "var(--accent)" : centsState === "warn" ? "var(--gold)" : "var(--red)";

  const INSTRUMENT_TIPS: Record<string, string[]> = {
    Piano: [
      "Mantén los dedos curvados sobre las teclas",
      "Practica escalas de Do mayor lentamente",
      "Usa el pedal sustain con suavidad",
    ],
    Guitarra: [
      "Afina antes de cada sesión (EADGBE)",
      "Practica el acorde de La menor primero",
      "Mantén la muñeca relajada al rasguear",
    ],
    Batería: [
      "Empieza con el ritmo básico: bombo-caja-hi-hat",
      "Practica con metrónomo a 60 BPM",
      "Trabaja la independencia de manos y pies",
    ],
    Canto: [
      "Calienta la voz con escalas suaves",
      "Respira desde el diafragma",
      "Grábate para escuchar tu afinación",
    ],
    Violín: [
      "Afina con el La (440 Hz) como referencia",
      "Mantén el arco perpendicular a las cuerdas",
      "Practica pizzicato antes de usar el arco",
    ],
    Trompeta: [
      "Calienta con notas largas en Si bemol",
      "Relaja los labios entre ejercicios",
      "Practica la digitación sin soplar primero",
    ],
  };

  const instrumentName =
    user?.instrument_name ||
    instruments.find((i: any) => i.id === selectedInstrument)?.name ||
    "";
  const tips = INSTRUMENT_TIPS[instrumentName] || [
    "Practica despacio y con constancia",
    "Grábate para escuchar tu progreso",
    "Descansa cada 20-30 minutos",
  ];

  return (
    <div className="fade-in">
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.5rem",
          marginBottom: "6px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <FiMusic size={22} />
        Práctica Libre
      </h2>
      <p className="text-secondary mb-6">
        Toca tu instrumento libremente y ve en tiempo real qué nota estás
        produciendo. Sin evaluaciones, sin presión.
      </p>

      <div
        style={{
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
          alignItems: "flex-start",
        }}
      >
        {/* Tuner card */}
        <div
          className="card fade-in-up delay-1"
          style={{
            flex: "0 0 280px",
            textAlign: "center",
            padding: "28px 24px",
          }}
        >
          <p
            className="text-xs text-muted mb-4"
            style={{ letterSpacing: "1px", textTransform: "uppercase" }}
          >
            {pitch.isListening
              ? "🎙 Escuchando en vivo..."
              : "Micrófono apagado"}
          </p>

          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "5rem",
              fontWeight: 900,
              lineHeight: 1,
              color: pitch.note
                ? "var(--accent-light)"
                : "var(--text-muted)",
              transition: "color 0.2s, transform 0.1s",
              transform: pitch.note ? "scale(1.05)" : "scale(1)",
              marginBottom: "4px",
            }}
          >
            {pitch.note || "—"}
          </div>

          <div
            style={{
              fontSize: "0.85rem",
              color: "var(--text-muted)",
              marginBottom: "20px",
              fontFamily: "monospace",
            }}
          >
            {pitch.note
              ? `Octava ${(pitch as any).octave}  ·  ${pitch.frequency} Hz`
              : "Toca una nota para detectarla"}
          </div>

          {/* Tuner rail */}
          <div style={{ marginBottom: "16px" }}>
            <div
              style={{
                position: "relative",
                height: "8px",
                background: "var(--border)",
                borderRadius: "99px",
                overflow: "hidden",
                marginBottom: "6px",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: 0,
                  width: "2px",
                  height: "100%",
                  background: "var(--text-muted)",
                  transform: "translateX(-50%)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: `${needlePos}%`,
                  width: "14px",
                  height: "14px",
                  borderRadius: "50%",
                  background: centsColor,
                  border: "2px solid var(--bg-card)",
                  transform: "translate(-50%,-50%)",
                  transition: "left 0.05s, background 0.2s",
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.7rem",
                color: "var(--text-muted)",
              }}
            >
              <span>-50¢</span>
              <span style={{ color: centsColor, fontWeight: 700 }}>
                {pitch.note
                  ? `${pitch.cents > 0 ? "+" : ""}${pitch.cents}¢`
                  : "±0¢"}
              </span>
              <span>+50¢</span>
            </div>
            {pitch.note && (
              <p
                className="text-xs mt-1"
                style={{ color: centsColor }}
              >
                {Math.abs(pitch.cents) < 10
                  ? "✓ Afinado"
                  : Math.abs(pitch.cents) < 25
                  ? "Casi afinado"
                  : "Desafinado"}
              </p>
            )}
          </div>

          {/* Volume bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "20px",
            }}
          >
            <span className="text-xs text-muted">Vol</span>
            <div
              style={{
                flex: 1,
                height: "5px",
                background: "var(--border)",
                borderRadius: "99px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${Math.min(100, pitch.volume / 2.55)}%`,
                  height: "100%",
                  background: "var(--accent)",
                  transition: "width 0.05s",
                  borderRadius: "99px",
                }}
              />
            </div>
          </div>

          {pitch.error && (
            <p
              style={{
                fontSize: "0.8rem",
                color: "var(--red)",
                marginBottom: "12px",
              }}
            >
              {pitch.error}
            </p>
          )}
          <button
            className={`btn btn-sm ${
              pitch.isListening ? "btn-primary" : "btn-secondary"
            }`}
            style={{
              width: "100%",
              gap: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            onClick={() =>
              pitch.isListening ? pitch.stop() : pitch.start()
            }
          >
            {pitch.isListening
              ? "⏹ Detener micrófono"
              : "🎙 Activar micrófono"}
          </button>
        </div>

        {/* Right column */}
        <div
          style={{
            flex: 1,
            minWidth: "280px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          {/* Mini piano keyboard */}
          <div className="card fade-in-up delay-2">
            <h3
              className="section-title mb-4"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <GiPianoKeys size={15} />
              Teclado de referencia
            </h3>
            <div
              style={{
                position: "relative",
                height: "90px",
                userSelect: "none",
                overflowX: "auto",
              }}
            >
              {WHITE_KEYS.map((note, i) => {
                const isActive =
                  pitch.isListening &&
                  (pitch.note === note ||
                    pitch.note === note + "#" ||
                    note === pitch.note?.replace("#", ""));
                const isDetected =
                  pitch.isListening && pitch.note === note;
                return (
                  <div
                    key={note}
                    style={{
                      position: "absolute",
                      left: `${i * 46}px`,
                      top: 0,
                      width: "42px",
                      height: "90px",
                      background: isDetected
                        ? "var(--accent-light)"
                        : isActive
                        ? "var(--bg-card-hover)"
                        : "var(--bg-card)",
                      border: "1px solid var(--border)",
                      borderRadius: "0 0 6px 6px",
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "center",
                      paddingBottom: "6px",
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      color: isDetected ? "#fff" : "var(--text-muted)",
                      transition: "all 0.1s",
                      boxShadow: isDetected
                        ? "0 0 16px var(--accent-glow-strong)"
                        : "",
                    }}
                  >
                    {note}
                  </div>
                );
              })}
              {Object.entries(BLACK_KEYS).map(([posStr, note]) => {
                const pos = Number(posStr);
                const isDetected =
                  pitch.isListening && pitch.note === note;
                return (
                  <div
                    key={note}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: `${pos * 46 + 28}px`,
                      width: "28px",
                      height: "56px",
                      background: isDetected ? "var(--cyan)" : "var(--bg-primary)",
                      borderRadius: "0 0 5px 5px",
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "center",
                      paddingBottom: "4px",
                      fontSize: "0.55rem",
                      fontWeight: 700,
                      color: "#fff",
                      zIndex: 2,
                      transition: "all 0.1s",
                      boxShadow: isDetected
                        ? "0 0 14px var(--cyan-glow)"
                        : "",
                    }}
                  >
                    {note}
                  </div>
                );
              })}
            </div>
            <div
              style={{
                marginTop: "12px",
                display: "flex",
                gap: "6px",
                flexWrap: "wrap",
              }}
            >
              {ALL_NOTES.map((note) => (
                <span
                  key={note}
                  className={`badge ${
                    pitch.note === note && pitch.isListening
                      ? "badge-accent"
                      : "badge-muted"
                  }`}
                  style={{ fontSize: "0.7rem", transition: "all 0.15s" }}
                >
                  {note}
                </span>
              ))}
            </div>
          </div>

          {/* Tips by instrument */}
          <div className="card fade-in-up delay-3">
            <h3
              className="section-title mb-3"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <MdLightbulb size={14} style={{marginRight:4}} /> Tips
              {instrumentName ? ` para ${instrumentName}` : " de práctica"}
            </h3>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {tips.map((tip, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "10px",
                    padding: "10px 12px",
                    background: "var(--bg-secondary)",
                    borderRadius: "var(--radius-sm)",
                  }}
                >
                  <span
                    style={{
                      color: "var(--accent-light)",
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    0{i + 1}
                  </span>
                  <span style={{ fontSize: "0.875rem", lineHeight: 1.5 }}>
                    {tip}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick info */}
          <div
            className="card fade-in-up delay-4"
            style={{
              background: "var(--accent-glow)",
              border: "1px solid var(--accent)",
            }}
          >
            <p
              style={{
                fontSize: "0.85rem",
                lineHeight: 1.6,
                color: "var(--text-secondary)",
              }}
            >
              <strong style={{ color: "var(--accent-light)" }}>
                ¿Cómo funciona?
              </strong>
              <br />
              Activa el micrófono y toca tu instrumento. La plataforma
              detecta la frecuencia del sonido en tiempo real usando la Web
              Audio API y te muestra qué nota estás produciendo, el octava y
              qué tan afinado estás (cents).
            </p>
          </div>

          {/* Hand pose detection */}
          <ErrorBoundary fallbackMessage="Fallo al iniciar el analizador de postura (MediaPipe).">
            <HandPoseCard instrumentName={instrumentName} pitch={pitch} />
          </ErrorBoundary>
        </div>
      </div>
    </div>
  );
};
