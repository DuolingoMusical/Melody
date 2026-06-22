import React from "react";
import { LuMusic } from "react-icons/lu";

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
        border: "3px solid rgba(255,255,255,0.1)",
        borderTopColor: "#10B981",
        animation: "spin 1s cubic-bezier(0.55, 0.085, 0.68, 0.53) infinite",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>
        <LuMusic size={24} color="#10B981" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
        <h3 style={{ margin: 0, fontFamily: "var(--font-display)", color: "#F8F9FA" }}>
          Cargando tu panel musical...
        </h3>
        <span style={{ color: "#A0A0B0", fontSize: "0.9rem" }}>
          Preparando instrumentos y lecciones
        </span>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
