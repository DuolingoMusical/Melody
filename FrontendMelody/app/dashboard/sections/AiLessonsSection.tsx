"use client";
import React, { useState, useRef } from "react";
import { FiSliders, FiStar, FiArrowRight, FiRefreshCw } from "react-icons/fi";
import Icon from "../../../components/Icon";
import { ErrorBoundary } from "../../../components/ErrorBoundary";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { aiAPI } from "../../../lib/api";
import toast from "react-hot-toast";

interface AiLessonsSectionProps {
  setActive: (id: string) => void;
  Sk: (props: { w?: string; h?: string; mb?: string; r?: string }) => JSX.Element;
  TutorChatBox: React.ComponentType;
}

export const AiLessonsSection = ({
  setActive,
  Sk,
  TutorChatBox,
}: AiLessonsSectionProps) => {
  const queryClient = useQueryClient();
  const lastShownLessonIdsRef = useRef<number[]>([]);
  const [feedbackLessonIds, setFeedbackLessonIds] = useState<Set<number>>(new Set());
  const [activeLesson, setActiveLesson] = useState<any | null>(null);

  const { data: aiLessons, isLoading: aiLessonsLoading, isError: aiLessonsError, refetch: fetchAiLessons } = useQuery({
    queryKey: ["aiLessons"],
    queryFn: async () => {
      const recent = lastShownLessonIdsRef.current.join(",");
      const res = await aiAPI.getPersonalizedLessons(recent);
      const d = res.data;
      lastShownLessonIdsRef.current = (d?.lecciones || []).map((l: any) => l.id);
      return d;
    },
    staleTime: 5 * 60 * 1000,
  });

  const sendLessonFeedback = async (lessonId: number, feedbackType: "not_interested" | "already_know") => {
    setFeedbackLessonIds(prev => new Set(prev).add(lessonId));
    queryClient.setQueryData(["aiLessons"], (prev: any) => prev ? { ...prev, lecciones: prev.lecciones.filter((l: any) => l.id !== lessonId) } : prev);
    try {
      await aiAPI.sendLessonFeedback(lessonId, feedbackType);
      toast.success(feedbackType === "already_know" ? "Anotado — no te la volveremos a sugerir 👍" : "Listo, buscaremos otras opciones para ti");
    } catch {
      toast.error("No se pudo guardar tu feedback");
    }
  };

  const levelBadgeClass = (level: string) =>
    level === "beginner"
      ? "badge-green"
      : level === "intermediate"
      ? "badge-cyan"
      : "badge-accent";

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
        <FiSliders size={22} />
        Lecciones Personalizadas con IA
        <span
          className="badge badge-accent"
          style={{ fontSize: "0.65rem", marginLeft: "4px" }}
        >
          Claude AI
        </span>
      </h2>
      <p className="text-secondary mb-6">
        Claude analiza tu perfil musical y selecciona las lecciones más
        adecuadas para ti en este momento.
      </p>

      {aiLessonsLoading && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
          }}
        >
          {[0, 1, 2].map((i) => (
            <div key={i} className={`card fade-in-up delay-${i + 1}`}>
              <Sk w="30%" h="14px" mb="10px" />
              <Sk w="60%" h="20px" mb="10px" />
              <Sk w="90%" h="13px" mb="6px" />
              <Sk w="75%" h="13px" />
            </div>
          ))}
          <p
            className="text-secondary text-sm"
            style={{ textAlign: "center", marginTop: "8px" }}
          >
            Claude está analizando tu perfil musical...
          </p>
        </div>
      )}

      {!aiLessonsLoading && aiLessonsError && (
        <div
          className="card"
          style={{
            textAlign: "center",
            padding: "40px",
            background: "var(--red-glow)",
          }}
        >
          <div style={{ fontSize: "3rem", marginBottom: "16px" }}>⚠️</div>
          <p className="text-secondary mb-4">
            No se pudo conectar con la IA. Verifica que el servidor esté
            activo.
          </p>
          <button className="btn btn-primary" onClick={() => fetchAiLessons()}>
            Reintentar
          </button>
        </div>
      )}

      {!aiLessonsLoading && !aiLessons && !aiLessonsError && (
        <div
          className="card"
          style={{ textAlign: "center", padding: "40px" }}
        >
          <div style={{ marginBottom: "16px" }}><Icon name="music-note" size={42} color="var(--accent)" /></div>
          <p className="text-secondary mb-4">
            Pulsa el botón para que Claude genere tus lecciones
            personalizadas.
          </p>
          <button className="btn btn-primary" onClick={() => fetchAiLessons()}>
            Generar recomendaciones con IA
          </button>
        </div>
      )}

      {!aiLessonsLoading && aiLessons && (
        <>
          {/* General message */}
          <div
            className="card mb-6 fade-in-up delay-1"
            style={{
              background: "var(--accent-glow)",
              padding: "20px 24px",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "12px",
                alignItems: "flex-start",
              }}
            >
              <span style={{ flexShrink: 0 }}><Icon name="ai" size={24} color="var(--accent)" /></span>
              <div>
                <div
                  style={{
                    fontWeight: 600,
                    marginBottom: "4px",
                    color: "var(--accent-light)",
                  }}
                >
                  Mensaje de tu tutor IA
                </div>
                <p
                  style={{
                    fontSize: "0.92rem",
                    lineHeight: 1.6,
                    color: "var(--text-primary)",
                  }}
                >
                  {aiLessons.mensaje_general}
                </p>
              </div>
            </div>
          </div>

          {/* Lesson cards */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "14px",
            }}
          >
            {aiLessons.lecciones.map((l: any, idx: number) => (
              <div
                key={l.id}
                className={`card fade-in-up delay-${idx + 2}`}
                style={{
                  display: "flex",
                  gap: "16px",
                  alignItems: "flex-start",
                }}
              >
                <div
                  style={{
                    flexShrink: 0,
                    width: "44px",
                    height: "44px",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-card-hover)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.1rem",
                    fontWeight: 900,
                    color: "#fff",
                    fontFamily: "var(--font-display)",
                  }}
                >
                  {idx + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      marginBottom: "6px",
                      flexWrap: "wrap",
                      alignItems: "center",
                    }}
                  >
                    <span className={`badge ${levelBadgeClass(l.level)}`}>
                      {l.level}
                    </span>
                    <span className="badge badge-muted">
                      {l.lesson_type}
                    </span>
                    <span
                      className="text-xs text-muted"
                      style={{
                        marginLeft: "auto",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <FiSliders size={11} />
                      {l.duration_minutes} min &nbsp;
                      <FiStar size={11} color="var(--gold)" />+{l.xp_reward} XP
                    </span>
                  </div>
                  <h4
                    style={{
                      fontWeight: 700,
                      marginBottom: "6px",
                      fontSize: "0.95rem",
                    }}
                  >
                    {l.title}
                  </h4>
                  {l.ai_explanation && (
                    <div
                      style={{
                        background: "var(--bg-secondary)",
                        borderRadius: "var(--radius-xs)",
                        padding: "10px 14px",
                        marginBottom: "10px",
                        fontSize: "0.83rem",
                        lineHeight: 1.6,
                        color: "var(--text-secondary)",
                      }}
                    >
                      <span
                        style={{
                          color: "var(--accent-light)",
                          fontWeight: 600,
                          marginRight: "6px",
                        }}
                      >
                        IA:
                      </span>
                      {l.ai_explanation}
                    </div>
                  )}
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      className="btn btn-primary btn-sm"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                      onClick={() => {
                        setActiveLesson({ ...l, completed: false });
                        setActive("lessons");
                      }}
                    >
                      <FiArrowRight size={13} />
                      Abrir lección
                    </button>
                    <button
                      className="btn-ghost btn-sm"
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.75rem",
                      }}
                      onClick={() =>
                        sendLessonFeedback(l.id, "already_know")
                      }
                      disabled={feedbackLessonIds.has(l.id)}
                    >
                      Ya la sé
                    </button>
                    <button
                      className="btn-ghost btn-sm"
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.75rem",
                      }}
                      onClick={() =>
                        sendLessonFeedback(l.id, "not_interested")
                      }
                      disabled={feedbackLessonIds.has(l.id)}
                    >
                      No me interesa
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {aiLessons.lecciones.length === 0 && (
              <div
                className="card"
                style={{ textAlign: "center", padding: "24px" }}
              >
                <p className="text-secondary text-sm">
                  Descartaste todas las sugerencias de esta tanda.{" "}
                  <button
                    className="btn-ghost btn-sm"
                    style={{ color: "var(--accent-light)" }}
                    onClick={() => fetchAiLessons()}
                  >
                    Pide más
                  </button>
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            style={{
              marginTop: "24px",
              display: "flex",
              gap: "10px",
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              className="btn btn-secondary btn-sm"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
              onClick={() => fetchAiLessons()}
            >
              <FiRefreshCw size={13} />
              Regenerar recomendaciones
            </button>
            <span
              className="badge"
              style={{
                background:
                  aiLessons.modo === "claude"
                    ? "var(--accent-glow)"
                    : "var(--bg-secondary)",
                color:
                  aiLessons.modo === "claude"
                    ? "var(--accent-light)"
                    : "var(--text-muted)",
                border: `1px solid ${
                  aiLessons.modo === "claude"
                    ? "var(--accent)"
                    : "var(--bg-elevated)"
                }`,
                fontSize: "0.65rem",
                padding: "3px 8px",
              }}
            >
              {aiLessons.modo === "claude" ? "Claude AI" : "IA Local"}
            </span>
            {aiLessons.tokens_usados > 0 && (
              <span className="text-xs text-muted">
                {aiLessons.tokens_usados} tokens usados
              </span>
            )}
            {aiLessons.generado_en && (
              <span
                className="text-xs text-muted"
                style={{ marginLeft: "auto" }}
              >
                Generado:{" "}
                {new Date(aiLessons.generado_en).toLocaleTimeString(
                  "es-BO",
                  { hour: "2-digit", minute: "2-digit" }
                )}
              </span>
            )}
          </div>

          <ErrorBoundary fallbackMessage="El tutor IA de chat no pudo cargarse.">
            <TutorChatBox />
          </ErrorBoundary>
        </>
      )}
    </div>
  );
};
