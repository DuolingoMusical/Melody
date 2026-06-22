import Link from "next/link";
import { LuMusic, LuHouse } from "react-icons/lu";

export default function NotFound() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "1rem",
      background: "#121212",
      color: "#FFFFFF",
      fontFamily: "system-ui, sans-serif",
      textAlign: "center",
      padding: "24px",
    }}>
      <LuMusic size={56} color="#FFFFFF" />
      <h1 style={{ margin: 0, fontSize: "4rem", fontWeight: 900, fontFamily: "var(--font-display)", color: "#1ED760" }}>
        404
      </h1>
      <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 600 }}>
        Esta nota no existe
      </h2>
      <p style={{ margin: 0, color: "#B3B3B3", maxWidth: 400 }}>
        La pagina que buscas no se encuentra. Quizas fue movida o el enlace es incorrecto.
      </p>
      <Link
        href="/"
        style={{
          marginTop: "0.5rem",
          padding: "14px 32px",
          borderRadius: "9999px",
          border: "none",
          background: "#1ED760",
          color: "#000000",
          cursor: "pointer",
          fontSize: "0.95rem",
          fontWeight: 700,
          textDecoration: "none",
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <LuHouse size={18} /> Volver al inicio
      </Link>
    </div>
  );
}
