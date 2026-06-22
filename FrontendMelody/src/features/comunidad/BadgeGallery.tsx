"use client";

import type { Badge, UserBadge } from "@/types/gamification";

interface BadgeGalleryProps {
  badges: Badge[];
  userBadges: UserBadge[];
  progressMap: Record<number, number>;
  loading: boolean;
}

export default function BadgeGallery({ badges, userBadges, progressMap, loading }: BadgeGalleryProps) {
  const earnedIds = new Set(userBadges.map((ub) => ub.badge.id));

  if (loading) {
    return (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "1rem" }}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} style={{
            height: 120, borderRadius: 12, background: "var(--bg-secondary)",
            animation: "pulse 1.5s ease-in-out infinite",
          }} />
        ))}
      </div>
    );
  }

  if (badges.length === 0) {
    return <p style={{ color: "var(--text-secondary)", textAlign: "center" }}>No hay insignias disponibles.</p>;
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "1rem" }}>
      {badges.map((badge) => {
        const earned = earnedIds.has(badge.id);
        return (
          <div key={badge.id} style={{
            padding: "1rem",
            borderRadius: 12,
            background: earned ? "rgba(124,58,237,0.12)" : "var(--bg-secondary)",
            border: earned ? "1px solid var(--accent, #7c3aed)" : "1px solid var(--border-color, #333)",
            textAlign: "center",
            opacity: earned ? 1 : 0.5,
            transition: "all 0.2s",
          }}>
            <div style={{ fontSize: "2rem", marginBottom: 6 }}>{badge.icon || "🏅"}</div>
            <div style={{ fontSize: "0.8rem", fontWeight: 600 }}>{badge.name}</div>
            <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", marginTop: 4 }}>
              {earned ? "Desbloqueada" : badge.description}
            </div>
          </div>
        );
      })}
    </div>
  );
}
