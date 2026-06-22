"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";
import Icon from "@/components/Icon";
import "./landing.css";

const FEATURES = [
  {
    icon: "ai",
    title: "IA Adaptativa",
    desc: "Claude AI analiza tu progreso y genera una ruta de aprendizaje única para ti. No hay dos usuarios con el mismo plan.",
    color: "#7c3aed",
  },
  {
    icon: "mic",
    title: "Reconocimiento de Tonos",
    desc: "Toca en tu instrumento real. La app detecta cada nota en tiempo real usando Web Audio API + Librosa.",
    color: "#06b6d4",
  },
  {
    icon: "hand",
    title: "Visión Artificial",
    desc: "MediaPipe analiza la postura de tus manos (21 puntos) y te avisa si necesitas corregir la posición.",
    color: "#10b981",
  },
  {
    icon: "gamepad",
    title: "Gamificación",
    desc: "XP, niveles, rachas diarias, insignias y retos semanales. Aprender música nunca fue tan adictivo.",
    color: "#f59e0b",
  },
  {
    icon: "clipboard",
    title: "Evaluación Diagnóstica",
    desc: "Una prueba inicial descubre tus fortalezas y debilidades reales. Sin preguntarte '¿eres principiante?'.",
    color: "#ec4899",
  },
  {
    icon: "group",
    title: "Comunidad",
    desc: "Rankings semanales, grupos por instrumento y feed de logros compartidos con otros músicos.",
    color: "#f97316",
  },
];

const INSTRUMENTS = [
  { icon: "piano", name: "Piano", lessons: 10, color: "#7c3aed" },
  { icon: "graphic-eq", name: "Guitarra", lessons: 9, color: "#06b6d4" },
  { icon: "drums", name: "Batería", lessons: 7, color: "#f59e0b" },
  { icon: "mic", name: "Canto", lessons: 7, color: "#ec4899" },
];

const STATS = [
  { value: "4", label: "Instrumentos" },
  { value: "33+", label: "Lecciones" },
  { value: "IA", label: "Personalizada" },
  { value: "Real-time", label: "Detección" },
];

const NOTES = ["music-note", "music-library", "graphic-eq", "piano", "drums", "music-note", "music-note", "mic"];

