"use client";

import type { Challenge } from "@/types/gamification";

interface ChallengesPanelProps {
  challenges: Challenge[];
  userProgress: any[];
  loading: boolean;
}

export default function ChallengesPanel({ challenges, loading }: ChallengesPanelProps) {
  if (loading) {
    return (
      <div style={{ display: "grid", gap: "0.8rem" }}>
        {[1, 2, 3].map((i) => (
          <div key={i} style={{
            height: 70, borderRadius: 10, background: "var(--bg-secondary)",
            animation: "pulse 1.5s ease-in-out infinite",
          }} />
        ))}
      </div>
    );
  }

  if (challenges.length === 0) {
    return <p style={{ color: "var(--text-secondary)", textAlign: "center" }}>No hay retos activos esta semana.</p>;
  }

  return (
    <div style={{ display: "grid", gap: "0.8rem" }}>
      {challenges.map((ch) => (
        <div key={ch.id} style={{
          padding: "1rem 1.2rem",
          borderRadius: 10,
          background: "var(--bg-secondary)",
          border: "1px solid var(--border-color, #333)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>
              ⚡ {ch.title}
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: 2 }}>
              {ch.description} — {ch.xp_reward} XP
            </div>
          </div>
          <span style={{
            padding: "0.25rem 0.6rem", borderRadius: 6, fontSize: "0.75rem",
            background: ch.user_completed ? "rgba(107,203,119,0.15)" : "rgba(124,58,237,0.1)",
            color: ch.user_completed ? "#6bcb77" : "var(--accent, #7c3aed)",
            fontWeight: 600,
          }}>
            {ch.user_completed ? "Completado" : `${ch.user_progress || 0}/${ch.target_count}`}
          </span>
        </div>
      ))}
    </div>
  );
}
