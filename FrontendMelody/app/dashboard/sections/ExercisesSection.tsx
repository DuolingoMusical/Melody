"use client";
import React, { useState, useEffect, useCallback } from "react";
import { FiTarget, FiAward, FiHeart, FiX } from "react-icons/fi";
import { useExercises } from "../../../hooks/useQueries";
import { exercisesAPI } from "../../../lib/api";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { playCorrect, playWrong, playPop } from "../../../utils/synthAudio";
import type { Exercise, ExerciseFeedback } from "../types";

const MAX_HEARTS = 5;

// ── Confetti ──────────────────────────────────────────────────────────────────
function Confetti() {
  const pieces = Array.from({ length: 48 });
  const colors = ["#7c3aed", "#10b981", "#f59e0b", "#ef4444", "#3b82f6", "#ec4899"];
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 9999,
        overflow: "hidden",
      }}
    >
      {pieces.map((_, i) => {
        const color = colors[i % colors.length];
        const left = `${Math.random() * 100}%`;
        const delay = `${Math.random() * 1.2}s`;
        const dur = `${1.8 + Math.random() * 1.2}s`;
        const size = `${6 + Math.random() * 8}px`;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: "-20px",
              left,
              width: size,
              height: size,
              borderRadius: Math.random() > 0.5 ? "50%" : "2px",
              background: color,
              animation: `confetti-fall ${dur} ${delay} ease-in forwards`,
              opacity: 0.9,
              transform: `rotate(${Math.random() * 360}deg)`,
            }}
          />
        );
      })}
    </div>
  );
}

// ── Hearts indicator ──────────────────────────────────────────────────────────
function Hearts({ hearts, max }: { hearts: number; max: number }) {
  return (
    <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
      {Array.from({ length: max }).map((_, i) => (
        <FiHeart
          key={i}
          size={18}
          color={i < hearts ? "#ef4444" : "var(--bg-elevated)"}
          fill={i < hearts ? "#ef4444" : "none"}
          style={{ transition: "all 0.3s", transform: i >= hearts ? "scale(0.8)" : "scale(1)" }}
        />
      ))}
    </div>
  );
}

// ── Question bubble ────────────────────────────────────────────────────────────
function QuestionBubble({ question }: { question: string }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "14px", marginBottom: "24px" }}>
      {/* Mascot icon */}
      <div
        style={{
          flexShrink: 0,
          width: "52px",
          height: "52px",
          borderRadius: "50%",
          background: "linear-gradient(135deg, var(--accent), #4f46e5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.6rem",
          boxShadow: "0 4px 16px rgba(124,58,237,0.4)",
          animation: "duo-bounce 2.4s ease-in-out infinite",
        }}
      >
        🎵
      </div>

      {/* Speech bubble */}
      <div style={{ position: "relative", flex: 1 }}>
        <div
          style={{
            position: "absolute",
            left: "-10px",
            top: "14px",
            width: 0,
            height: 0,
            borderTop: "8px solid transparent",
            borderBottom: "8px solid transparent",
            borderRight: "10px solid var(--bg-elevated)",
          }}
        />
        <div
          style={{
            background: "var(--bg-secondary)",
            border: "2px solid var(--bg-elevated)",
            borderRadius: "16px",
            padding: "16px 20px",
            fontSize: "1rem",
            fontWeight: 600,
            color: "var(--text-primary)",
            lineHeight: 1.5,
          }}
        >
          {question}
        </div>
      </div>
    </div>
  );
}

// ── 3D Answer Card ─────────────────────────────────────────────────────────────
interface AnswerCardProps {
  label: string;
  index: number;
  selected: boolean;
  correct: boolean | null;
  wrong: boolean | null;
  disabled: boolean;
  onClick: () => void;
}

