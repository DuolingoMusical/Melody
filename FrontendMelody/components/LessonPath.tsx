"use client";
import React, { useEffect, useState } from "react";

// ─── Camino visual de lecciones (estilo Duolingo – zigzag vertical) ──────────
export interface PathLesson {
  id: number;
  title: string;
  level?: string;
  completed?: boolean;
  xp_reward?: number;
  duration_minutes?: number;
  prerequisite?: number | null;
  progress_pct?: number; // 0-100, optional per-lesson progress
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

// ── Zigzag column positions (3 columns: left / center / right) ───────────────
const COLUMN_POSITIONS = [0.18, 0.5, 0.82]; // fraction of container width
// Pattern: center → right → center → left → center → right → …
const ZIGZAG_PATTERN = [1, 2, 1, 0, 1, 2, 1, 0]; // indices into COLUMN_POSITIONS

const LEVEL_COLOR: Record<string, string> = {
  beginner:     "var(--green)",
  intermediate: "#f59e0b",
  advanced:     "var(--red)",
};

// ── Circular progress ring ────────────────────────────────────────────────────
function CircularProgress({
  pct,
  size = 64,
  stroke = 4,
  color = "var(--accent)",
}: {
  pct: number;
  size?: number;
  stroke?: number;
  color?: string;
}) {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg
      width={size}
      height={size}
      style={{ position: "absolute", top: -4, left: -4, pointerEvents: "none" }}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--bg-elevated)"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{
          transformOrigin: "50% 50%",
          transform: "rotate(-90deg)",
          transition: "stroke-dashoffset 0.5s ease",
        }}
      />
    </svg>
  );
}

// ── 3 gold stars ──────────────────────────────────────────────────────────────
function Stars({ filled }: { filled: boolean }) {
  return (
    <div style={{ display: "flex", gap: "2px", justifyContent: "center", marginTop: "6px" }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{ fontSize: "0.65rem", color: filled ? "#f59e0b" : "var(--bg-elevated)" }}>
          ★
        </span>
      ))}
    </div>
  );
}

