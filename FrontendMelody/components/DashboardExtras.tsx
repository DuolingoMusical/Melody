"use client";
import React from "react";

// ─────────────────────────────────────────────────────────────────────────────
// Feature 1: Welcome Splash Screen
// Shows once per browser session (localStorage: melodypath_welcomed)
// ─────────────────────────────────────────────────────────────────────────────
export function WelcomeSplash({ userName, onDone }: { userName?: string; onDone: () => void }) {
  const [opacity, setOpacity] = React.useState(0);
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    // Fade in
    requestAnimationFrame(() => setOpacity(1));

    const DURATION = 3800;
    const start = Date.now();

    // Progress bar
    const iv = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / DURATION) * 100);
      setProgress(pct);
    }, 40);

    // Auto-dismiss
    const t = setTimeout(() => {
      setOpacity(0);
      setTimeout(onDone, 500);
    }, DURATION);

    return () => { clearTimeout(t); clearInterval(iv); };
  }, [onDone]);

  const dismiss = React.useCallback(() => {
    setOpacity(0);
    setTimeout(onDone, 400);
  }, [onDone]);

  const FLOATERS = [
    { char: "\u266A", l: 8,  d: 0.0, dur: 4.2, sz: 1.4, op: 0.45 },
    { char: "\u266B", l: 18, d: 0.4, dur: 3.8, sz: 1.0, op: 0.30 },
    { char: "\uD83C\uDFB5", l: 30, d: 0.8, dur: 4.6, sz: 1.2, op: 0.55 },
    { char: "\u266C", l: 42, d: 0.2, dur: 3.6, sz: 0.9, op: 0.35 },
    { char: "\uD83C\uDFB6", l: 55, d: 1.0, dur: 4.0, sz: 1.3, op: 0.50 },
    { char: "\u266A", l: 67, d: 0.6, dur: 4.4, sz: 1.1, op: 0.40 },
    { char: "\u266B", l: 79, d: 0.3, dur: 3.9, sz: 1.0, op: 0.30 },
    { char: "\uD83C\uDFB5", l: 90, d: 1.2, dur: 4.1, sz: 1.4, op: 0.45 },
  ];

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999,
      background: "linear-gradient(135deg,#07070f 0%,#1a0838 45%,#091420 100%)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      opacity, transition: "opacity 0.55s ease",
      overflow: "hidden",
    }}>
      {/* Floating musical notes */}
      {FLOATERS.map((f, i) => (
        <div key={i} style={{
          position: "absolute", bottom: "-60px", left: `${f.l}%`,
          fontSize: `${f.sz}rem`, color: `rgba(167,139,250,${f.op})`,
          animation: `floatNote ${f.dur}s ease-in ${f.d}s infinite`,
          pointerEvents: "none", userSelect: "none",
        }}>{f.char}</div>
      ))}

      {/* Central card */}
      <div style={{ textAlign: "center", zIndex: 1, padding: "40px 24px", maxWidth: "480px", width: "100%" }}>

        {/* Logo icon */}
        <div style={{
          width: "88px", height: "88px", borderRadius: "22px",
          background: "linear-gradient(135deg,#7c3aed,#06b6d4)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "2.6rem", margin: "0 auto 24px",
          boxShadow: "0 0 60px rgba(124,58,237,0.55), 0 0 120px rgba(6,182,212,0.2)",
          animation: "pulse-glow 2.5s ease-in-out infinite",
        }}>\uD83C\uDFB5</div>

        {/* App name */}
        <h1 style={{
          fontFamily: "Outfit, var(--font-display), sans-serif",
          fontSize: "2.8rem", fontWeight: 900, margin: "0 0 6px",
          background: "linear-gradient(135deg,#a78bfa,#06b6d4)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}>MelodyPath</h1>

        <p style={{ color: "#7a75a0", fontSize: "0.95rem", margin: "0 0 28px", fontStyle: "italic" }}>
          Tu camino musical personalizado con Inteligencia Artificial
        </p>

        {/* Welcome card */}
        <div style={{
          background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.35)",
          borderRadius: "16px", padding: "18px 24px", marginBottom: "28px",
        }}>
          {userName ? (
            <>
              <p style={{ color: "#f1f0ff", fontSize: "1.05rem", margin: "0 0 4px", fontWeight: 600 }}>
                \uD83C\uDFB8 \u00A1Bienvenido/a de nuevo, <span style={{ color: "#a78bfa" }}>{userName}</span>!
              </p>
              <p style={{ color: "#6a6490", fontSize: "0.82rem", margin: 0 }}>
                Tu progreso musical te espera
              </p>
            </>
          ) : (
            <p style={{ color: "#f1f0ff", fontSize: "1.05rem", margin: 0, fontWeight: 600 }}>
              \uD83C\uDFBC \u00A1Bienvenido/a a MelodyPath!
            </p>
          )}
        </div>

        {/* Feature pills */}
        <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap", marginBottom: "28px" }}>
          {["\uD83E\uDD16 IA Personalizada","\uD83C\uDFB9 Piano & Guitarra","\uD83E\uDD41 Bater\u00EDa","\uD83C\uDFA4 Karaoke","\uD83D\uDCCA Progreso en tiempo real"].map(f => (
            <span key={f} style={{
              background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "20px", padding: "4px 12px", fontSize: "0.72rem", color: "#9490b5",
            }}>{f}</span>
          ))}
        </div>

        {/* Progress bar + skip */}
        <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: "99px", height: "3px", marginBottom: "16px", overflow: "hidden" }}>
          <div style={{
            height: "100%", borderRadius: "99px",
            background: "linear-gradient(90deg,#7c3aed,#06b6d4)",
            width: `${progress}%`, transition: "width 0.04s linear",
          }} />
        </div>

        <button onClick={dismiss} style={{
          background: "none", border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: "8px", padding: "7px 20px",
          color: "#4a4470", fontSize: "0.78rem", cursor: "pointer",
          transition: "all 0.2s", fontFamily: "inherit",
        }}>
          Saltar \u2192
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Feature 3: Section Onboarding Tips
// Shows once per section per browser session
// ─────────────────────────────────────────────────────────────────────────────
const SECTION_TIPS: Record<string, { icon: string; tip: string }> = {
  overview:     { icon: "\uD83C\uDFE0", tip: "Tu panel principal. Aquí ves tu progreso general y el flujo de aprendizaje guiado. Las tarjetas de stats se actualizan en tiempo real." },
  assessment:   { icon: "\uD83D\uDCCB", tip: "Evaluación inicial inteligente que detecta tu nivel real de forma objetiva, sin solo preguntarte '¿eres principiante o experto?'." },
  instrument:   { icon: "\uD83C\uDFB8", tip: "Selecciona tu instrumento. Esto personaliza todas las lecciones, el análisis de postura de manos y las preguntas de ejercicios." },
  lessons:      { icon: "\uD83D\uDCDA", tip: "Lecciones estructuradas por dificultad. Completa cada una para ganar XP y desbloquear contenido avanzado." },
  "ai-lessons": { icon: "\uD83E\uDD16", tip: "Claude AI analiza tu perfil y genera un plan único para ti. Cada usuario recibe contenido diferente según su nivel e instrumento." },
  exercises:    { icon: "\uD83C\uDFAF", tip: "Práctica de teoría musical con preguntas interactivas. Obtén 15 XP por cada respuesta correcta y confeti al terminar la serie." },
  notes:        { icon: "\uD83C\uDFA8", tip: "Entrena tu oído: identifica notas musicales en el teclado virtual. Activa el micrófono para que el detector automático te ayude." },
  "melody-eval":{ icon: "\uD83C\uDFA4", tip: "Canta o toca una melodía y la IA evalúa tu afinación nota por nota usando análisis de audio con Librosa en el backend." },
  karaoke:      { icon: "\uD83C\uDFA4", tip: "¡Canta canciones conocidas! MelodyPath detecta en tiempo real si estás entonando correctamente cada nota con el micrófono." },
  drums:        { icon: "\uD83E\uDD41", tip: "Entrenador de batería con sonidos sintetizados. Usa el teclado (Q W E U I J SPACE) para tocar. Prueba el Secuenciador para escuchar ritmos." },
  metronome:    { icon: "\u23F1", tip: "Metrónomo esencial para practicar con ritmo constante. Ajusta el BPM y úsalo junto con el detector de notas para máximo aprendizaje." },
  practice:     { icon: "\uD83C\uDFBC", tip: "Espacio de práctica libre. Activa el micrófono y la cámara juntos para el 'Modo Combinado': evalúa afinación y postura simultáneamente." },
  challenges:   { icon: "\u26A1", tip: "Retos diarios y semanales para mantenerte motivado. Completan tu racha de días y te dan entre 30 y 300 XP extra." },
  progress:     { icon: "\uD83D\uDCC8", tip: "Tu evolución en gráficas reales. Descarga el reporte PDF completo con todos tus logros, o el certificado de avance." },
  badges:       { icon: "\uD83C\uDFC6", tip: "Insignias que se desbloquean automáticamente al cumplir objetivos. ¡Compártelas en la comunidad!" },
  community:    { icon: "\uD83D\uDC65", tip: "Conéctate con otros músicos. Únete a comunidades por instrumento y compite en el ranking semanal de XP." },
};

