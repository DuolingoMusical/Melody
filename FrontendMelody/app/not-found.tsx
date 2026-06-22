import Link from "next/link";
import { MdMusicOff, MdHome } from "react-icons/md";

export default function NotFound() {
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
      textAlign: "center",
      padding: "24px",
    }}>
      <MdMusicOff size={56} color="#7c3aed" />
      <h1 style={{ margin: 0, fontSize: "4rem", fontWeight: 900, fontFamily: "var(--font-display)", color: "#7c3aed" }}>
        404
      </h1>
      <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 600 }}>
        Esta nota no existe
      </h2>
      <p style={{ margin: 0, color: "var(--text-secondary, #999)", maxWidth: 400 }}>
        La pagina que buscas no se encuentra. Quizas fue movida o el enlace es incorrecto.
      </p>
      <Link
        href="/"
        style={{
          marginTop: "0.5rem",
          padding: "0.7rem 1.8rem",
          borderRadius: "10px",
          border: "none",
          background: "linear-gradient(135deg, #7c3aed, #06b6d4)",
          color: "#fff",
          cursor: "pointer",
          fontSize: "0.95rem",
          fontWeight: 600,
          textDecoration: "none",
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <MdHome size={18} /> Volver al inicio
      </Link>
    </div>
  );
}
