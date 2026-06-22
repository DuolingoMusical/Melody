"use client";
import React from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  FiBook,
  FiSliders,
  FiStar,
  FiCheckCircle,
  FiTarget,
  FiBarChart2,
  FiTrendingUp,
} from "react-icons/fi";
import { Icon } from "../../../components/Icon";
import { LessonPath } from "../../../components/LessonPath";
import { useQueryClient } from "@tanstack/react-query";
import { useLessons } from "../../../hooks/useQueries";
import { lessonsAPI } from "../../../lib/api";

interface LessonsSectionProps {
  setActive: (id: string) => void;
  user: any;
  Sk: (props: { w?: string; h?: string; mb?: string; r?: string }) => JSX.Element;
}

export const LessonsSection = ({
  setActive,
  user,
  Sk,
}: LessonsSectionProps) => {
  const queryClient = useQueryClient();
  const { data: lessons = [] } = useLessons({ enabled: true });
  const [activeLesson, setActiveLesson] = React.useState<any | null>(null);
  
  const handleCompleteLesson = async (id: number) => {
    try {
      const res = await lessonsAPI.complete(id);
      const data = res.data;
      toast.success(data.message || `¡Lección completada! +${data.xp_earned} XP`);
      queryClient.invalidateQueries({ queryKey: ["lessons"] });
      queryClient.invalidateQueries({ queryKey: ["progress", "stats"] });
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Error al completar lección");
    }
  };

  const [videoLoaded, setVideoLoaded] = React.useState(false);
  const [lessonsView, setLessonsView] = React.useState<"ruta" | "lista">("ruta");

  const getYTId = (url: string) => {
    if (!url) return null;
    const m = url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([w-]{11})/
    );
    return m ? m[1] : null;
  };
  const getEmbed = (url: string) => {
    const id = getYTId(url);
    return id
      ? `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&color=white`
      : null;
  };
  const getThumbnail = (url: string) => {
    const id = getYTId(url);
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
  };

  if (activeLesson) {
    const embedUrl = getEmbed(activeLesson.video_url);
    const thumbUrl = getThumbnail(activeLesson.video_url);
    const levelColor =
      activeLesson.level === "beginner"
        ? "var(--green)"
        : activeLesson.level === "intermediate"
        ? "var(--accent)"
        : "var(--accent-light)";
    const levelBadge =
      activeLesson.level === "beginner"
        ? "badge-green"
        : activeLesson.level === "intermediate"
        ? "badge-cyan"
        : "badge-accent";

    return (
      <div className="fade-in">
        <button
          className="btn btn-ghost btn-sm mb-4"
          style={{ display: "flex", alignItems: "center", gap: "6px" }}
          onClick={() => {
            setActiveLesson(null);
            setVideoLoaded(false);
          }}
        >
          ← Volver a lecciones
        </button>

        <div style={{ maxWidth: "800px" }}>
          {embedUrl && (
            <div
              style={{
                marginBottom: "20px",
                borderRadius: "var(--radius)",
                overflow: "hidden",
                
                boxShadow: "var(--shadow-glow)",
              }}
            >
              <div
                style={{
                  background: "var(--bg-secondary)",
                  padding: "10px 16px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  
                }}
              >
                <div style={{ display: "flex", gap: "6px" }}>
                  <div
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: "#ef4444",
                    }}
                  />
                  <div
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: "#f59e0b",
                    }}
                  />
                  <div
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: "#10b981",
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--text-muted)",
                    flex: 1,
                    textAlign: "center",
                    fontFamily: "monospace",
                  }}
                >
                  youtube.com · {activeLesson.title}
                </span>
                <span
                  className="badge badge-accent"
                  style={{ fontSize: "0.62rem" }}
                >
                  ▶ YouTube
                </span>
              </div>
              <div
                style={{
                  position: "relative",
                  paddingBottom: "56.25%",
                  height: 0,
                  background: "#000",
                }}
              >
                {!videoLoaded && thumbUrl && (
                  <Image
                    src={thumbUrl}
                    alt={activeLesson.title}
                    fill
                    style={{
                      objectFit: "cover",
                      opacity: 0.6,
                    }}
                  />
                )}
                <iframe
                  src={embedUrl}
                  title={activeLesson.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  onLoad={() => setVideoLoaded(true)}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    border: "none",
                  }}
                />
              </div>
            </div>
          )}

          <div className="card fade-in-up delay-2">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginBottom: "16px",
                flexWrap: "wrap",
              }}
            >
              <span className={`badge ${levelBadge}`}>
                {activeLesson.level}
              </span>
              <span className="badge badge-muted">
                {activeLesson.lesson_type}
              </span>
              {activeLesson.completed && (
                <span className="badge badge-green">✓ Completada</span>
              )}
              <span
                className="text-xs text-muted"
                style={{
                  marginLeft: "auto",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <FiSliders size={12} />
                {activeLesson.duration_minutes} min
                <FiStar size={12} color="var(--gold)" /> +{activeLesson.xp_reward}{" "}
                XP
              </span>
            </div>

            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.4rem",
                marginBottom: "10px",
                color: "var(--text-primary)",
              }}
            >
              {activeLesson.title}
            </h2>
            <p
              className="text-secondary mb-4"
              style={{
                paddingLeft: "0px",
              }}
            >
              {activeLesson.description}
            </p>

            <div
              style={{
                background: "var(--bg-secondary)",
                borderRadius: "var(--radius-sm)",
                padding: "20px",
                marginBottom: "20px",
                fontSize: "0.88rem",
                lineHeight: 1.85,
                color: "var(--text-secondary)",
                whiteSpace: "pre-wrap",
                fontFamily: "var(--font-sans)",
              }}
            >
              {activeLesson.content ||
                "Contenido disponible en el panel de administración."}
            </div>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button
                className="btn btn-primary"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
                onClick={() => handleCompleteLesson(activeLesson.id)}
                disabled={activeLesson.completed}
              >
                <FiCheckCircle size={15} />
                {activeLesson.completed
                  ? "Ya completada"
                  : "Marcar como completada"}
              </button>
              <button
                className="btn btn-secondary"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
                onClick={() => {
                  setActive("exercises");
                  setActiveLesson(null);
                }}
              >
                <FiTarget size={15} />
                Practicar ejercicios →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (lessons.length === 0)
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
          <FiBook size={22} />
          Lecciones
        </h2>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`card fade-in-up delay-${i + 1}`}
              style={{ display: "flex", gap: "16px" }}
            >
              <Sk w="120px" h="72px" r="var(--radius-sm)" />
              <div style={{ flex: 1 }}>
                <Sk w="60%" h="18px" mb="10px" />
                <Sk w="90%" h="13px" mb="8px" />
                <Sk w="40%" h="13px" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );

  const grouped = lessons.reduce((g: any, l: any) => {
    (g[l.level] = g[l.level] || []).push(l);
    return g;
  }, {});
  const completedIds = new Set(
    lessons.filter((l: any) => l.completed).map((l: any) => l.id)
  );
  const isPrereqLocked = (l: any) =>
    l.prerequisite && !completedIds.has(l.prerequisite);
  const isPremiumLocked = (l: any) => !!l.is_premium && !user?.is_premium;
  const isLocked = (l: any) => isPrereqLocked(l) || isPremiumLocked(l);
  const lockMessage = (l: any) =>
    isPrereqLocked(l)
      ? "Completa la lección anterior para desbloquear esta"
      : "Esta lección es exclusiva para usuarios Premium";

  return (
    <div className="fade-in">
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
        <FiBook size={22} />
        Lecciones
      </h2>
      <p className="text-secondary mb-4">
        Tutoriales interactivos con video de YouTube. ·{" "}
        <strong style={{ color: "var(--accent-light)" }}>
          {lessons.length}
        </strong>{" "}
        lecciones disponibles · Completa las lecciones en orden para
        desbloquear las siguientes.
      </p>

      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        <button
          className={`btn btn-sm ${
            lessonsView === "ruta" ? "btn-primary" : "btn-secondary"
          }`}
          onClick={() => setLessonsView("ruta")}
        >
          <Icon name="visibility" size={14}/> Ruta
        </button>
        <button
          className={`btn btn-sm ${
            lessonsView === "lista" ? "btn-primary" : "btn-secondary"
          }`}
          onClick={() => setLessonsView("lista")}
        >
          <Icon name="clipboard" size={14}/> Lista
        </button>
      </div>

      {lessonsView === "ruta" && (
        <div className="card mb-6" style={{ padding: "20px 12px" }}>
          <LessonPath
            lessons={lessons}
            isLocked={isLocked}
            onOpen={(l) => {
              setActiveLesson(l);
              setVideoLoaded(false);
            }}
            onLockedAttempt={(l) => toast.error(lockMessage(l))}
          />
        </div>
      )}

      {lessonsView === "lista" &&
        Object.entries(grouped).map(([level, ls]: any) => (
          <div key={level} className="mb-6">
            <h3
              className="section-title mb-3"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              {level === "beginner" ? (
                <>
                  <FiCheckCircle size={14} color="var(--accent)" />
                  Principiante
                </>
              ) : level === "intermediate" ? (
                <>
                  <FiBarChart2 size={14} color="var(--gold)" />
                  Intermedio
                </>
              ) : (
                <>
                  <FiTrendingUp size={14} color="var(--red)" />
                  Avanzado
                </>
              )}
            </h3>
            <div className="grid-2">
              {ls.map((l: any, idx: number) => {
                const thumb = getThumbnail(l.video_url);
                const locked = isLocked(l);
                const premiumLocked = isPremiumLocked(l);
                return (
                  <div
                    key={l.id}
                    className={`card card-glow fade-in-up delay-${
                      (idx % 6) + 1
                    }`}
                    style={{
                      cursor: locked ? "not-allowed" : "pointer",
                      padding: "0",
                      overflow: "hidden",
                      opacity: locked ? 0.5 : 1,
                      filter: locked ? "grayscale(0.6)" : "none",
                      position: "relative",
                    }}
                    onClick={() => {
                      if (!locked) {
                        setActiveLesson(l);
                        setVideoLoaded(false);
                      } else {
                        toast.error(lockMessage(l));
                      }
                    }}
                  >
                    {locked && (
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          zIndex: 10,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "rgba(0,0,0,0.4)",
                          borderRadius: "var(--radius)",
                        }}
                      >
                        <div style={{ textAlign: "center" }}>
                          <div
                            style={{ fontSize: "2rem", marginBottom: "4px" }}
                          >
                            {premiumLocked ? <Icon name="star" size={32} color="var(--gold)"/> : <Icon name="lock" size={32}/>}
                          </div>
                          <span
                            style={{
                              fontSize: "0.7rem",
                              color: "var(--text-muted)",
                              fontWeight: 600,
                            }}
                          >
                            {premiumLocked
                              ? "Solo Premium"
                              : "Completa la anterior"}
                          </span>
                        </div>
                      </div>
                    )}

                    {l.is_premium && !locked && (
                      <div
                        style={{
                          position: "absolute",
                          top: "8px",
                          left: "8px",
                          zIndex: 5,
                        }}
                      >
                        <span
                          className="badge badge-gold"
                          style={{ fontSize: "0.62rem" }}
                        >
                          <Icon name="star" size={10} color="var(--gold)"/> Premium
                        </span>
                      </div>
                    )}

                    {thumb ? (
                      <div
                        style={{
                          position: "relative",
                          height: "130px",
                          overflow: "hidden",
                          background: "#000",
                        }}
                      >
                        <Image
                          src={thumb}
                          alt={l.title}
                          fill
                          style={{
                            objectFit: "cover",
                            opacity: 0.85,
                            transition: "opacity 0.2s",
                          }}
                          onMouseOver={(e) =>
                            (e.currentTarget.style.opacity = "1")
                          }
                          onMouseOut={(e) =>
                            (e.currentTarget.style.opacity = "0.85")
                          }
                        />
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            background:
                              "linear-gradient(to bottom,transparent 40%,rgba(10,10,15,0.85) 100%)",
                          }}
                        >
                          <div
                            style={{
                              position: "absolute",
                              top: "50%",
                              left: "50%",
                              transform: "translate(-50%,-50%)",
                              width: "44px",
                              height: "44px",
                              background: "rgba(255,0,0,0.9)",
                              borderRadius: "50%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              boxShadow: "0 2px 12px rgba(0,0,0,0.5)",
                            }}
                          >
                            <div
                              style={{
                                width: 0,
                                height: 0,
                                borderTop: "10px solid transparent",
                                borderBottom: "10px solid transparent",
                                borderLeft: "16px solid #fff",
                                marginLeft: "3px",
                              }}
                            />
                          </div>
                        </div>
                        {l.completed && (
                          <div
                            style={{
                              position: "absolute",
                              top: "8px",
                              right: "8px",
                            }}
                          >
                            <span
                              className="badge badge-green"
                              style={{
                                backdropFilter: "blur(4px)",
                                background: "rgba(16,185,129,0.85)",
                              }}
                            >
                              ✓ Completada
                            </span>
                          </div>
                        )}
                        <div
                          style={{
                            position: "absolute",
                            bottom: "6px",
                            right: "8px",
                            fontSize: "0.68rem",
                            background: "rgba(0,0,0,0.75)",
                            color: "#fff",
                            padding: "2px 6px",
                            borderRadius: "4px",
                            fontFamily: "monospace",
                          }}
                        >
                          {l.duration_minutes}:00
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{
                          height: "100px",
                          background: "var(--gradient-card)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <FiBook size={32} color="var(--bg-elevated)" />
                      </div>
                    )}

                    <div style={{ padding: "14px 16px" }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: "6px",
                        }}
                      >
                        <span
                          className="badge badge-muted"
                          style={{ fontSize: "0.65rem" }}
                        >
                          {l.lesson_type}
                        </span>
                        {l.video_url && (
                          <span
                            className="badge badge-accent"
                            style={{ fontSize: "0.62rem" }}
                          >
                            ▶ Video
                          </span>
                        )}
                      </div>
                      <h4
                        style={{
                          fontWeight: 700,
                          marginBottom: "5px",
                          fontSize: "0.92rem",
                        }}
                      >
                        {l.title}
                      </h4>
                      <p
                        className="text-xs text-muted mb-3"
                        style={{ lineHeight: 1.4 }}
                      >
                        {l.description}
                      </p>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <span
                          className="text-xs text-muted"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          <FiSliders size={11} />
                          {l.duration_minutes} min
                        </span>
                        <span
                          className="text-gold text-xs font-bold"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "3px",
                          }}
                        >
                          <FiStar size={11} color="var(--gold)" />+{l.xp_reward} XP
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
    </div>
  );
};