// ── Bounce badge ──────────────────────────────────────────────────────────────
function BounceBadge({ label }: { label: string }) {
  return (
    <div
      style={{
        position: "absolute",
        top: "-38px",
        left: "50%",
        transform: "translateX(-50%)",
        fontSize: "0.62rem",
        fontWeight: 800,
        color: "#fff",
        background: "var(--accent)",
        borderRadius: "9999px",
        padding: "5px 12px",
        whiteSpace: "nowrap",
        boxShadow: "0 4px 12px rgba(124,58,237,0.5)",
        animation: "duo-bounce 0.9s ease-in-out infinite",
        zIndex: 10,
      }}
    >
      {label}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
export function LessonPath({ lessons, isLocked, onOpen, onLockedAttempt }: LessonPathProps) {
  const [containerWidth, setContainerWidth] = useState(360);
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };
    update();
    const ro = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(update)
      : null;
    if (ro && containerRef.current) ro.observe(containerRef.current);
    return () => ro?.disconnect();
  }, []);

  // Build path items: lessons + checkpoints every 5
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

  // First unlocked+incomplete lesson
  const currentLessonIdx = lessons.findIndex(l => !l.completed && !isLocked(l));

  // Vertical spacing
  const NODE_H  = 96;  // px between rows
  const PAD_TOP = 48;
  const totalHeight = PAD_TOP + items.length * NODE_H + 80;

  // Compute (x, y) for each item
  const coords = items.map((_, j) => {
    const colIdx = ZIGZAG_PATTERN[j % ZIGZAG_PATTERN.length];
    const x = containerWidth * COLUMN_POSITIONS[colIdx];
    const y = PAD_TOP + j * NODE_H;
    return { x, y };
  });

  // Build a smooth cubic Bezier between two points using control points
  // that create a natural S-curve for the zigzag path.
  function connector(a: { x: number; y: number }, b: { x: number; y: number }): string {
    const dy = b.y - a.y;
    const cp1x = a.x;
    const cp1y = a.y + dy * 0.45;
    const cp2x = b.x;
    const cp2y = b.y - dy * 0.45;
    return `M${a.x},${a.y} C${cp1x},${cp1y} ${cp2x},${cp2y} ${b.x},${b.y}`;
  }

  // Determine if the item at index j is a completed lesson
  function segmentIsCompleted(j: number): boolean {
    const item = items[j];
    const prev = items[j - 1];
    if (!item || !prev) return false;
    const prevCompleted = prev.type === "lesson" ? !!prev.lesson.completed : true;
    const currCompleted = item.type === "lesson" ? !!item.lesson.completed : prevCompleted;
    return prevCompleted && currCompleted;
  }

  function segmentIsCurrent(j: number): boolean {
    const item = items[j];
    if (!item) return false;
    if (item.type === "lesson") {
      return !isLocked(item.lesson) && !item.lesson.completed && lessons[currentLessonIdx]?.id === item.lesson.id;
    }
    return false;
  }

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%" }}>
      <div style={{ position: "relative", width: "100%", height: `${totalHeight}px` }}>

        {/* Connector lines — rendered in SVG with explicit rgba strokes so they
            never blend into any card background on hover */}
        <svg
          width="100%"
          height={totalHeight}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            // Must be below the node buttons (z-index 0) but always visible
            zIndex: 0,
            pointerEvents: "none",
            overflow: "visible",
          }}
        >
          <defs>
            {/* Gradient used on the active/current segment */}
            <linearGradient id="activeSegGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"  stopColor="#1ED760" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.7" />
            </linearGradient>
          </defs>

          {coords.map((c, i) => {
            if (i === 0) return null;
            const prev = coords[i - 1];
            const d = connector(prev, c);
            const completed = segmentIsCompleted(i);
            const current   = segmentIsCurrent(i);

            return (
              <g key={i}>
                {/* Track shadow — always visible, hardcoded rgba so hover can't hide it */}
                <path
                  d={d}
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth={10}
                  strokeLinecap="round"
                />
                {/* Dashed inner stroke */}
                <path
                  d={d}
                  fill="none"
                  stroke={
                    completed
                      ? "rgba(30,215,96,0.75)"   // green for done
                      : current
                      ? "url(#activeSegGrad)"      // gradient for active
                      : "rgba(255,255,255,0.14)"  // subtle white-ish for locked
                  }
                  strokeWidth={completed ? 5 : 4}
                  strokeLinecap="round"
                  strokeDasharray={completed ? "none" : "8 6"}
                  style={{ transition: "stroke 0.4s" }}
                />
                {/* Glow pass for completed segments */}
                {completed && (
                  <path
                    d={d}
                    fill="none"
                    stroke="rgba(30,215,96,0.25)"
                    strokeWidth={12}
                    strokeLinecap="round"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Nodes */}
        {items.map((item, j) => {
          const { x, y } = coords[j];

          // ── Checkpoint flag ──────────────────────────────────────
          if (item.type === "checkpoint") {
            return (
              <div
                key={`cp-${item.afterNum}`}
                style={{
                  position: "absolute",
                  left: x - 22,
                  top: y - 22,
                  width: "44px",
                  textAlign: "center",
                  zIndex: 1,
                }}
              >
                <div
                  style={{
                    width: "44px",
                    height: "44px",
                    margin: "0 auto",
                    background: "linear-gradient(135deg,#f59e0b,#f97316)",
                    clipPath: "polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 0 16px rgba(245,158,11,0.5)",
                  }}
                >
                  <span style={{ fontSize: "1rem" }}>🚩</span>
                </div>
                <div style={{ fontSize: "0.58rem", color: "var(--text-muted)", marginTop: "5px", whiteSpace: "nowrap" }}>
                  Punto de control
                </div>
              </div>
            );
          }

          // ── Lesson node ──────────────────────────────────────────
          const { lesson, num } = item;
          const locked    = isLocked(lesson);
          const completed = !!lesson.completed;
          const isCurrent = !locked && !completed && lessons[currentLessonIdx]?.id === lesson.id;
          const levelColor = LEVEL_COLOR[lesson.level || ""] || "var(--accent)";

          const bg        = locked ? "var(--bg-secondary)" : completed ? "var(--green)" : isCurrent ? "var(--accent)" : "var(--bg-card)";
          const border    = locked ? "var(--bg-elevated)"  : completed ? "var(--green)" : isCurrent ? "var(--accent-light)" : levelColor;
          const textColor = locked ? "var(--text-muted)"   : (completed || isCurrent) ? "#fff" : "var(--text-primary)";

          const progressPct = isCurrent ? (lesson.progress_pct ?? 0) : completed ? 100 : 0;
          const btnSize = 56; // px

          return (
            <div
              key={lesson.id}
              style={{
                position: "absolute",
                left: x - btnSize / 2 - 4,
                top: y - btnSize / 2 - 4,
                width: `${btnSize + 8}px`,
                textAlign: "center",
                zIndex: 1,
              }}
            >
              {/* Bounce badge on current lesson */}
              {isCurrent && (
                <BounceBadge label={num === 1 ? "🏠 ¡Empezar!" : "▶ ¡Sigue aquí!"} />
              )}

              {/* Circular progress ring (only current/in-progress) */}
              <div style={{ position: "relative", display: "inline-block" }}>
                {(isCurrent || (progressPct > 0 && progressPct < 100)) && (
                  <CircularProgress
                    pct={progressPct}
                    size={btnSize + 8}
                    stroke={4}
                    color={levelColor}
                  />
                )}

                <button
                  onClick={() => (locked ? onLockedAttempt?.(lesson) : onOpen(lesson))}
                  title={lesson.title}
                  aria-label={locked ? `Lección bloqueada: ${lesson.title}` : `Abrir lección: ${lesson.title}`}
                  tabIndex={0}
                  style={{
                    width: `${btnSize}px`,
                    height: `${btnSize}px`,
                    borderRadius: "50%",
                    background: bg,
                    border: `3px solid ${border}`,
                    color: textColor,
                    fontWeight: 800,
                    fontSize: "1.05rem",
                    cursor: locked ? "not-allowed" : "pointer",
                    fontFamily: "var(--font-display)",
                    boxShadow: isCurrent
                      ? "0 0 0 4px rgba(124,58,237,0.25), 0 6px 20px rgba(124,58,237,0.4)"
                      : completed
                      ? "0 4px 14px rgba(16,185,129,0.35)"
                      : "0 4px 12px rgba(0,0,0,0.3)",
                    // 3D push-down effect
                    borderBottomWidth: isCurrent || completed ? "4px" : "3px",
                    borderBottomColor: locked
                      ? "var(--bg-elevated)"
                      : completed
                      ? "#059669"
                      : isCurrent
                      ? "#5b21b6"
                      : levelColor,
                    transition: "transform 0.12s, box-shadow 0.12s",
                    position: "relative",
                    zIndex: 1,
                  }}
                  onMouseEnter={e => {
                    if (!locked) {
                      e.currentTarget.style.transform = "scale(1.1) translateY(-2px)";
                      e.currentTarget.style.boxShadow = "0 8px 24px rgba(124,58,237,0.5)";
                    }
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = "scale(1) translateY(0)";
                    e.currentTarget.style.boxShadow = isCurrent
                      ? "0 0 0 4px rgba(124,58,237,0.25), 0 6px 20px rgba(124,58,237,0.4)"
                      : completed
                      ? "0 4px 14px rgba(16,185,129,0.35)"
                      : "0 4px 12px rgba(0,0,0,0.3)";
                  }}
                  onKeyDown={e => {
                    if ((e.key === "Enter" || e.key === " ") && !locked) onOpen(lesson);
                  }}
                >
                  {locked ? "🔒" : completed ? "✓" : num}
                </button>
              </div>

              {/* Title */}
              <div
                style={{
                  fontSize: "0.6rem",
                  color: "var(--text-muted)",
                  marginTop: "6px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: "80px",
                  marginLeft: "auto",
                  marginRight: "auto",
                }}
              >
                {lesson.title}
              </div>

              <Stars filled={completed} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
