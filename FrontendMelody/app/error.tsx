"use client";

import { LuMusic } from "react-icons/lu";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "1rem",
      background: "#121212",
      color: "#F8F9FA",
      fontFamily: "system-ui, sans-serif",
    }}>
      <LuMusic size={48} color="#F8F9FA" />
      <h2 style={{ margin: 0, fontSize: "1.4rem" }}>Algo salió mal</h2>
      <p style={{ margin: 0, color: "#A0A0B0", maxWidth: 400, textAlign: "center" }}>
        Ocurrió un error inesperado. Intenta recargar la página.
      </p>
      <button
        onClick={reset}
        style={{
          marginTop: "0.5rem",
          padding: "0.6rem 1.5rem",
          borderRadius: "8px",
          border: "none",
          background: "#10B981",
          color: "#ffffff",
          cursor: "pointer",
          fontSize: "0.95rem",
          fontWeight: 600,
        }}
      >
        Reintentar
      </button>
    </div>
  );
}
