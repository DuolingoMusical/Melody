import React from "react";
import { MdSportsEsports } from "react-icons/md";

const Sk = ({ h = "16px", w = "100%", mb = "0" }) => (
  <div style={{ width: w, height: h, borderRadius: "6px", marginBottom: mb, background: "var(--bg-secondary)", animation: "pulse 1.5s ease-in-out infinite" }} />
);

export default function ChallengesManagement({
  challenges,
  loading,
  loadSection,
  DJANGO_ADMIN
}: {
  challenges: any[];
  loading: boolean;
  loadSection: (sec: string) => void;
  DJANGO_ADMIN: string;
}) {
  return (
    <div className="fade-in">
      <div className="section-header mb-4">
        <div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem" }}><MdSportsEsports style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Retos y Recompensas</h2>
          <p className="text-secondary text-sm">HU-024 — {challenges.length} retos activos</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn btn-secondary btn-sm" onClick={() => loadSection("challenges")}>↻ Actualizar</button>
          <a href={`${DJANGO_ADMIN}/gamification/challenge/add/`} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">+ Nuevo reto ↗</a>
        </div>
      </div>
      <div className="card">
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {[0, 1, 2].map(i => <Sk key={i} h="48px" />)}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Reto</th><th>Descripción</th><th>Frecuencia</th><th>XP</th><th>Meta</th><th>Estado</th></tr></thead>
              <tbody>
                {challenges.map((c: any) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>{c.title}</td>
                    <td style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{c.description}</td>
                    <td><span className={`badge ${c.frequency === "daily" ? "badge-cyan" : "badge-accent"}`}>{c.frequency_display || c.frequency}</span></td>
                    <td className="text-gold">+{c.xp_reward} XP</td>
                    <td style={{ fontSize: "0.82rem" }}>{c.target_count}</td>
                    <td><span className={`badge ${c.is_active ? "badge-green" : "badge-muted"}`}>{c.is_active ? "Activo" : "Inactivo"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
