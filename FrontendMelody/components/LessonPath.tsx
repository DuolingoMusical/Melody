"use client";
import React from "react";

// ─── Camino visual de lecciones (estilo "ruta" tipo Duolingo) ─────────────
export interface PathLesson {
  id: number;
  title: string;
  level?: string;
  completed?: boolean;
  xp_reward?: number;
  duration_minutes?: number;
  prerequisite?: number | null;
  [key: string]: any;
}

interface LessonPathProps {
  lessons: PathLesson[];
  isLocked: (l: PathLesson) => boolean;
  onOpen: (l: PathLesson) => void;
  onLockedAttempt?: (l: PathLesson) => void;
}

type PathItem =
  | { type: "lesson"; lesson: PathLesson; num: number }
  | { type: "checkpoint"; afterNum: number };

const SPACING   = 90;
const AMPLITUDE = 44;
const PERIOD    = 6;     // items por ciclo de onda
const BASE_Y    = 120;
const PAD_X     = 50;

const LEVEL_COLOR: Record<string, string> = {
  beginner: "var(--green)",
  intermediate: "#f59e0b",
  advanced: "var(--red)",
};

function Stars({ filled }: { filled: boolean }) {
  return (
    <div style={{ display: "flex", gap: "2px", justifyContent: "center", marginTop: "6px" }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{ fontSize: "0.7rem", color: filled ? "#f59e0b" : "var(--border-light)" }}>★</span>
      ))}
    </div>
  );
}

export function LessonPath({ lessons, isLocked, onOpen, onLockedAttempt }: LessonPathProps) {
  const items: PathItem[] = React.useMemo(() => {
    const out: PathItem[] = [];
    lessons.forEach((l, i) => {
      out.push({ type: "lesson", lesson: l, num: i + 1 });
      if ((i + 1) % 5 === 0 && i !== lessons.length - 1) {
        out.push({ type: "checkpoint", afterNum: i + 1 });
      }
    });
    return out;
  }, [lessons]);

  const coords = items.map((_, j) => ({
    x: PAD_X + j * SPACING,
    y: BASE_Y + AMPLITUDE * Math.sin((j / PERIOD) * Math.PI * 2),
  }));

  const totalWidth  = PAD_X * 2 + (items.length - 1) * SPACING;
  const totalHeight = BASE_Y + AMPLITUDE + 70;

  // Primer índice de lección no completada y no bloqueada → "actual"
  const currentLessonIdx = lessons.findIndex(l => !l.completed && !isLocked(l));

  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x},${c.y}`).join(" ");

  return (
    <div style={{ overflowX: "auto", paddingBottom: "8px" }}>
      <div style={{ position: "relative", width: `${totalWidth}px`, height: `${totalHeight}px`, minWidth: "100%" }}>
        {/* Línea del camino */}
        <svg width={totalWidth} height={totalHeight} style={{ position: "absolute", top: 0, left: 0 }}>
          <path d={linePath} fill="none" stroke="var(--border-light)" strokeWidth={4} strokeLinecap="round" />
        </svg>

        {/* Nodos */}
        {items.map((item, j) => {
          const { x, y } = coords[j];

          if (item.type === "checkpoint") {
            return (
              <div key={`cp-${item.afterNum}`} style={{
                position: "absolute", left: x - 24, top: y - 24, width: "48px", textAlign: "center",
              }}>
                <div style={{
                  width: "44px", height: "44px", margin: "0 auto",
                  background: "linear-gradient(135deg,#f59e0b,#f97316)",
                  clipPath: "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 0 16px rgba(245,158,11,0.5)",
                }}>
                  <span style={{ fontSize: "1.1rem" }}>🚩</span>
                </div>
                <div style={{ fontSize: "0.6rem", color: "var(--text-muted)", marginTop: "6px", whiteSpace: "nowrap" }}>
                  Punto de control
                </div>
              </div>
            );
          }

          const { lesson, num } = item;
          const locked    = isLocked(lesson);
          const completed = !!lesson.completed;
          const isCurrent = !locked && !completed && lessons[currentLessonIdx]?.id === lesson.id;
          const levelColor = LEVEL_COLOR[lesson.level || ""] || "var(--accent)";

          const bg     = locked ? "var(--bg-secondary)" : completed ? "var(--green)" : isCurrent ? "var(--accent)" : "var(--bg-card)";
          const border = locked ? "var(--border)" : completed ? "var(--green)" : isCurrent ? "var(--accent-light)" : levelColor;
          const textColor = locked ? "var(--text-muted)" : (completed || isCurrent) ? "#fff" : "var(--text-primary)";

          return (
            <div key={lesson.id} style={{ position: "absolute", left: x - 30, top: y - 30, width: "60px", textAlign: "center" }}>
              {isCurrent && (
                <div style={{
                  position: "absolute", top: "-30px", left: "50%", transform: "translateX(-50%)",
                  fontSize: "0.62rem", fontWeight: 700, color: "var(--accent-light)",
                  background: "var(--accent-glow)", border: "1px solid var(--accent)",
                  borderRadius: "20px", padding: "2px 8px", whiteSpace: "nowrap",
                  animation: "pulse 2s infinite",
                }}>
                  {num === 1 ? "🏠 Empezando" : "▶ Sigue aquí"}
                </div>
              )}
              <button
                onClick={() => (locked ? onLockedAttempt?.(lesson) : onOpen(lesson))}
                title={lesson.title}
                style={{
                  width: "56px", height: "56px", borderRadius: "50%",
                  background: bg, border: `3px solid ${border}`,
                  color: textColor, fontWeight: 800, fontSize: "1.05rem",
                  cursor: "pointer", fontFamily: "var(--font-display)",
                  boxShadow: isCurrent ? "0 0 20px rgba(124,58,237,0.55)" : completed ? "0 0 14px rgba(16,185,129,0.35)" : "none",
                  transition: "transform 0.15s",
                }}
                onMouseEnter={e => { if (!locked) e.currentTarget.style.transform = "scale(1.08)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
              >
                {locked ? "🔒" : completed ? "✓" : num}
              </button>
              <Stars filled={completed} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
