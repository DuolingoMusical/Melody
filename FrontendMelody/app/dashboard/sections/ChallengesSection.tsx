"use client";
import React from "react";
import { FiZap } from "react-icons/fi";
import { useChallenges } from "../../../hooks/useQueries";
import { gamificationAPI } from "../../../lib/api";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

interface ChallengesSectionProps {
  Sk: (props: { w?: string; h?: string; mb?: string; r?: string }) => JSX.Element;
}

export const ChallengesSection = ({
  Sk,
}: ChallengesSectionProps) => {
  const queryClient = useQueryClient();
  const { data: challenges = [] } = useChallenges({ enabled: true });

  const handleCompleteChallenge = async (id: number) => {
    try {
      const res = await gamificationAPI.completeChallenge(id);
      toast.success(res.data.message || "¡Reto avanzado!");
      queryClient.invalidateQueries({ queryKey: ["challenges"] });
      queryClient.invalidateQueries({ queryKey: ["progress", "stats"] });
    } catch {
      toast.error("Error al completar reto");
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
      <FiZap size={22} />
      Retos
    </h2>
    <p className="text-secondary mb-6">
      Completa retos diarios y semanales para ganar XP.
    </p>
    {challenges.length === 0 ? (
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`card fade-in-up delay-${i + 1}`}
            style={{ display: "flex", gap: "14px", alignItems: "center" }}
          >
            <Sk w="40px" h="40px" r="8px" />
            <div style={{ flex: 1 }}>
              <Sk w="60%" h="18px" mb="8px" />
              <Sk w="90%" h="13px" mb="10px" />
              <Sk h="8px" r="99px" />
            </div>
            <Sk w="60px" h="32px" r="8px" />
          </div>
        ))}
      </div>
    ) : (
      challenges.map((c: any) => (
        <div key={c.id} className="challenge-card mb-3">
          <span
            className="challenge-icon"
            style={{ display: "flex", alignItems: "center" }}
          >
            <FiZap size={18} color="var(--gold)" />
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>{c.title}</div>
            <div className="text-xs text-muted mb-2">{c.description}</div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(
                    100,
                    ((c.user_progress || 0) / c.target_count) * 100
                  )}%`,
                }}
              />
            </div>
            <div className="text-xs text-muted mt-1">
              {c.user_progress || 0}/{c.target_count} · {c.frequency_display}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "6px",
            }}
          >
            <span className="challenge-xp">+{c.xp_reward} XP</span>
            {c.user_completed ? (
              <span className="badge badge-green">✓ Completado</span>
            ) : (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => handleCompleteChallenge(c.id)}
              >
                +1
              </button>
            )}
          </div>
        </div>
      ))
    )}
  </div>
  );
};
