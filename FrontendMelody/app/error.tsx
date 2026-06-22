"use client";

import { MdMusicNote } from "react-icons/md";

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
      background: "var(--bg-primary, #0d0d1a)",
      color: "var(--text-primary, #e0e0e0)",
      fontFamily: "system-ui, sans-serif",
    }}>
      <MdMusicNote size={48} color="var(--accent, #7c3aed)" />
      <h2 style={{ margin: 0, fontSize: "1.4rem" }}>Algo salió mal</h2>
      <p style={{ margin: 0, color: "var(--text-secondary, #999)", maxWidth: 400, textAlign: "center" }}>
        Ocurrió un error inesperado. Intenta recargar la página.
      </p>
      <button
        onClick={reset}
        style={{
          marginTop: "0.5rem",
          padding: "0.6rem 1.5rem",
          borderRadius: "8px",
          border: "none",
          background: "var(--accent, #7c3aed)",
          color: "#fff",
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
