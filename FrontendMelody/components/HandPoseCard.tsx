"use client";
/**
 * HandPoseCard — Visión artificial de postura de manos con MediaPipe.
 *
 * Extraído de dashboard/page.tsx para ser importado directamente
 * por FreePracticeSection (ya no se pasa como prop).
 */
import React from "react";
import { useHandPose, type FingerFeedback } from "../hooks/useHandPose";
import Icon from "./Icon";

const FINGER_STATUS_COLOR: Record<string, string> = {
  good: "#10B981",
  warn: "#FFB020",
  bad: "#FF5252",
};
const OVERALL_COLOR: Record<string, string> = {
  good: "#10B981",
  warning: "#FFB020",
  bad: "#FF5252",
  none: "var(--text-muted)",
};

interface HandPoseCardProps {
  instrumentName: string;
  pitch: {
    note: string;
    isListening: boolean;
    cents: number;
    frequency: number;
  };
}

export function HandPoseCard({ instrumentName, pitch }: HandPoseCardProps) {
  const hand = useHandPose(instrumentName);
  const { posture } = hand;
  const postureColor = OVERALL_COLOR[posture.overall] || "var(--text-muted)";

  return (
    <div
      className="card fade-in-up delay-4"
      style={{
        border: "1px solid rgba(168,85,247,0.3)",
        background: "rgba(88,28,135,0.15)",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "12px",
          flexWrap: "wrap",
          gap: "8px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Icon name="hand" size={24} />
          <div>
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1rem",
                margin: 0,
                color: "var(--accent-light)",
              }}
            >
              Visión Artificial — Postura de manos
            </h3>
            <span
              className="badge badge-muted"
              style={{ fontSize: "0.65rem", marginTop: "4px" }}
            >
              {instrumentName ? `Modo: ${instrumentName}` : "v2.0 Beta"}
            </span>
          </div>
        </div>
        <button
          className={`btn btn-sm ${hand.isActive ? "btn-primary" : "btn-secondary"}`}
          onClick={() => (hand.isActive ? hand.stop() : hand.start())}
          disabled={hand.isLoading}
        >
          {hand.isLoading
            ? "Cargando modelo…"
            : hand.isActive
            ? "Detener cámara"
            : "Activar cámara"}
        </button>
      </div>

      {hand.error && (
        <p style={{ fontSize: "0.8rem", color: "var(--red)", marginBottom: "12px" }}>
          {hand.error}
        </p>
      )}

      {!hand.isActive && !hand.error && (
        <p style={{ fontSize: "0.82rem", lineHeight: 1.6, color: "var(--text-secondary)" }}>
          Activa tu cámara para analizar en tiempo real la posición de tus manos
          usando <strong>MediaPipe Hands</strong> (21 puntos de referencia por
          mano). Todo se procesa localmente en tu navegador — nada se envía a un
          servidor.
          {instrumentName && (
            <>
              <br />
              Las reglas de postura están adaptadas a{" "}
              <strong>{instrumentName}</strong>.
            </>
          )}
        </p>
      )}

      {/* Camera feed */}
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "4/3",
          borderRadius: "var(--radius-sm)",
          overflow: "hidden",
          background: "#121212",
          display: hand.isActive ? "block" : "none",
        }}
      >
        <video
          ref={hand.videoRef}
          muted
          playsInline
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: "scaleX(-1)",
          }}
        />
        <canvas
          ref={hand.canvasRef}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            transform: "scaleX(-1)",
          }}
        />

        {/* Audio overlay */}
        {pitch.isListening && pitch.note && (
          <div
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              background: "rgba(0,0,0,0.7)",
              borderRadius: "8px",
              padding: "6px 12px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              zIndex: 5,
            }}
          >
            <span
              style={{
                fontSize: "1.3rem",
                fontWeight: 900,
                color: Math.abs(pitch.cents) < 10 ? "var(--accent)" : "var(--gold)",
                fontFamily: "var(--font-display)",
              }}
            >
              {pitch.note}
            </span>
            <span
              style={{ fontSize: "0.7rem", color: "#a0a0b0", fontFamily: "monospace" }}
            >
              {pitch.frequency} Hz
            </span>
            <span
              style={{
                fontSize: "0.7rem",
                color: Math.abs(pitch.cents) < 10 ? "var(--accent)" : "var(--gold)",
              }}
            >
              {Math.abs(pitch.cents) < 10
                ? "✓"
                : `${pitch.cents > 0 ? "+" : ""}${pitch.cents}¢`}
            </span>
          </div>
        )}

        {/* Overall posture badge on video */}
        {hand.handsDetected > 0 && (
          <div
            style={{
              position: "absolute",
              bottom: 8,
              left: 8,
              background: "rgba(0,0,0,0.7)",
              borderRadius: "8px",
              padding: "6px 12px",
              zIndex: 5,
            }}
          >
            <span
              style={{ fontSize: "0.75rem", fontWeight: 700, color: postureColor }}
            >
              {posture.overall === "good"
                ? "✓ Postura correcta"
                : posture.overall === "warning"
                ? "⚠ Ajusta postura"
                : "✗ Postura incorrecta"}
            </span>
          </div>
        )}
      </div>

      {/* Overall posture message */}
      {hand.isActive && (
        <div
          style={{
            marginTop: "12px",
            padding: "10px 12px",
            borderRadius: "var(--radius-xs)",
            background: "rgba(124,58,237,0.08)",
            border: `1px solid ${postureColor}40`,
          }}
        >
          <p style={{ fontSize: "0.8rem", margin: 0, color: postureColor, fontWeight: 600 }}>
            {hand.handsDetected === 0
              ? "Coloca tu mano frente a la cámara…"
              : posture.message}
          </p>
          {!posture.wristOk && hand.handsDetected > 0 && (
            <p style={{ fontSize: "0.75rem", margin: "6px 0 0", color: "var(--gold)" }}>
              ⚠ Muñeca: mantén la muñeca alineada con el antebrazo para prevenir
              lesiones.
            </p>
          )}
        </div>
      )}

      {/* Per-finger feedback grid */}
      {hand.isActive && posture.fingers.length > 0 && (
        <div
          style={{
            marginTop: "10px",
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: "6px",
          }}
        >
          {posture.fingers.map((f: FingerFeedback, i: number) => (
            <div
              key={i}
              style={{
                padding: "8px 4px",
                textAlign: "center",
                borderRadius: "var(--radius-xs)",
                background: `${FINGER_STATUS_COLOR[f.status]}15`,
                border: `1px solid ${FINGER_STATUS_COLOR[f.status]}40`,
              }}
            >
              <div style={{ fontSize: "1.1rem", marginBottom: "2px" }}>
                {f.status === "good" ? "✓" : f.status === "warn" ? "⚠" : "✗"}
              </div>
              <div
                style={{
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  color: FINGER_STATUS_COLOR[f.status],
                }}
              >
                {f.name}
              </div>
              <div
                style={{
                  fontSize: "0.55rem",
                  color: "var(--text-muted)",
                  marginTop: "2px",
                  lineHeight: 1.2,
                }}
              >
                {f.message}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Combined audio+video info */}
      {hand.isActive && pitch.isListening && (
        <div
          style={{
            marginTop: "10px",
            padding: "10px 12px",
            background: "rgba(124,58,237,0.06)",
            borderRadius: "var(--radius-xs)",
            border: "1px solid rgba(124,58,237,0.15)",
          }}
        >
          <p
            style={{
              fontSize: "0.78rem",
              color: "var(--accent-light)",
              margin: 0,
              fontWeight: 600,
            }}
          >
            <Icon name="mic" size={14} color="var(--accent-light)" />
            {" + "}
            <Icon name="hand" size={14} color="var(--accent-light)" /> Modo
            combinado activo
          </p>
          <p
            style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: "4px 0 0" }}
          >
            Evaluando simultáneamente tu <strong>afinación</strong> (micrófono)
            y tu <strong>postura</strong> (cámara).
            {pitch.note && hand.handsDetected > 0 && (
              <>
                {" "}Nota:{" "}
                <strong
                  style={{
                color: Math.abs(pitch.cents) < 10 ? "var(--accent)" : "var(--gold)",
                  }}
                >
                  {pitch.note}
                </strong>{" "}
                {Math.abs(pitch.cents) < 10 ? "afinado" : "desafinado"} | Postura:{" "}
                <strong style={{ color: postureColor }}>
                  {posture.overall === "good" ? "correcta" : "necesita ajuste"}
                </strong>
                .
              </>
            )}
          </p>
        </div>
      )}

      <div
        style={{
          marginTop: "14px",
          padding: "10px 12px",
          background: "rgba(16,185,129,0.08)",
          borderRadius: "var(--radius-xs)",
          border: "1px solid rgba(16,185,129,0.2)",
        }}
      >
        <p style={{ fontSize: "0.78rem", color: "var(--accent-light)", margin: 0 }}>
          <Icon name="lightbulb" size={14} color="var(--accent-light)" />{" "}
          <strong>¿Por qué es importante?</strong> La posición incorrecta de manos es
          la causa principal de lesiones como el síndrome del túnel carpiano en
          músicos. Esta función ayuda a prevenirlo con feedback visual en tiempo
          real, adaptado a tu instrumento.
        </p>
      </div>
    </div>
  );
}
