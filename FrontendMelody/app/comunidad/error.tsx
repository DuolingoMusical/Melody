"use client";

import React from "react";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

export default function ComunidadError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div style={{
      width: "100%",
      minHeight: "60vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 20px",
      textAlign: "center",
    }}>
      <div className="card fade-in-up" style={{
        maxWidth: "480px",
        background: "rgba(241,94,108,0.08)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "16px",
        padding: "32px",
        borderRadius: "16px"
      }}>
        <div style={{
          width: "64px",
          height: "64px",
          borderRadius: "50%",
          background: "var(--red-glow)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--red)"
        }}>
          <FiAlertTriangle size={32} />
        </div>

        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", margin: 0, color: "var(--red)" }}>
          Ocurrió un problema en la Comunidad
        </h2>

        <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.5, margin: 0 }}>
          {error.message || "No pudimos cargar la comunidad. Esto puede deberse a un problema de conexión o a un fallo temporal."}
        </p>

        <button
          className="btn"
          onClick={reset}
          style={{
            marginTop: "12px",
            background: "var(--red)",
            color: "#000000",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 24px",
            borderRadius: "8px",
            fontWeight: "bold",
            border: "none",
            cursor: "pointer"
          }}
        >
          <FiRefreshCw />
          Intentar de nuevo
        </button>
      </div>
    </div>
  );
}
