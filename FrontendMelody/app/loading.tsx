import { LuMusic } from "react-icons/lu";

export default function Loading() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "16px",
      background: "#121212",
    }}>
      <div style={{
        width: 56, height: 56,
        borderRadius: "50%",
        border: "3px solid rgba(255,255,255,0.1)",
        borderTopColor: "#10B981",
        animation: "spin 0.8s linear infinite",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>
        <LuMusic size={24} color="#10B981" />
      </div>
      <span style={{ color: "#A0A0B0", fontSize: "0.85rem" }}>
        Cargando MelodyPath...
      </span>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