export default function LandingPage() {
  const router = useRouter();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    // Si ya está logueado, ir al dashboard
    if (Cookies.get("access_token")) {
      router.push("/dashboard");
      return;
    }
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [router]);

  return (
    <div style={{ fontFamily: "var(--font-sans)", color: "var(--text-primary)", overflowX: "hidden" }}>

      {/* ── NAV ─────────────────────────────────────────── */}
      <nav className={`landing-nav ${scrollY > 50 ? "scrolled" : ""}`}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div className="nav-brand-icon"><Icon name="music-note" size={18} color="#fff" /></div>
          <span className="nav-brand-name">
            Melody<span>Path</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <Link href="/login" className="btn-nav-outline">
            Iniciar sesión
          </Link>
          <Link href="/login" style={{
            padding: "8px 20px", borderRadius: "var(--radius-sm)",
            background: "var(--accent)", color: "#fff",
            textDecoration: "none", fontSize: "0.875rem", fontWeight: 600,
            boxShadow: "0 0 20px rgba(124,58,237,0.35)",
            transition: "var(--transition)",
          }}>
            Comenzar gratis →
          </Link>
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="landing-hero">
        {/* Orbs */}
        <div className="landing-orb-1" />
        <div className="landing-orb-2" />
        <div className="landing-orb-3" />

        {/* Floating notes */}
        {NOTES.map((n, i) => (
          <span key={i} style={{
            position: "absolute",
            fontSize: `${0.8 + (i % 3) * 0.4}rem`,
            opacity: 0.07,
            left: `${(i * 13 + 5) % 90}%`,
            top: `${(i * 19 + 8) % 80 + 10}%`,
            animation: `floatNote ${12 + i * 2}s linear infinite`,
            animationDelay: `${i * 1.5}s`,
            pointerEvents: "none",
          }}><Icon name={n} size={16 + (i % 3) * 8} /></span>
        ))}

        {/* Badge */}
        <div className="landing-badge">
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10b981", display: "inline-block", animation: "pulse 2s infinite" }} />
          Sistema Inteligente de Aprendizaje Musical
        </div>

        <h1 className="landing-h1">
          Aprende música con{" "}
          <span style={{ background: "linear-gradient(135deg,#7c3aed,#06b6d4,#10b981)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Inteligencia Artificial
          </span>
        </h1>

        <p className="landing-subtitle">
          Piano, guitarra, batería y canto. Una IA que detecta tus notas en tiempo real,
          analiza tu postura y crea un plan de aprendizaje único para ti.
        </p>

        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", justifyContent: "center", marginBottom: "60px" }}>
          <Link href="/login" className="landing-btn-primary">
            <Icon name="rocket" size={18} /> Empezar gratis ahora
          </Link>
          <a href="#features" className="landing-btn-secondary">
            Ver características ↓
          </a>
        </div>

        {/* Stats bar */}
        <div className="landing-stats-bar">
          {STATS.map((s, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{
                fontFamily: "var(--font-display)", fontSize: "1.8rem",
                fontWeight: 900, background: "linear-gradient(135deg,#a78bfa,#67e8f9)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              }}>{s.value}</div>
              <div style={{ fontSize: "0.78rem", color: "#6b6890", marginTop: "2px" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── INSTRUMENTS ─────────────────────────────────── */}
      <section className="landing-section-instruments">
        <p style={{ fontSize: "0.75rem", letterSpacing: "2px", textTransform: "uppercase", color: "#7c3aed", fontWeight: 600, marginBottom: "12px" }}>Instrumentos disponibles</p>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.8rem,4vw,3rem)", fontWeight: 800, marginBottom: "16px" }}>
          4 instrumentos, <span style={{ color: "#a78bfa" }}>una sola app</span>
        </h2>
        <p style={{ color: "#8a86b8", maxWidth: "500px", margin: "0 auto 60px", lineHeight: 1.7 }}>
          Lecciones progresivas de principiante a avanzado, con evaluaciones diagnósticas personalizadas para cada instrumento.
        </p>
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
          gap: "20px", maxWidth: "900px", margin: "0 auto",
        }}>
          {INSTRUMENTS.map((ins, i) => (
            <div key={i} className="instrument-card" style={{ "--ins-color": ins.color } as React.CSSProperties}>
              <div style={{ position: "absolute", top: 0, right: 0, width: "120px", height: "120px", borderRadius: "50%", background: `radial-gradient(circle,${ins.color}15,transparent 70%)`, transform: "translate(30px,-30px)" }} />
              <div style={{ fontSize: "3rem", marginBottom: "14px" }}><Icon name={ins.icon} size={48} color={ins.color} /></div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 700, marginBottom: "6px" }}>{ins.name}</div>
              <div style={{ fontSize: "0.8rem", color: ins.color, fontWeight: 600 }}>{ins.lessons} lecciones</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────── */}
      <section id="features" className="landing-section-features">
        <div style={{ textAlign: "center", marginBottom: "60px" }}>
          <p style={{ fontSize: "0.75rem", letterSpacing: "2px", textTransform: "uppercase", color: "#7c3aed", fontWeight: 600, marginBottom: "12px" }}>Tecnología de vanguardia</p>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.8rem,4vw,3rem)", fontWeight: 800, marginBottom: "16px" }}>
            Por qué MelodyPath es <span style={{ color: "#a78bfa" }}>diferente</span>
          </h2>
          <p style={{ color: "#8a86b8", maxWidth: "500px", margin: "0 auto", lineHeight: 1.7 }}>
            Combinamos IA generativa, análisis de audio en tiempo real y visión artificial en una sola plataforma.
          </p>
        </div>
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))",
          gap: "20px", maxWidth: "1000px", margin: "0 auto",
        }}>
          {FEATURES.map((f, i) => (
            <div key={i} className="feature-card" style={{ "--f-color": f.color } as React.CSSProperties}>
              <div style={{
                width: "48px", height: "48px", borderRadius: "12px",
                background: f.color + "20", border: `1px solid ${f.color}30`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.4rem", marginBottom: "16px",
              }}><Icon name={f.icon} size={24} color={f.color} /></div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.05rem", fontWeight: 700, marginBottom: "8px", color: "#f1f0ff" }}>{f.title}</h3>
              <p style={{ fontSize: "0.86rem", color: "#8a86b8", lineHeight: 1.7, margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FLOW ─────────────────────────────────────────── */}
      <section className="landing-section-flow">
        <p style={{ fontSize: "0.75rem", letterSpacing: "2px", textTransform: "uppercase", color: "#06b6d4", fontWeight: 600, marginBottom: "12px" }}>Flujo de aprendizaje</p>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.8rem,4vw,3rem)", fontWeight: 800, marginBottom: "60px" }}>
          Cómo funciona
        </h2>
        <div style={{
          display: "flex", gap: "0", flexWrap: "wrap", justifyContent: "center",
          maxWidth: "900px", margin: "0 auto",
        }}>
          {[
            { step: "1", icon: "graphic-eq", title: "Elige instrumento", desc: "Piano, guitarra, batería o canto" },
            { step: "2", icon: "clipboard", title: "Evaluación IA", desc: "Detecta tu nivel real automáticamente" },
            { step: "3", icon: "ai", title: "Plan personalizado", desc: "Claude genera tu ruta única" },
            { step: "4", icon: "mic", title: "Practica con IA", desc: "Feedback en tiempo real de cada nota" },
            { step: "5", icon: "trophy", title: "Sube de nivel", desc: "XP, insignias y retos diarios" },
          ].map((s, i, arr) => (
            <div key={i} style={{ display: "flex", alignItems: "center" }}>
              <div style={{
                display: "flex", flexDirection: "column", alignItems: "center",
                padding: "24px 20px", minWidth: "140px",
              }}>
                <div style={{
                  width: "60px", height: "60px", borderRadius: "50%",
                  background: "linear-gradient(135deg,#7c3aed20,#06b6d420)",
                  border: "2px solid #7c3aed40",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "1.6rem", marginBottom: "10px",
                  position: "relative",
                }}>
                  <Icon name={s.icon} size={28} color="#a78bfa" />
                  <span style={{
                    position: "absolute", top: "-4px", right: "-4px",
                    width: "20px", height: "20px", borderRadius: "50%",
                    background: "#7c3aed", fontSize: "0.65rem",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 900, color: "#fff",
                  }}>{s.step}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: "0.9rem", marginBottom: "4px" }}>{s.title}</div>
                <div style={{ fontSize: "0.75rem", color: "#8a86b8", lineHeight: 1.5 }}>{s.desc}</div>
              </div>
              {i < arr.length - 1 && (
                <div style={{ fontSize: "1.2rem", color: "#7c3aed40", flexShrink: 0, padding: "0 4px" }}>→</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────── */}
      <section className="landing-section-cta">
        <div className="landing-orb-3" style={{ opacity: 0.5 }} />
        <h2 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(2rem,5vw,3.5rem)",
          fontWeight: 900, margin: "20px 0",
          position: "relative", zIndex: 1,
        }}>
          ¿Listo para empezar tu <br />
          <span style={{ background: "linear-gradient(135deg,#a78bfa,#67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>viaje musical?</span>
        </h2>
        <p style={{ color: "#8a86b8", fontSize: "1.1rem", marginBottom: "40px", position: "relative", zIndex: 1 }}>
          Únete a MelodyPath. Es gratis para empezar.
        </p>
        <Link href="/login" className="landing-btn-primary" style={{ position: "relative", zIndex: 1 }}>
          <Icon name="music-note" size={20} /> Comenzar ahora — es gratis
        </Link>
        <p style={{ color: "#4a4870", fontSize: "0.8rem", marginTop: "16px", position: "relative", zIndex: 1 }}>
          Universidad Autónoma Gabriel René Moreno · Ingeniería de Software I · 2026
        </p>
      </section>

      {/* ── FOOTER ──────────────────────────────────────── */}
      <footer className="landing-footer">
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div className="nav-brand-icon" style={{ width: 28, height: 28, fontSize: "0.9rem" }}><Icon name="music-note" size={16} color="#fff" /></div>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.95rem" }}>MelodyPath</span>
        </div>
        <p style={{ color: "#4a4870", fontSize: "0.8rem", margin: 0 }}>
          Grupo 3 · Luis Fernando, Claudia, Diana, Fabian, Evelin · ING. SW I 2026
        </p>
        <div style={{ display: "flex", gap: "16px" }}>
          <Link href="/login" style={{ color: "#6b6890", fontSize: "0.8rem", textDecoration: "none" }}>Iniciar sesión</Link>
          <Link href="/login" style={{ color: "#7c3aed", fontSize: "0.8rem", textDecoration: "none", fontWeight: 600 }}>Registrarse →</Link>
        </div>
      </footer>
    </div>
  );
}
