"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";
import Icon from "@/components/Icon";
import "./landing.css";

const FEATURES = [
  {
    icon: "cpu",
    title: "IA Adaptativa",
    desc: "Analiza tu progreso y genera una ruta de aprendizaje única para ti. No hay dos usuarios con el mismo plan.",
  },
  {
    icon: "mic",
    title: "Reconocimiento de Tonos",
    desc: "Toca en tu instrumento real. La app detecta cada nota en tiempo real usando Web Audio API.",
  },
  {
    icon: "hand",
    title: "Visión Artificial",
    desc: "Analiza la postura de tus manos y te avisa si necesitas corregir la posición.",
  },
  {
    icon: "gamepad",
    title: "Gamificación",
    desc: "XP, niveles, rachas diarias, insignias y retos semanales. Aprender música nunca fue tan adictivo.",
  },
  {
    icon: "clipboard",
    title: "Evaluación Diagnóstica",
    desc: "Una prueba inicial descubre tus fortalezas y debilidades reales. Sin preguntarte '¿eres principiante?'.",
  },
  {
    icon: "group",
    title: "Comunidad",
    desc: "Rankings semanales, grupos por instrumento y feed de logros compartidos con otros músicos.",
  },
];

const INSTRUMENTS = [
  { icon: "piano", name: "Piano", lessons: 10 },
  { icon: "graphic-eq", name: "Guitarra", lessons: 9 },
  { icon: "drums", name: "Batería", lessons: 7 },
  { icon: "mic", name: "Canto", lessons: 7 },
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
          <Link href="/login" className="btn btn-primary" style={{ fontSize: "0.875rem" }}>
            Comenzar gratis →
          </Link>
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="landing-hero">
        <div className="landing-orb-1" />
        <div className="landing-orb-2" />
        <div className="landing-orb-3" />

        {NOTES.map((n, i) => (
          <span key={i} style={{
            position: "absolute",
            fontSize: `${0.8 + (i % 3) * 0.4}rem`,
            opacity: 0.05,
            left: `${(i * 13 + 5) % 90}%`,
            top: `${(i * 19 + 8) % 80 + 10}%`,
            animation: `floatNote ${12 + i * 2}s linear infinite`,
            animationDelay: `${i * 1.5}s`,
            pointerEvents: "none",
          }}><Icon name={n} size={16 + (i % 3) * 8} /></span>
        ))}

        <div className="landing-badge">
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--green)", display: "inline-block", animation: "pulse 2s infinite" }} />
          Sistema Inteligente de Aprendizaje Musical
        </div>

        <h1 className="landing-h1">
          Aprende música con{" "}
          <span style={{ color: "var(--text-primary)" }}>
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

        <div className="landing-stats-bar">
          {STATS.map((s, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div className="landing-stat-value">{s.value}</div>
              <div className="landing-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── INSTRUMENTS ─────────────────────────────────── */}
      <section className="landing-section-instruments">
        <p className="landing-eyebrow">Instrumentos disponibles</p>
        <h2 className="landing-h2">
          4 instrumentos, <span style={{ color: "var(--text-secondary)" }}>una sola app</span>
        </h2>
        <p className="landing-section-sub">
          Lecciones progresivas de principiante a avanzado, con evaluaciones diagnósticas personalizadas para cada instrumento.
        </p>
        <div className="landing-instrument-grid">
          {INSTRUMENTS.map((ins, i) => (
            <div key={i} className="instrument-card">
              <div style={{ marginBottom: "16px" }}><Icon name={ins.icon} size={40} color="var(--text-primary)" /></div>
              <div className="instrument-name">{ins.name}</div>
              <div className="instrument-lessons">{ins.lessons} lecciones</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────── */}
      <section id="features" className="landing-section-features">
        <div style={{ textAlign: "center", marginBottom: "60px" }}>
          <p className="landing-eyebrow">Tecnología de vanguardia</p>
          <h2 className="landing-h2">
            Por qué MelodyPath es <span style={{ color: "var(--text-secondary)" }}>diferente</span>
          </h2>
          <p className="landing-section-sub">
            Combinamos IA generativa, análisis de audio en tiempo real y visión artificial en una sola plataforma.
          </p>
        </div>
        <div className="landing-feature-grid">
          {FEATURES.map((f, i) => (
            <div key={i} className="feature-card">
              <div className="feature-icon-box">
                <Icon name={f.icon} size={22} color="var(--text-primary)" />
              </div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FLOW ─────────────────────────────────────────── */}
      <section className="landing-section-flow">
        <p className="landing-eyebrow">Flujo de aprendizaje</p>
        <h2 className="landing-h2" style={{ marginBottom: "60px" }}>
          Cómo funciona
        </h2>
        <div className="landing-flow-grid">
          {[
            { step: "1", icon: "graphic-eq", title: "Elige instrumento", desc: "Piano, guitarra, batería o canto" },
            { step: "2", icon: "clipboard", title: "Evaluación IA", desc: "Detecta tu nivel real automáticamente" },
            { step: "3", icon: "cpu", title: "Plan personalizado", desc: "Generamos tu ruta única" },
            { step: "4", icon: "mic", title: "Practica con IA", desc: "Feedback en tiempo real de cada nota" },
            { step: "5", icon: "trophy", title: "Sube de nivel", desc: "XP, insignias y retos diarios" },
          ].map((s, i, arr) => (
            <div key={i} className="landing-flow-step-wrapper">
              <div className="landing-flow-step">
                <div className="landing-flow-icon">
                  <Icon name={s.icon} size={26} color="var(--text-primary)" />
                  <span className="landing-flow-step-num">{s.step}</span>
                </div>
                <div className="landing-flow-title">{s.title}</div>
                <div className="landing-flow-desc">{s.desc}</div>
              </div>
              {i < arr.length - 1 && (
                <div className="landing-flow-arrow">→</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────── */}
      <section className="landing-section-cta">
        <div className="landing-orb-3" style={{ opacity: 0.5 }} />
        <h2 className="landing-cta-title">
          ¿Listo para empezar tu <br />
          <span style={{ color: "var(--text-primary)" }}>viaje musical?</span>
        </h2>
        <p className="landing-cta-sub">
          Únete a MelodyPath. Es gratis para empezar.
        </p>
        <Link href="/login" className="landing-btn-primary" style={{ position: "relative", zIndex: 1 }}>
          <Icon name="music-note" size={20} /> Comenzar ahora — es gratis
        </Link>
        <p className="landing-cta-footer">
          Universidad Autónoma Gabriel René Moreno · Ingeniería de Software I · 2026
        </p>
      </section>

      {/* ── FOOTER ──────────────────────────────────────── */}
      <footer className="landing-footer">
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div className="nav-brand-icon" style={{ width: 28, height: 28, fontSize: "0.9rem" }}><Icon name="music-note" size={16} color="#fff" /></div>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.95rem" }}>MelodyPath</span>
        </div>
        <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", margin: 0 }}>
          Grupo 3 · Luis Fernando, Claudia, Diana, Fabian, Evelin · ING. SW I 2026
        </p>
        <div style={{ display: "flex", gap: "16px" }}>
          <Link href="/login" style={{ color: "var(--text-secondary)", fontSize: "0.8rem", textDecoration: "none" }}>Iniciar sesión</Link>
          <Link href="/login" style={{ color: "var(--text-primary)", fontSize: "0.8rem", textDecoration: "none", fontWeight: 600 }}>Registrarse →</Link>
        </div>
      </footer>
    </div>
  );
}
