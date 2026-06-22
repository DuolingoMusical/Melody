"use client";
import React, { useState, useEffect } from "react";
import { FiTarget, FiAward, FiCheckCircle } from "react-icons/fi";
import { useExercises } from "../../../hooks/useQueries";
import { exercisesAPI } from "../../../lib/api";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

// Simulamos Confetti en un componente ligero para que se muestre cuando exDone es true.
function LocalConfetti() {
  return (
    <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 9999 }}>
      {/* Fallback de confetti si no tenemos el global */}
      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", fontSize: "4rem", animation: "fade-out 3s forwards" }}>
        🎉🎊✨
      </div>
    </div>
  );
}

interface ExercisesSectionProps {
  setActive: (id: string) => void;
}

export const ExercisesSection = ({ setActive }: ExercisesSectionProps) => {
  const queryClient = useQueryClient();
  const { data: exercises = [] } = useExercises({ enabled: true });
  
  const [exModule, setExModule] = useState<string | null>(null);
  const [exIdx, setExIdx] = useState(0);
  const [exAnswer, setExAnswer] = useState("");
  const [exFeedback, setExFeedback] = useState<any>(null);
  const [exScore, setExScore] = useState({correct:0,total:0});
  const [exDone, setExDone] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (exDone) {
      setShowConfetti(true);
      const t = setTimeout(() => setShowConfetti(false), 4500);
      return () => clearTimeout(t);
    }
  }, [exDone]);

  const handleSubmitExercise = async (ex: any) => {
    if (!exAnswer) { toast.error("Selecciona una respuesta"); return; }
    try {
      const res = await exercisesAPI.submit(ex.id, exAnswer);
      const data = res.data;
      setExFeedback(data);
      setExScore(s => ({correct: s.correct+(data.is_correct?1:0), total: s.total+1}));
      if (data.is_correct) toast.success(`¡Correcto! +${data.xp_earned} XP 🎉`);
      else toast.error("Respuesta incorrecta 😕");
      queryClient.invalidateQueries({ queryKey: ["progress", "stats"] });
    } catch {
      toast.error("Error al enviar ejercicio");
    }
  };

  const handleNextExercise = (total: number) => {
    if (exIdx >= total-1) { setExDone(true); return; }
    setExIdx(i => i+1);
    setExAnswer("");
    setExFeedback(null);
  };

  if (exercises.length === 0)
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
          <FiTarget size={22} />
          Ejercicios
        </h2>
        <div className="card">
          <p className="text-secondary">
            Cargando ejercicios... Ejecuta{" "}
            <code
              style={{
                background: "var(--bg-secondary)",
                padding: "2px 6px",
                borderRadius: "4px",
              }}
            >
              python seed_lessons.py
            </code>{" "}
            para cargar ejercicios de ejemplo.
          </p>
        </div>
      </div>
    );

  const modules = Array.from(
    new Set(exercises.map((e: any) => e.exercise_type || "General"))
  );

  if (!exModule) {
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
          <FiTarget size={22} />
          Ejercicios
        </h2>
        <p className="text-secondary mb-6">
          Elige un módulo para practicar. Cada módulo agrupa ejercicios del
          mismo tipo.
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))",
            gap: "14px",
          }}
        >
          {modules.map((mod: string) => {
            const items = exercises.filter(
              (e: any) => (e.exercise_type || "General") === mod
            );
            return (
              <button
                key={mod}
                className="card card-glow fade-in-up"
                style={{ textAlign: "left", cursor: "pointer" }}
                onClick={() => {
                  setExModule(mod);
                  setExIdx(() => 0);
                  setExAnswer("");
                  setExFeedback(null);
                  setExDone(false);
                  setExScore(() => ({ correct: 0, total: 0 }));
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginBottom: "8px",
                  }}
                >
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      background: "var(--accent-glow)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <FiTarget size={18} color="var(--accent-light)" />
                  </div>
                  <h3
                    style={{
                      margin: 0,
                      fontSize: "1rem",
                      textTransform: "capitalize",
                      color: "var(--text-primary)",
                    }}
                  >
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

  const moduleExercises = exercises.filter(
    (e: any) => (e.exercise_type || "General") === exModule
  );

  if (exDone)
    return (
      <div>
        {showConfetti && <LocalConfetti />}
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
          <FiTarget size={22} />
          ¡Sesión completada!
        </h2>
        <div
          className="card"
          style={{
            maxWidth: "480px",
            textAlign: "center",
            padding: "40px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: "16px",
            }}
          >
            <FiAward size={64} color="var(--gold)" />
          </div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "2.5rem",
              fontWeight: 900,
              marginBottom: "8px",
            }}
            className="gradient-text"
          >
            {exScore.correct}/{exScore.total}
          </div>
          <p className="text-secondary mb-4">
            Respuestas correctas · Módulo: <strong>{exModule}</strong>
          </p>
          <div
            className="progress-bar mb-4"
            style={{ height: "12px" }}
          >
            <div
              className="progress-fill"
              style={{
                width: `${Math.round(
                  (exScore.correct / exScore.total) * 100
                )}%`,
              }}
            />
          </div>
          <p className="text-secondary mb-6">
            {Math.round((exScore.correct / exScore.total) * 100)}% de
            precisión
          </p>
          <div
            style={{
              display: "flex",
              gap: "10px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              className="btn btn-primary"
              onClick={() => {
                setExIdx(() => 0);
                setExAnswer("");
                setExFeedback(null);
                setExDone(false);
                setExScore(() => ({ correct: 0, total: 0 }));
              }}
            >
              Repetir módulo
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setExModule(null)}
            >
              ← Otros módulos
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setActive("progress")}
            >
              Ver progreso →
            </button>
          </div>
        </div>
      </div>
    );

  const ex = moduleExercises[exIdx];
  const progress = Math.round((exIdx / moduleExercises.length) * 100);

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "4px",
          flexWrap: "wrap",
          gap: "8px",
        }}
      >
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "1.5rem",
            margin: 0,
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <FiTarget size={22} />
          Ejercicios
        </h2>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => setExModule(null)}
        >
          ← Cambiar módulo
        </button>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "8px",
          marginTop: "8px",
        }}
      >
        <p className="text-secondary">
          Módulo{" "}
          <strong
            style={{
              textTransform: "capitalize",
              color: "var(--accent-light)",
            }}
          >
            {exModule}
          </strong>{" "}
          · Ejercicio {exIdx + 1} de {moduleExercises.length}
        </p>
        <span
          className="text-gold text-sm"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          <FiCheckCircle size={13} /> {exScore.correct} correctas
        </span>
      </div>
      <div
        className="progress-bar mb-6"
        style={{ maxWidth: "700px" }}
      >
        <div
          className="progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="card" style={{ maxWidth: "700px" }}>
        <div
          style={{
            display: "flex",
            gap: "8px",
            marginBottom: "16px",
          }}
        >
          <span className="badge badge-cyan">{ex.exercise_type}</span>
          <span
            className={`badge ${
              ex.difficulty === "beginner"
                ? "badge-green"
                : ex.difficulty === "intermediate"
                ? "badge-cyan"
                : "badge-accent"
            }`}
          >
            {ex.difficulty}
          </span>
          <span
            className="badge badge-gold"
            style={{ marginLeft: "auto" }}
          >
            +{ex.xp_reward} XP
          </span>
        </div>
        <h3
          style={{
            fontSize: "1.1rem",
            fontWeight: 700,
            marginBottom: "20px",
          }}
        >
          {ex.question}
        </h3>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            marginBottom: "20px",
          }}
        >
          {ex.options.map((opt: string, i: number) => {
            let border = "var(--bg-elevated)",
              bg = "var(--bg-secondary)",
              color = "var(--text-primary)";
            if (exFeedback) {
              if (opt === exFeedback.correct_answer) {
                border = "var(--accent)";
                bg = "var(--accent-glow)";
                color = "var(--accent)";
              } else if (opt === exAnswer && !exFeedback.is_correct) {
                border = "var(--red)";
                bg = "var(--accent-glow)";
                color = "var(--red)";
              }
            } else if (opt === exAnswer) {
              border = "var(--accent)";
              bg = "var(--accent-glow)";
              color = "var(--accent-light)";
            }
            return (
              <button
                key={i}
                disabled={!!exFeedback}
                onClick={() => setExAnswer(opt)}
                style={{
                  padding: "13px 18px",
                  borderRadius: "var(--radius-sm)",
                  border: `2px solid ${border}`,
                  background: bg,
                  color,
                  cursor: exFeedback ? "default" : "pointer",
                  textAlign: "left",
                  fontFamily: "var(--font-sans)",
                  fontSize: "0.9rem",
                  transition: "var(--transition)",
                }}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {exFeedback && (
          <div
            style={{
              padding: "12px 16px",
              borderRadius: "var(--radius-sm)",
              background: exFeedback.is_correct
                ? "rgba(16,185,129,0.1)"
                : "rgba(239,68,68,0.1)",
              border: `1px solid ${
                exFeedback.is_correct ? "var(--green)" : "var(--red)"
              }`,
              marginBottom: "16px",
            }}
          >
            <p
              style={{
                fontWeight: 600,
                color: exFeedback.is_correct ? "var(--green)" : "var(--red)",
                marginBottom: "4px",
              }}
            >
              {exFeedback.is_correct ? "✓ ¡Correcto!" : "✗ Incorrecto"}
            </p>
            <p
              style={{
                fontSize: "0.85rem",
                color: "var(--text-secondary)",
              }}
            >
              {exFeedback.explanation}
            </p>
          </div>
        )}
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {!exFeedback ? (
            <button
              className="btn btn-primary"
              disabled={!exAnswer}
              onClick={() => handleSubmitExercise(ex)}
            >
              Verificar respuesta
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={() => handleNextExercise(moduleExercises.length)}
            >
              {exIdx >= moduleExercises.length - 1
                ? "Ver resultados"
                : "Siguiente →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