const ONBOARDING_KEY = "melodypath_seen_sections_v2";

export function OnboardingBanner({ sectionId }: { sectionId: string }) {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    try {
      const seen: string[] = JSON.parse(localStorage.getItem(ONBOARDING_KEY) || "[]");
      if (!seen.includes(sectionId)) setVisible(true);
    } catch { /* localStorage blocked */ }
  }, [sectionId]);

  const dismiss = React.useCallback(() => {
    setVisible(false);
    try {
      const seen: string[] = JSON.parse(localStorage.getItem(ONBOARDING_KEY) || "[]");
      if (!seen.includes(sectionId))
        localStorage.setItem(ONBOARDING_KEY, JSON.stringify([...seen, sectionId]));
    } catch { /* ignore */ }
  }, [sectionId]);

  const tip = SECTION_TIPS[sectionId];
  if (!visible || !tip) return null;

  return (
    <div className="fade-in" style={{
      display: "flex", alignItems: "flex-start", gap: "12px",
      background: "linear-gradient(135deg,rgba(124,58,237,0.12),rgba(6,182,212,0.06))",
      border: "1px solid rgba(124,58,237,0.3)",
      borderRadius: "var(--radius-sm)", padding: "12px 14px",
      marginBottom: "18px",
    }}>
      <span style={{ fontSize: "1.3rem", flexShrink: 0, marginTop: "1px" }}>{tip.icon}</span>
      <div style={{ flex: 1 }}>
        <p style={{ margin: 0, fontSize: "0.83rem", color: "var(--text-primary)", lineHeight: 1.65 }}>
          <strong style={{ color: "var(--accent-light)" }}>\uD83D\uDCA1 Tip:</strong> {tip.tip}
        </p>
      </div>
      <button onClick={dismiss} style={{
        background: "var(--accent)", border: "none", borderRadius: "6px",
        padding: "5px 13px", fontSize: "0.72rem", color: "#fff",
        cursor: "pointer", fontWeight: 600, flexShrink: 0,
        fontFamily: "inherit", whiteSpace: "nowrap",
        boxShadow: "0 2px 8px rgba(124,58,237,0.4)",
      }}>
        Entendido \u2713
      </button>
    </div>
  );
}

// Helper to reset onboarding (for testing)
export function resetOnboarding() {
  try {
    localStorage.removeItem(ONBOARDING_KEY);
    localStorage.removeItem("melodypath_welcomed");
  } catch { /* ignore */ }
}
