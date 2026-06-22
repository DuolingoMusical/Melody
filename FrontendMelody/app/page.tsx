"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";
import Icon from "@/components/Icon";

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
  }, []);

  return (
    <div style={{ fontFamily: "var(--font-sans)", color: "var(--text-primary)", overflowX: "hidden" }}>

      {/* ── NAV ─────────────────────────────────────────── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        backdropFilter: "blur(20px)",
        background: scrollY > 50 ? "rgba(10,10,24,0.95)" : "transparent",
        borderBottom: scrollY > 50 ? "1px solid var(--border)" : "none",
        transition: "all 0.3s ease",
        padding: "0 40px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: "64px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "36px", height: "36px",
            background: "linear-gradient(135deg,#7c3aed,#06b6d4)",
            borderRadius: "10px", display: "flex", alignItems: "center",
            justifyContent: "center", fontSize: "1.1rem",
            boxShadow: "0 0 20px rgba(124,58,237,0.4)",
          }}><Icon name="music-note" size={18} color="#fff" /></div>
          <span style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 800 }}>
            Melody<span style={{ background: "linear-gradient(135deg,#7c3aed,#06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Path</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <Link href="/login" style={{
            padding: "8px 20px", borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border)", color: "var(--text-secondary)",
            textDecoration: "none", fontSize: "0.875rem", transition: "var(--transition)",
          }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent-light)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
          >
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
      <section style={{
        minHeight: "100vh",
        background: "linear-gradient(145deg,#050510,#0f0528,#050e1f)",
        display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", textAlign: "center",
        padding: "120px 24px 80px",
        position: "relative", overflow: "hidden",
      }}>
        {/* Orbs */}
        <div style={{ position: "absolute", top: "10%", left: "10%", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle,rgba(124,58,237,0.18),transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "10%", right: "10%", width: "400px", height: "400px", borderRadius: "50%", background: "radial-gradient(circle,rgba(6,182,212,0.12),transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "800px", height: "800px", borderRadius: "50%", background: "radial-gradient(circle,rgba(124,58,237,0.06),transparent 60%)", pointerEvents: "none" }} />

        {/* Floating notes */}
        {NOTES.map((n, i) => (
          <span key={i} style={{
            position: "absolute",
            fontSize: `${0.8 + (i % 3) * 0.4}rem`,
            opacity: 0.07,
            left: `${(i * 13 + 5) % 90}%`,
            top: `${(i * 19 + 8) % 80 + 10}%`,
            animation: `float ${12 + i * 2}s ease-in-out infinite`,
            animationDelay: `${i * 1.5}s`,
            pointerEvents: "none",
          }}><Icon name={n} size={16 + (i % 3) * 8} /></span>
        ))}

        {/* Badge */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "8px",
          padding: "6px 16px", borderRadius: "999px",
          border: "1px solid rgba(124,58,237,0.4)",
          background: "rgba(124,58,237,0.1)",
          fontSize: "0.8rem", color: "#a78bfa",
          marginBottom: "28px", fontWeight: 600,
        }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10b981", display: "inline-block", animation: "pulse 2s infinite" }} />
          Sistema Inteligente de Aprendizaje Musical
        </div>

        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(2.5rem, 6vw, 5rem)",
          fontWeight: 900, lineHeight: 1.1,
          marginBottom: "24px", maxWidth: "800px",
        }}>
          Aprende música con{" "}
          <span style={{ background: "linear-gradient(135deg,#7c3aed,#06b6d4,#10b981)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Inteligencia Artificial
          </span>
        </h1>

        <p style={{
          fontSize: "clamp(1rem,2vw,1.2rem)",
          color: "#8a86b8", lineHeight: 1.8,
          maxWidth: "560px", marginBottom: "40px",
        }}>
          Piano, guitarra, batería y canto. Una IA que detecta tus notas en tiempo real,
          analiza tu postura y crea un plan de aprendizaje único para ti.
        </p>

        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", justifyContent: "center", marginBottom: "60px" }}>
          <Link href="/login" style={{
            padding: "14px 32px", borderRadius: "var(--radius-sm)",
            background: "linear-gradient(135deg,#7c3aed,#5b21b6)",
            color: "#fff", textDecoration: "none",
            fontWeight: 700, fontSize: "1rem",
            boxShadow: "0 0 40px rgba(124,58,237,0.45)",
            transition: "var(--transition)",
          }}>
            <Icon name="rocket" size={18} /> Empezar gratis ahora
          </Link>
          <a href="#features" style={{
            padding: "14px 32px", borderRadius: "var(--radius-sm)",
            border: "1px solid rgba(255,255,255,0.15)",
            color: "#c4c0e0", textDecoration: "none",
            fontWeight: 500, fontSize: "1rem",
            backdropFilter: "blur(10px)",
            background: "rgba(255,255,255,0.04)",
          }}>
            Ver características ↓
          </a>
        </div>

        {/* Stats bar */}
        <div style={{
          display: "flex", gap: "40px", flexWrap: "wrap", justifyContent: "center",
          padding: "24px 48px", borderRadius: "var(--radius)",
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)",
          backdropFilter: "blur(20px)",
        }}>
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
      <section style={{
        padding: "100px 24px",
        background: "linear-gradient(180deg,#050510,#090918)",
        textAlign: "center",
      }}>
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
            <div key={i} style={{
              padding: "36px 24px", borderRadius: "var(--radius)",
              background: "var(--bg-card)",
              border: `1px solid ${ins.color}30`,
              transition: "var(--transition)", cursor: "default",
              position: "relative", overflow: "hidden",
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-6px)";
                e.currentTarget.style.boxShadow = `0 20px 60px ${ins.color}25`;
                e.currentTarget.style.borderColor = `${ins.color}60`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "";
                e.currentTarget.style.boxShadow = "";
                e.currentTarget.style.borderColor = `${ins.color}30`;
              }}
            >
              <div style={{ position: "absolute", top: 0, right: 0, width: "120px", height: "120px", borderRadius: "50%", background: `radial-gradient(circle,${ins.color}15,transparent 70%)`, transform: "translate(30px,-30px)" }} />
              <div style={{ fontSize: "3rem", marginBottom: "14px" }}><Icon name={ins.icon} size={48} color={ins.color} /></div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", fontWeight: 700, marginBottom: "6px" }}>{ins.name}</div>
              <div style={{ fontSize: "0.8rem", color: ins.color, fontWeight: 600 }}>{ins.lessons} lecciones</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────── */}
      <section id="features" style={{
        padding: "100px 24px",
        background: "#090918",
      }}>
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
            <div key={i} style={{
              padding: "28px", borderRadius: "var(--radius)",
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              transition: "var(--transition)",
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = f.color + "50";
                e.currentTarget.style.transform = "translateY(-4px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border)";
                e.currentTarget.style.transform = "";
              }}
            >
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
      <section style={{
        padding: "100px 24px",
        background: "linear-gradient(180deg,#090918,#050510)",
        textAlign: "center",
      }}>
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
      <section style={{
        padding: "100px 24px",
        background: "linear-gradient(135deg,#1a0a3a,#0a1a2e,#050510)",
        textAlign: "center", position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "600px", height: "600px", borderRadius: "50%", background: "radial-gradient(circle,rgba(124,58,237,0.12),transparent 60%)", pointerEvents: "none" }} />
        <h2 style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(2rem,5vw,3.5rem)",
          fontWeight: 900, marginBottom: "20px",
          position: "relative", zIndex: 1,
        }}>
          ¿Listo para empezar tu <br />
          <span style={{ background: "linear-gradient(135deg,#a78bfa,#67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>viaje musical?</span>
        </h2>
        <p style={{ color: "#8a86b8", fontSize: "1.1rem", marginBottom: "40px", position: "relative", zIndex: 1 }}>
          Únete a MelodyPath. Es gratis para empezar.
        </p>
        <Link href="/login" style={{
          display: "inline-block",
          padding: "16px 48px", borderRadius: "var(--radius-sm)",
          background: "linear-gradient(135deg,#7c3aed,#5b21b6)",
          color: "#fff", textDecoration: "none",
          fontWeight: 700, fontSize: "1.1rem",
          boxShadow: "0 0 60px rgba(124,58,237,0.5)",
          position: "relative", zIndex: 1,
          transition: "var(--transition)",
        }}>
          <Icon name="music-note" size={20} /> Comenzar ahora — es gratis
        </Link>
        <p style={{ color: "#4a4870", fontSize: "0.8rem", marginTop: "16px", position: "relative", zIndex: 1 }}>
          Universidad Autónoma Gabriel René Moreno · Ingeniería de Software I · 2026
        </p>
      </section>

      {/* ── FOOTER ──────────────────────────────────────── */}
      <footer style={{
        padding: "32px 40px",
        background: "#030308",
        borderTop: "1px solid var(--border)",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: "12px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "28px", height: "28px", background: "linear-gradient(135deg,#7c3aed,#06b6d4)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.9rem" }}><Icon name="music-note" size={16} color="#fff" /></div>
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

      <style>{`
        @keyframes float { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-15px) rotate(5deg)} }
        @keyframes pulse { 0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(16,185,129,0.4)} 50%{opacity:0.7;box-shadow:0 0 0 6px rgba(16,185,129,0)} }
        html { scroll-behavior: smooth; }
      `}</style>
    </div>
  );
}
