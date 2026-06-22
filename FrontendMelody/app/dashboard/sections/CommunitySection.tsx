"use client";
import React from "react";
import toast from "react-hot-toast";
import { FiUsers, FiAward, FiTrendingUp } from "react-icons/fi";
import { Icon } from "../../../components/Icon";
import { apiFetch } from "../../../lib/api";

import { useRanking, useRankingHistory } from "../../../hooks/useQueries";

interface CommunitySectionProps {
  Sk: (props: { w?: string; h?: string; mb?: string; r?: string }) => JSX.Element;
}

export const CommunitySection = ({
  Sk,
}: CommunitySectionProps) => {
  const { data: ranking = [] } = useRanking({ enabled: true });
  const { data: myRankingHistory = [] } = useRankingHistory({ enabled: true });
  const [communities, setCommunities] = React.useState<any[]>([]);
  const [achievements, setAchievements] = React.useState<any[]>([]);
  const [joined, setJoined] = React.useState<Set<number>>(new Set());
  const [comTab, setComTab] = React.useState<
    "communities" | "ranking" | "feed"
  >("communities");
  const [comLoading, setComLoading] = React.useState(true);

  React.useEffect(() => {
    setComLoading(true);
    Promise.all([
      apiFetch("/community/").then((r) => r.json()),
      apiFetch("/community/achievements/").then((r) => r.json()),
    ])
      .then(([com, ach]) => {
        setCommunities(Array.isArray(com) ? com : []);
        setAchievements(Array.isArray(ach) ? ach : []);
        setComLoading(false);
      })
      .catch(() => setComLoading(false));
  }, []);

  const handleJoin = async (id: number) => {
    const res = await apiFetch(`/community/${id}/join/`, { method: "POST" });
    const data = await res.json();
    toast.success(data.detail || "Te uniste a la comunidad");
    setJoined((prev) => new Set(prev).add(id));
    if (data.external_url) window.open(data.external_url, "_blank");
  };

  return (
    <div className="fade-in">
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.5rem",
          marginBottom: "6px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <FiUsers size={22} />
        Comunidad
      </h2>
      <p className="text-secondary mb-4">
        Conecta con otros músicos, comparte logros y compite en el ranking.
      </p>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        {(
          [
            ["communities", "Comunidades"],
            ["ranking", "Ranking"],
            ["feed", "Logros compartidos"],
          ] as [string, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            className={`btn btn-sm ${
              comTab === id ? "btn-primary" : "btn-secondary"
            }`}
            onClick={() => setComTab(id as any)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Communities list */}
      {comTab === "communities" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))",
            gap: "14px",
          }}
        >
          {comLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card">
                <Sk h="80px" />
              </div>
            ))
          ) : communities.length === 0 ? (
            <div className="card">
              <p className="text-secondary">
                No hay comunidades disponibles.
              </p>
            </div>
          ) : (
            communities.map((c: any) => (
              <div
                key={c.id}
                className="card fade-in-up"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <span style={{ fontSize: "1.5rem" }}>
                    {c.icon || <Icon name="group" size={24}/>}
                  </span>
                  <div style={{ flex: 1 }}>
                    <h3
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "0.95rem",
                        margin: 0,
                      }}
                    >
                      {c.name}
                    </h3>
                    {c.instrument_name && (
                      <span
                        className="badge badge-muted"
                        style={{ fontSize: "0.6rem", marginTop: "2px" }}
                      >
                        {c.instrument_name}
                      </span>
                    )}
                  </div>
                  <span
                    style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}
                  >
                    {c.member_count} miembros
                  </span>
                </div>
                {c.description && (
                  <p
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--text-secondary)",
                      margin: 0,
                      lineHeight: 1.5,
                    }}
                  >
                    {c.description}
                  </p>
                )}
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    className={`btn btn-sm ${
                      joined.has(c.id) ? "btn-secondary" : "btn-primary"
                    }`}
                    onClick={() => handleJoin(c.id)}
                    disabled={joined.has(c.id)}
                  >
                    {joined.has(c.id) ? "✓ Miembro" : "Unirme"}
                  </button>
                  {c.external_url && (
                    <a
                      href={c.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-secondary"
                      style={{ textDecoration: "none" }}
                    >
                      Grupo externo ↗
                    </a>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Ranking */}
      {comTab === "ranking" && (
        <>
          <div className="card mb-4">
            <h3
              className="section-title mb-3"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <FiAward size={16} />
              Ranking Semanal
            </h3>
            {ranking.length === 0 ? (
              <p className="text-secondary">Cargando ranking...</p>
            ) : (
              ranking.map((r: any) => (
                <div
                  key={r.user_id}
                  className="rank-row"
                  style={{
                    background: r.is_current_user
                      ? "var(--accent-glow)"
                      : "",
                  }}
                >
                  <span className={`rank-num ${r.position <= 3 ? "top" : ""}`}>
                    {r.position <= 3
                      ? [
                          <FiAward
                            key={0}
                            size={18}
                            color={
                              ["var(--gold)", "var(--text-secondary)", "var(--gold-light)"][
                                r.position - 1
                              ] || "var(--gold)"
                            }
                          />,
                        ]
                      : r.position}
                  </span>
                  <span className="rank-name">{r.user_name}</span>
                  <span className="rank-xp text-xs text-muted">
                    {r.xp} XP
                  </span>
                </div>
              ))
            )}
          </div>

          {myRankingHistory.length > 0 && (
            <div className="card">
              <h3
                className="section-title mb-3"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <FiTrendingUp size={16} />
                Tu evolución semanal
              </h3>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
              >
                {myRankingHistory.map((w: any, i: number) => {
                  const prev = myRankingHistory[i - 1];
                  const improved = prev && w.position < prev.position;
                  const worsened = prev && w.position > prev.position;
                  return (
                    <div
                      key={w.week_start}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        fontSize: "0.85rem",
                      }}
                    >
                      <span
                        className="text-xs text-muted"
                        style={{ minWidth: "80px" }}
                      >
                        {new Date(w.week_start).toLocaleDateString("es-BO", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </span>
                      <span style={{ fontWeight: 700, minWidth: "70px" }}>
                        #{w.position}{" "}
                        <span className="text-xs text-muted">
                          de {w.total_participants}
                        </span>
                      </span>
                      <span
                        className="text-xs text-muted"
                        style={{ flex: 1 }}
                      >
                        {w.xp_earned} XP
                      </span>
                      {improved && (
                        <FiTrendingUp size={14} color="var(--green)" />
                      )}
                      {worsened && (
                        <FiTrendingUp
                          size={14}
                          color="var(--red)"
                          style={{ transform: "rotate(180deg)" }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* Shared achievements feed */}
      {comTab === "feed" && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          {achievements.length === 0 ? (
            <div className="card">
              <p className="text-secondary">
                Nadie ha compartido logros todavía. ¡Sé el primero!
              </p>
            </div>
          ) : (
            achievements.map((a: any) => (
              <div
                key={a.id}
                className="card fade-in-up"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <span style={{ fontSize: "1.5rem" }}>
                  {a.badge_icon || <Icon name="trophy" size={24}/>}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                    <span style={{ color: "var(--accent-light)" }}>
                      {a.user_name}
                    </span>
                    {a.badge_name && (
                      <>
                        {" "}
                        obtuvo{" "}
                        <span style={{ color: "var(--accent)" }}>
                          {a.badge_name}
                        </span>
                      </>
                    )}
                  </div>
                  {a.message && (
                    <p
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--text-secondary)",
                        margin: "4px 0 0",
                      }}
                    >
                      {a.message}
                    </p>
                  )}
                  <span
                    style={{
                      fontSize: "0.65rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    {new Date(a.created_at).toLocaleDateString("es-ES", {
                      day: "numeric",
                      month: "short",
                    })}
                    {a.likes > 0 && ` · ❤️ ${a.likes}`}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
