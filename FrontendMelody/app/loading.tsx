import { MdMusicNote } from "react-icons/md";

export default function Loading() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "16px",
      background: "var(--bg-primary, #0d0d1a)",
    }}>
      <div style={{
        width: 56, height: 56,
        borderRadius: "50%",
        border: "3px solid rgba(124,58,237,0.15)",
        borderTopColor: "#7c3aed",
        animation: "spin 0.8s linear infinite",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>
        <MdMusicNote size={24} color="#7c3aed" />
      </div>
      <span style={{ color: "var(--text-secondary, #999)", fontSize: "0.85rem" }}>
        Cargando MelodyPath...
      </span>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
