"use client";
import React from "react";
import { FiTarget, FiAward, FiCheckCircle } from "react-icons/fi";

interface ExercisesSectionProps {
  exercises: any[];
  exModule: string | null;
  setExModule: (m: string | null) => void;
  exIdx: number;
  setExIdx: (fn: (i: number) => number) => void;
  exAnswer: string;
  setExAnswer: (a: string) => void;
  exFeedback: any;
  setExFeedback: (f: any) => void;
  exScore: { correct: number; total: number };
  setExScore: (fn: (s: { correct: number; total: number }) => { correct: number; total: number }) => void;
  exDone: boolean;
  setExDone: (d: boolean) => void;
  handleSubmitExercise: (ex: any) => void;
  handleNextExercise: (total: number) => void;
  setActive: (id: string) => void;
}

export const ExercisesSection = ({
  exercises,
  exModule,
  setExModule,
  exIdx,
  setExIdx,
  exAnswer,
  setExAnswer,
  exFeedback,
  setExFeedback,
  exScore,
  setExScore,
  exDone,
  setExDone,
  handleSubmitExercise,
  handleNextExercise,
  setActive,
}: ExercisesSectionProps) => {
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
            let border = "var(--border)",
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
