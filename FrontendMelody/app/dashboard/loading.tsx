import React from "react";
import { FiMusic } from "react-icons/fi";

export default function DashboardLoading() {
  return (
    <div style={{
      width: "100%",
      minHeight: "80vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "24px",
    }}>
      <div style={{
        width: 64, height: 64,
        borderRadius: "50%",
        border: "3px solid rgba(124,58,237,0.1)",
        borderTopColor: "var(--accent, #7c3aed)",
        animation: "spin 1s cubic-bezier(0.55, 0.085, 0.68, 0.53) infinite",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 0 20px rgba(124,58,237,0.3)"
      }}>
        <FiMusic size={24} color="var(--accent, #7c3aed)" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
        <h3 style={{ margin: 0, fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>
          Cargando tu panel musical...
        </h3>
        <span style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
          Preparando instrumentos y lecciones
        </span>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