function AnswerCard({ label, index, selected, correct, wrong, disabled, onClick }: AnswerCardProps) {
  const letters = ["A", "B", "C", "D"];

  let borderColor = "var(--bg-elevated)";
  let bgColor = "var(--bg-secondary)";
  let textColor = "var(--text-primary)";
  let badgeBg = "var(--bg-elevated)";
  let bottomShadow = "var(--bg-elevated)";
  let animation = "none";

  if (correct) {
    borderColor = "#10b981";
    bgColor = "rgba(16,185,129,0.12)";
    textColor = "#10b981";
    badgeBg = "#10b981";
    bottomShadow = "#059669";
    animation = "card-pop 0.3s ease";
  } else if (wrong) {
    borderColor = "#ef4444";
    bgColor = "rgba(239,68,68,0.1)";
    textColor = "#ef4444";
    badgeBg = "#ef4444";
    bottomShadow = "#b91c1c";
    animation = "card-shake 0.4s ease";
  } else if (selected) {
    borderColor = "var(--accent)";
    bgColor = "var(--accent-glow)";
    textColor = "var(--accent-light)";
    badgeBg = "var(--accent)";
    bottomShadow = "#059669";
  }

  return (
    <button
      disabled={disabled}
      onClick={onClick}
      style={{
        width: "100%",
        padding: "14px 18px",
        borderRadius: "12px",
        border: `2px solid ${borderColor}`,
        borderBottom: `4px solid ${bottomShadow}`,
        background: bgColor,
        color: textColor,
        cursor: disabled ? "default" : "pointer",
        textAlign: "left",
        fontFamily: "var(--font-sans)",
        fontSize: "0.95rem",
        fontWeight: 600,
        transition: "all 0.15s",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        animation,
        userSelect: "none",
        WebkitUserSelect: "none",
      }}
      onMouseEnter={e => {
        if (!disabled && !selected && !correct && !wrong) {
          e.currentTarget.style.transform = "translateY(-1px)";
          e.currentTarget.style.borderBottomColor = "var(--accent)";
          e.currentTarget.style.borderColor = "var(--accent)";
        }
      }}
      onMouseLeave={e => {
        if (!disabled && !selected && !correct && !wrong) {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.borderBottomColor = bottomShadow;
          e.currentTarget.style.borderColor = borderColor;
        }
      }}
      onMouseDown={e => {
        if (!disabled) e.currentTarget.style.transform = "translateY(2px)";
      }}
      onMouseUp={e => {
        if (!disabled) e.currentTarget.style.transform = "translateY(-1px)";
      }}
    >
      <div
        style={{
          width: "30px",
          height: "30px",
          borderRadius: "8px",
          background: badgeBg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
          fontWeight: 800,
          fontSize: "0.8rem",
          flexShrink: 0,
          transition: "background 0.15s",
        }}
      >
        {letters[index] ?? index + 1}
      </div>
      {label}
    </button>
  );
}

// ── Sticky footer with check button ───────────────────────────────────────────
interface FooterFeedback {
  is_correct: boolean;
  correct_answer: string;
  explanation: string;
}

interface StickyFooterProps {
  feedback: FooterFeedback | null;
  hasAnswer: boolean;
  isLast: boolean;
  onCheck: () => void;
  onNext: () => void;
}

