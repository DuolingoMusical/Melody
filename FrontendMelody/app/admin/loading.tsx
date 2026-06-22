import React from "react";
import { FiSettings } from "react-icons/fi";

export default function AdminLoading() {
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
        border: "3px solid rgba(255,255,255,0.1)",
        borderTopColor: "var(--accent)",
        animation: "spin 1s cubic-bezier(0.55, 0.085, 0.68, 0.53) infinite",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--accent)"
      }}>
        <FiSettings size={24} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
        <h3 style={{ margin: 0, fontFamily: "var(--font-display)", color: "var(--text-primary)" }}>
          Cargando panel de administración...
        </h3>
        <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
          Sincronizando datos del sistema
        </span>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
