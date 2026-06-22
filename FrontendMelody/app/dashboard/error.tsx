"use client";

import React from "react";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

export default function DashboardError({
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
        border: "1px solid rgba(239, 68, 68, 0.3)",
        background: "rgba(239, 68, 68, 0.05)",
        boxShadow: "0 8px 32px rgba(239, 68, 68, 0.1)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "16px"
      }}>
        <div style={{
          width: "64px",
          height: "64px",
          borderRadius: "50%",
          background: "rgba(239, 68, 68, 0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--red, #ef4444)"
        }}>
          <FiAlertTriangle size={32} />
        </div>
        
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", margin: 0, color: "var(--red, #ef4444)" }}>
          Ocurrió un problema en el Dashboard
        </h2>
        
        <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.5, margin: 0 }}>
          {error.message || "No pudimos cargar correctamente esta sección. Esto puede deberse a un problema de conexión o a un fallo temporal."}
        </p>

        <button 
          className="btn" 
          onClick={reset}
          style={{
            marginTop: "12px",
            background: "linear-gradient(135deg, var(--red, #ef4444), #dc2626)",
            color: "white",
            border: "none",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 24px"
          }}
        >
          <FiRefreshCw />
          Intentar de nuevo
        </button>
      </div>
    </div>
  );
}