function StickyFooter({ feedback, hasAnswer, isLast, onCheck, onNext }: StickyFooterProps) {
  const revealed = feedback !== null;

  const footerBg = revealed
    ? feedback!.is_correct
      ? "rgba(16,185,129,0.12)"
      : "rgba(239,68,68,0.10)"
    : "var(--bg-card)";

  const footerBorder = revealed
    ? feedback!.is_correct
      ? "#10b981"
      : "#ef4444"
    : "var(--bg-elevated)";

  const btnStyle: React.CSSProperties = {
    padding: "14px 40px",
    borderRadius: "9999px",
    fontWeight: 800,
    fontSize: "1rem",
    border: "none",
    cursor: revealed || hasAnswer ? "pointer" : "not-allowed",
    transition: "all 0.18s",
    letterSpacing: "0.02em",
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        background: footerBg,
        borderTop: `2px solid ${footerBorder}`,
        padding: "16px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "16px",
        zIndex: 100,
        backdropFilter: "blur(16px)",
        transition: "background 0.3s, border-color 0.3s",
      }}
    >
      <div style={{ flex: 1 }}>
        {revealed ? (
          <div>
            <p
              style={{
                fontWeight: 700,
                fontSize: "1rem",
                color: feedback!.is_correct ? "#10b981" : "#ef4444",
                marginBottom: "2px",
              }}
            >
              {feedback!.is_correct ? "✓ ¡Genial! Correcto" : "✗ Incorrecto"}
            </p>
            {!feedback!.is_correct && (
              <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                Respuesta correcta: <strong>{feedback!.correct_answer}</strong>
              </p>
            )}
          </div>
        ) : (
          <p style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>
            {hasAnswer ? "Listo para comprobar" : "Selecciona una respuesta"}
          </p>
        )}
      </div>

      {!revealed ? (
        <button
          disabled={!hasAnswer}
          onClick={onCheck}
          style={{
            ...btnStyle,
            background: hasAnswer ? "#10b981" : "var(--bg-elevated)",
            color: hasAnswer ? "#fff" : "var(--text-muted)",
            boxShadow: hasAnswer ? "0 4px 0 #059669" : "none",
          }}
          onMouseEnter={e => { if (hasAnswer) e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}
          onMouseDown={e => { if (hasAnswer) e.currentTarget.style.transform = "translateY(2px)"; }}
          onMouseUp={e => { if (hasAnswer) e.currentTarget.style.transform = "translateY(-2px)"; }}
        >
          Comprobar
        </button>
      ) : (
        <button
          onClick={onNext}
          style={{
            ...btnStyle,
            background: feedback!.is_correct ? "#10b981" : "#7c3aed",
            color: "#fff",
            boxShadow: feedback!.is_correct ? "0 4px 0 #059669" : "0 4px 0 #5b21b6",
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}
          onMouseDown={e => { e.currentTarget.style.transform = "translateY(2px)"; }}
          onMouseUp={e => { e.currentTarget.style.transform = "translateY(-2px)"; }}
        >
          {isLast ? "Ver resultados →" : "Siguiente →"}
        </button>
      )}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
interface ExercisesSectionProps {
  setActive: (id: string) => void;
}

export const ExercisesSection = ({ setActive }: ExercisesSectionProps) => {
  const queryClient = useQueryClient();
  const { data: exercises = [] } = useExercises({ enabled: true });

  const [exModule, setExModule] = useState<string | null>(null);
  const [exIdx, setExIdx] = useState(0);
  const [exAnswer, setExAnswer] = useState("");
  const [exFeedback, setExFeedback] = useState<ExerciseFeedback | null>(null);
  const [exScore, setExScore] = useState({ correct: 0, total: 0 });
  const [exDone, setExDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [hearts, setHearts] = useState(MAX_HEARTS);

  useEffect(() => {
    if (exDone) {
      setShowConfetti(true);
      const t = setTimeout(() => setShowConfetti(false), 4500);
      return () => clearTimeout(t);
    }
  }, [exDone]);

  const handleCheck = useCallback(async (ex: Exercise) => {
    if (!exAnswer) { toast.error("Selecciona una respuesta"); return; }
    try {
      const res = await exercisesAPI.submit(ex.id, exAnswer);
      const raw = res.data as ExerciseFeedback & { correct?: boolean };
      const data: ExerciseFeedback = { ...raw, is_correct: raw.is_correct ?? raw.correct };
      setExFeedback(data);
      setExScore(s => ({ correct: s.correct + (data.is_correct ? 1 : 0), total: s.total + 1 }));
      if (data.is_correct) {
        playCorrect();
        toast.success(`¡Correcto! +${data.xp_earned ?? 10} XP 🎉`, { icon: "🌟" });
      } else {
        playWrong();
        setHearts(h => Math.max(0, h - 1));
        toast.error("Respuesta incorrecta 😕");
      }
      queryClient.invalidateQueries({ queryKey: ["progress", "stats"] });
    } catch {
      toast.error("Error al enviar ejercicio");
    }
  }, [exAnswer, queryClient]);

  const handleNext = useCallback((total: number) => {
    if (exIdx >= total - 1) { setExDone(true); return; }
    setExIdx(i => i + 1);
    setExAnswer("");
    setExFeedback(null);
    playPop();
  }, [exIdx]);

  const resetModule = useCallback((mod: string | null) => {
    setExModule(mod);
    setExIdx(0);
    setExAnswer("");
    setExFeedback(null);
    setExDone(false);
    setExScore({ correct: 0, total: 0 });
    setHearts(MAX_HEARTS);
  }, []);

  // ── Empty state ──────────────────────────────────────────────────────────────
  if (exercises.length === 0) {
    return (
      <div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "8px", display: "flex", alignItems: "center", gap: "10px" }}>
          <FiTarget size={22} /> Ejercicios
        </h2>
        <div className="card">
          <p className="text-secondary">
            Cargando ejercicios... Ejecuta{" "}
            <code style={{ background: "var(--bg-secondary)", padding: "2px 6px", borderRadius: "4px" }}>
              python seed_lessons.py
            </code>{" "}
            para cargar ejercicios de ejemplo.
          </p>
        </div>
      </div>
    );
  }

  const typedExercises = exercises as Exercise[];
  const modules = Array.from(new Set(typedExercises.map(e => e.exercise_type || "General")));

  // ── Module selector ──────────────────────────────────────────────────────────
  if (!exModule) {
    return (
      <div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "8px", display: "flex", alignItems: "center", gap: "10px" }}>
          <FiTarget size={22} /> Ejercicios
        </h2>
        <p className="text-secondary mb-6">Elige un módulo para practicar.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: "14px" }}>
          {modules.map((mod: string) => {
            const items = typedExercises.filter(e => (e.exercise_type || "General") === mod);
            return (
              <button
                key={mod}
                className="card card-glow fade-in-up"
                style={{ textAlign: "left", cursor: "pointer", borderBottom: "4px solid var(--accent)", transition: "transform 0.15s" }}
                onClick={() => resetModule(mod)}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}
                onMouseDown={e => { e.currentTarget.style.transform = "translateY(2px)"; }}
                onMouseUp={e => { e.currentTarget.style.transform = "translateY(-3px)"; }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "var(--accent-glow)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <FiTarget size={18} color="var(--accent-light)" />
                  </div>
                  <h3 style={{ margin: 0, fontSize: "1rem", textTransform: "capitalize", color: "var(--text-primary)" }}>
                    {mod}
                  </h3>
                </div>
                <p className="text-secondary text-sm" style={{ margin: 0 }}>
                  {items.length} ejercicio{items.length === 1 ? "" : "s"}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const moduleExercises = typedExercises.filter(e => (e.exercise_type || "General") === exModule);

  // ── Completed screen ─────────────────────────────────────────────────────────
  if (exDone) {
    const accuracy = Math.round((exScore.correct / exScore.total) * 100);
    return (
      <div style={{ paddingBottom: "32px" }}>
        {showConfetti && <Confetti />}
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "8px", display: "flex", alignItems: "center", gap: "10px" }}>
          <FiTarget size={22} /> ¡Sesión completada!
        </h2>
        <div className="card" style={{ maxWidth: "480px", textAlign: "center", padding: "40px" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
            <FiAward size={64} color="var(--gold)" />
          </div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "2.5rem", fontWeight: 900, marginBottom: "8px" }} className="gradient-text">
            {exScore.correct}/{exScore.total}
          </div>
          <p className="text-secondary mb-4">
            Respuestas correctas · Módulo: <strong>{exModule}</strong>
          </p>
          <div className="progress-bar mb-2" style={{ height: "12px" }}>
            <div
              className="progress-fill"
              style={{ width: `${accuracy}%`, background: accuracy >= 70 ? "var(--green)" : "#ef4444" }}
            />
          </div>
          <p className="text-secondary mb-4">{accuracy}% de precisión</p>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "24px" }}>
            <Hearts hearts={hearts} max={MAX_HEARTS} />
          </div>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn btn-primary" onClick={() => resetModule(exModule)}>Repetir módulo</button>
            <button className="btn btn-secondary" onClick={() => resetModule(null)}>← Otros módulos</button>
            <button className="btn btn-secondary" onClick={() => setActive("progress")}>Ver progreso →</button>
          </div>
        </div>
      </div>
    );
  }

  // ── Active exercise ──────────────────────────────────────────────────────────
  const ex: Exercise = moduleExercises[exIdx];
  const progressPct = Math.round((exIdx / moduleExercises.length) * 100);
  const isLast = exIdx >= moduleExercises.length - 1;

  // Build footer feedback shape
  const footerFeedback: FooterFeedback | null = exFeedback
    ? { is_correct: !!exFeedback.is_correct, correct_answer: exFeedback.correct_answer, explanation: exFeedback.explanation }
    : null;

  return (
    <div style={{ paddingBottom: "100px" }}>
      {/* ── Top bar: X + progress bar + hearts + XP ──────────────── */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
        <button className="btn btn-ghost btn-sm" onClick={() => resetModule(null)} style={{ flexShrink: 0 }}>
          <FiX size={14} />
        </button>
        <div style={{ flex: 1, minWidth: "80px" }}>
          <div style={{ height: "12px", borderRadius: "9999px", background: "var(--bg-elevated)", overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                width: `${progressPct}%`,
                background: "linear-gradient(90deg, var(--accent), var(--green))",
                borderRadius: "9999px",
                transition: "width 0.4s ease",
              }}
            />
          </div>
        </div>
        <Hearts hearts={hearts} max={MAX_HEARTS} />
        <span className="text-gold text-sm" style={{ fontWeight: 700, flexShrink: 0 }}>
          +{ex.xp_reward} XP
        </span>
      </div>

      {/* ── Module & counter ────────────────────────────────────────── */}
      <p className="text-secondary" style={{ marginBottom: "20px", fontSize: "0.85rem" }}>
        Módulo{" "}
        <strong style={{ textTransform: "capitalize", color: "var(--accent-light)" }}>
          {exModule}
        </strong>
        {" "}· Ejercicio {exIdx + 1} de {moduleExercises.length}
      </p>

      {/* ── Question bubble ─────────────────────────────────────────── */}
      <QuestionBubble question={ex.question} />

      {/* ── Difficulty & type badges ─────────────────────────────────── */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        <span className="badge badge-cyan">{ex.exercise_type}</span>
        <span
          className={`badge ${
            ex.difficulty === "beginner" ? "badge-green"
            : ex.difficulty === "intermediate" ? "badge-cyan"
            : "badge-accent"
          }`}
        >
          {ex.difficulty}
        </span>
      </div>

      {/* ── Answer cards ─────────────────────────────────────────────── */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "640px" }}>
        {ex.options.map((opt: string, i: number) => {
          const isCorrectOpt = exFeedback?.correct_answer === opt;
          const isWrongOpt = exFeedback !== null && !exFeedback.is_correct && opt === exAnswer;
          return (
            <AnswerCard
              key={i}
              label={opt}
              index={i}
              selected={!exFeedback && opt === exAnswer}
              correct={exFeedback ? (isCorrectOpt ? true : null) : null}
              wrong={exFeedback ? (isWrongOpt ? true : null) : null}
              disabled={!!exFeedback}
              onClick={() => {
                if (!exFeedback) {
                  setExAnswer(opt);
                  playPop();
                }
              }}
            />
          );
        })}
      </div>

      {/* ── Explanation (shown after feedback) ──────────────────────── */}
      {exFeedback?.explanation && (
        <div
          className="fade-in"
          style={{
            marginTop: "16px",
            padding: "12px 16px",
            borderRadius: "10px",
            background: exFeedback.is_correct ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
            border: `1px solid ${exFeedback.is_correct ? "var(--green)" : "#ef4444"}`,
            maxWidth: "640px",
          }}
        >
          <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: 0 }}>
            {exFeedback.explanation}
          </p>
        </div>
      )}

      {/* ── Sticky footer ─────────────────────────────────────────────── */}
      <StickyFooter
        feedback={footerFeedback}
        hasAnswer={!!exAnswer}
        isLast={isLast}
        onCheck={() => handleCheck(ex)}
        onNext={() => handleNext(moduleExercises.length)}
      />
    </div>
  );
};
