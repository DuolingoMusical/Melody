"use client";
import React from "react";
import toast from "react-hot-toast";
import {
  FiAward,
  FiZap,
  FiStar,
  FiBook,
  FiCheckCircle,
} from "react-icons/fi";
import { GiMusicalNotes } from "react-icons/gi";
import { apiFetch } from "../../../lib/api";

interface BadgesSectionProps {
  badges: any[];
}

export const BadgesSection = ({ badges }: BadgesSectionProps) => {
  const [sharing, setSharing] = React.useState<number | null>(null);
  const [sharedIds, setSharedIds] = React.useState<Set<number>>(new Set());

  const handleShare = async (ub: any) => {
    setSharing(ub.id);
    try {
      const res = await apiFetch("/community/achievements/share/", {
        method: "POST",
        body: JSON.stringify({
          badge_id: ub.badge.id,
          message: `¡Obtuve la insignia "${ub.badge.name}" en MelodyPath! ${ub.badge.icon}`,
        }),
      });
      if (res.ok) {
        toast.success(`¡Logro compartido en la comunidad! ${ub.badge.icon}`);
        setSharedIds((prev) => new Set(prev).add(ub.id));
      }
    } catch {
      toast.error("Error al compartir");
    } finally {
      setSharing(null);
    }
  };

  return (
    <div>
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.5rem",
          marginBottom: "8px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <FiAward size={22} />
        Mis Insignias
      </h2>
      <p className="text-secondary mb-6">
        Logros conseguidos en tu aprendizaje.{" "}
        <span style={{ color: "var(--accent-light)", fontSize: "0.82rem" }}>
          Comparte tus logros con la comunidad →
        </span>
      </p>
      {badges.length === 0 ? (
        <div className="card">
          <p className="text-secondary">
            Aún no has ganado insignias. ¡Completa lecciones y retos!
          </p>
        </div>
      ) : (
        <div className="grid-3">
          {badges.map((ub: any) => (
            <div
              key={ub.id}
              className="achievement-card"
              style={{
                flexDirection: "column",
                gap: "10px",
                alignItems: "flex-start",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  width: "100%",
                }}
              >
                <span className="achievement-icon">{ub.badge.icon}</span>
                <div style={{ flex: 1 }}>
                  <div className="achievement-name">{ub.badge.name}</div>
                  <div className="achievement-desc">
                    {ub.badge.description}
                  </div>
                </div>
              </div>
              <button
                className={`btn btn-sm ${
                  sharedIds.has(ub.id) ? "btn-secondary" : "btn-primary"
                }`}
                style={{ width: "100%", fontSize: "0.75rem", gap: "6px" }}
                disabled={sharing === ub.id || sharedIds.has(ub.id)}
                onClick={() => handleShare(ub)}
              >
                {sharedIds.has(ub.id)
                  ? "✓ Compartido"
                  : sharing === ub.id
                  ? "Compartiendo..."
                  : "Compartir 🌐"}
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="mt-6">
        <h3 className="section-title mb-4">
          Todas las insignias disponibles
        </h3>
        <div className="grid-3">
          {[
            {
              icon: <GiMusicalNotes size={20} color="#a78bfa" />,
              name: "Primera Lección",
              desc: "Completa tu primera lección",
            },
            {
              icon: <FiZap size={20} color="#f97316" />,
              name: "Racha 3 días",
              desc: "Practica 3 días seguidos",
            },
            {
              icon: <FiStar size={20} color="#f59e0b" />,
              name: "Puntaje Perfecto",
              desc: "100% en evaluación",
            },
            {
              icon: <FiAward size={20} color="#f59e0b" />,
              name: "Campeón Semanal",
              desc: "Gana reto semanal",
            },
            {
              icon: <FiBook size={20} color="#60a5fa" />,
              name: "Maestro",
              desc: "Nivel 10",
            },
            {
              icon: <FiCheckCircle size={20} color="#10b981" />,
              name: "Centurión",
              desc: "100 ejercicios",
            },
          ].map((b, i) => (
            <div key={i} className="achievement-card locked">
              <span className="achievement-icon">{b.icon}</span>
              <div>
                <div className="achievement-name">{b.name}</div>
                <div className="achievement-desc">{b.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
