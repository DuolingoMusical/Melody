"use client";
import React from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import {
  FiTrendingUp,
  FiAward,
  FiStar,
  FiZap,
  FiCheckCircle,
  FiBook,
  FiTarget,
  FiUsers,
} from "react-icons/fi";
import { Icon } from "../../../components/Icon";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { progressAPI, apiFetch } from "../../../lib/api";

interface ProgressSectionProps {
  stats: any;
  user: any;
  ranking: any[];
  badges: any[];
  xpCount: number;
  streakCount: number;
  lessonsCount: number;
  accuracyCount: number;
  Sk: (props: { w?: string; h?: string; mb?: string; r?: string }) => JSX.Element;
}

// CertificatesGrid sub-component — kept here since it's only used by ProgressSection
const CertificatesGrid = ({
  Sk,
}: {
  Sk: (props: { w?: string; h?: string; mb?: string; r?: string }) => JSX.Element;
}) => {
  const [certs, setCerts] = React.useState<any[]>([]);
  const [certsLoading, setCertsLoading] = React.useState(true);

  React.useEffect(() => {
    apiFetch("/progress/certificates/")
      .then((r) => r.json())
      .then((data) => {
        setCerts(Array.isArray(data) ? data : []);
        setCertsLoading(false);
      })
      .catch(() => setCertsLoading(false));
  }, []);

  const downloadCert = async (instrument: string, level: string) => {
    try {
      const res = await apiFetch(
        `/progress/certificate/?instrument=${encodeURIComponent(
          instrument
        )}&level=${level}`
      );
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.detail || "No puedes descargar este certificado aun");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `certificado_${instrument}_${level}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Certificado descargado");
    } catch {
      toast.error("Error al generar el certificado");
    }
  };

  if (certsLoading)
    return (
      <div className="card mt-4">
        <Sk h="100px" />
      </div>
    );
  if (certs.length === 0) return null;

  return (
    <div
      className="card mt-4 fade-in-up"
      style={{ border: "1px solid rgba(124,58,237,0.2)" }}
    >
      <h3
        className="section-title mb-3"
        style={{ display: "flex", alignItems: "center", gap: "8px" }}
      >
        <FiAward size={16} />
        Certificados por Nivel
      </h3>
      <p
        style={{
          fontSize: "0.78rem",
          color: "var(--text-muted)",
          marginBottom: "14px",
        }}
      >
        Completa todas las lecciones de un nivel para desbloquear su
        certificado.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))",
          gap: "10px",
        }}
      >
        {certs.map((c: any, i: number) => {
          const color =
            c.level === "beginner"
              ? "#10b981"
              : c.level === "intermediate"
              ? "#f59e0b"
              : "#ef4444";
          const pct =
            c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0;
          return (
            <div
              key={i}
              style={{
                padding: "14px",
                borderRadius: "var(--radius-sm)",
                background: c.unlocked ? `${color}10` : "var(--bg-secondary)",
                border: `1px solid ${c.unlocked ? color : "var(--border)"}`,
                opacity: c.unlocked ? 1 : 0.7,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "8px",
                }}
              >
                <span style={{ fontSize: "1.3rem" }}>
                  {c.unlocked ? <Icon name="book" size={20}/> : <Icon name="lock" size={20}/>}
                </span>
                <div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      color: c.unlocked ? color : "var(--text-primary)",
                    }}
                  >
                    {c.instrument}
                  </div>
                  <div
                    style={{
                      fontSize: "0.65rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    {c.level_label}
                  </div>
                </div>
              </div>
              <div
                style={{
                  height: "6px",
                  background: "var(--bg-card)",
                  borderRadius: "99px",
                  overflow: "hidden",
                  marginBottom: "6px",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${pct}%`,
                    background: color,
                    borderRadius: "99px",
                    transition: "width 0.5s",
                  }}
                />
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontSize: "0.7rem",
                    color: "var(--text-muted)",
                  }}
                >
                  {c.completed}/{c.total} lecciones
                </span>
                {c.unlocked ? (
                  <button
                    className="btn btn-sm"
                    style={{
                      fontSize: "0.65rem",
                      padding: "3px 8px",
                      background: color,
                      color: "#fff",
                      border: "none",
                    }}
                    onClick={() => downloadCert(c.instrument, c.level)}
                  >
                    Descargar
                  </button>
                ) : (
                  <span
                    style={{
                      fontSize: "0.65rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    {pct}%
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ProgressSection = ({
  stats,
  user,
  ranking,
  badges,
  xpCount,
  streakCount,
  lessonsCount,
  accuracyCount,
  Sk,
}: ProgressSectionProps) => {
  const router = useRouter();
  const [historyData, setHistoryData] = React.useState<any[]>([]);
  const [reminders, setReminders] = React.useState<any[]>([]);
  const [showReminderForm, setShowReminderForm] = React.useState(false);
  const [reminderTime, setReminderTime] = React.useState("18:00");
  const [reminderDays, setReminderDays] = React.useState<number[]>([
    0, 1, 2, 3, 4, 5, 6,
  ]);
  const [reminderMsg, setReminderMsg] = React.useState(
    "¡Hora de practicar! 🎵"
  );
  const [editingReminder, setEditingReminder] = React.useState<number | null>(
    null
  );

  React.useEffect(() => {
    progressAPI
      .getHistory()
      .then((r) => setHistoryData(r.data?.results ?? r.data ?? []))
      .catch(() => toast.error("Error al cargar historial de progreso"));
    progressAPI
      .getReminders()
      .then((r) => setReminders(r.data?.results ?? r.data ?? []))
      .catch(() => toast.error("Error al cargar recordatorios"));
  }, []);

  const dayLabels = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const formatDate = (d: string) => {
    const dt = new Date(d + "T12:00:00");
    return dayLabels[dt.getDay()] + " " + dt.getDate();
  };

  const sorted = [...historyData]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-7);
  const xpChartData = sorted.map((r) => ({
    dia: formatDate(r.date),
    xp: r.xp_earned ?? 0,
  }));
  const lesChartData = sorted.map((r) => ({
    dia: formatDate(r.date),
    lecciones: r.lessons_completed ?? 0,
  }));

  const handleSaveReminder = async () => {
    try {
      if (editingReminder != null) {
        const res = await progressAPI.updateReminder(editingReminder, {
          time: reminderTime,
          days: reminderDays,
          message: reminderMsg,
        });
        setReminders((prev) =>
          prev.map((r) => (r.id === editingReminder ? res.data : r))
        );
      } else {
        const res = await progressAPI.createReminder({
          time: reminderTime,
          days: reminderDays,
          message: reminderMsg,
        });
        setReminders((prev) => [...prev, res.data]);
      }
      setShowReminderForm(false);
      setEditingReminder(null);
      setReminderTime("18:00");
      setReminderDays([0, 1, 2, 3, 4, 5, 6]);
      setReminderMsg("¡Hora de practicar! 🎵");
      toast.success(
        editingReminder != null
          ? "Recordatorio actualizado"
          : "Recordatorio creado"
      );
    } catch {
      toast.error("Error al guardar recordatorio");
    }
  };

  const handleDeleteReminder = async (id: number) => {
    try {
      await progressAPI.deleteReminder(id);
      setReminders((prev) => prev.filter((r) => r.id !== id));
      toast.success("Recordatorio eliminado");
    } catch {
      toast.error("Error al eliminar");
    }
  };

  const handleToggleReminder = async (r: any) => {
    try {
      const res = await progressAPI.updateReminder(r.id, {
        is_active: !r.is_active,
      });
      setReminders((prev) =>
        prev.map((x) => (x.id === r.id ? res.data : x))
      );
    } catch {
      toast.error("Error al cambiar estado");
    }
  };

  const startEdit = (r: any) => {
    setEditingReminder(r.id);
    setReminderTime(r.time?.slice(0, 5) ?? "18:00");
    setReminderDays(r.days ?? [0, 1, 2, 3, 4, 5, 6]);
    setReminderMsg(r.message ?? "");
    setShowReminderForm(true);
  };

  const DAY_NAMES = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const toggleDay = (d: number) =>
    setReminderDays((prev) =>
      prev.includes(d)
        ? prev.filter((x) => x !== d)
        : [...prev, d].sort()
    );

  const isPremium = !!user?.is_premium;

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
        <FiTrendingUp size={22} />
        Mi Progreso
      </h2>
      <p className="text-secondary mb-6">Tu evolución en MelodyPath.</p>
      {!stats ? (
        <div>
          <div className="stats-grid mb-6">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className={`stat-card fade-in-up delay-${(i % 6) + 1}`}
              >
                <Sk w="32px" h="32px" mb="10px" r="8px" />
                <Sk w="50%" h="26px" mb="8px" />
                <Sk w="35%" h="12px" />
              </div>
            ))}
          </div>
          <div className="card">
            <Sk h="200px" r="var(--radius-sm)" />
          </div>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            {[
              {
                icon: <FiAward size={18} color="#f59e0b" />,
                value: `Nivel ${stats.level}`,
                label: "Nivel actual",
              },
              {
                icon: <FiStar size={18} color="#f59e0b" />,
                value: xpCount,
                label: "XP total",
              },
              {
                icon: <FiZap size={18} color="#f97316" />,
                value: streakCount,
                label: "Racha (días)",
              },
              {
                icon: <FiCheckCircle size={18} color="#10b981" />,
                value: `${accuracyCount}%`,
                label: "Precisión",
              },
              {
                icon: <FiBook size={18} color="#60a5fa" />,
                value: lessonsCount,
                label: "Lecciones",
              },
              {
                icon: <FiTarget size={18} color="#a78bfa" />,
                value: stats.total_exercises,
                label: "Ejercicios",
              },
            ].map((s, i) => (
              <div
                key={i}
                className={`stat-card fade-in-up delay-${(i % 6) + 1}`}
              >
                <div className="stat-icon">{s.icon}</div>
                <div className="stat-value" style={{ fontSize: "1.4rem" }}>
                  {s.value}
                </div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>

          {/* XP Area Chart */}
          <div className="card mb-4 fade-in-up delay-3">
            <h3
              className="section-title mb-4"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <FiTrendingUp size={15} />
              Evolución XP — Últimos 7 días
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart
                data={xpChartData}
                margin={{ top: 5, right: 8, left: -15, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="xpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="#7c3aed"
                      stopOpacity={0.5}
                    />
                    <stop
                      offset="95%"
                      stopColor="#7c3aed"
                      stopOpacity={0.0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="dia"
                  tick={{
                    fill: "var(--text-muted)",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{
                    fill: "var(--text-muted)",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    borderRadius: "10px",
                    color: "var(--text-primary)",
                    fontSize: "0.82rem",
                  }}
                  labelStyle={{
                    color: "var(--text-secondary)",
                    marginBottom: "4px",
                  }}
                  formatter={(v: any) => [`${v} XP`, "XP"]}
                />
                <Area
                  type="monotone"
                  dataKey="xp"
                  stroke="#7c3aed"
                  strokeWidth={2.5}
                  fill="url(#xpGrad)"
                  dot={{ fill: "#9d5df0", strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: "#a78bfa" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Lecciones Bar Chart */}
          <div className="card mb-4 fade-in-up delay-4">
            <h3
              className="section-title mb-4"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <FiBook size={15} />
              Lecciones completadas — Últimos 7 días
            </h3>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart
                data={lesChartData}
                margin={{ top: 5, right: 8, left: -15, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="dia"
                  tick={{
                    fill: "var(--text-muted)",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{
                    fill: "var(--text-muted)",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    borderRadius: "10px",
                    color: "var(--text-primary)",
                    fontSize: "0.82rem",
                  }}
                  formatter={(v: any) => [`${v} lecciones`, "Lecciones"]}
                />
                <Bar
                  dataKey="lecciones"
                  fill="#06b6d4"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card fade-in-up delay-5">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "8px",
              }}
            >
              <span className="section-title">
                Progreso al siguiente nivel
              </span>
              <span className="text-muted text-xs">
                {stats.xp} / {stats.xp_next} XP
              </span>
            </div>
            <div className="progress-bar" style={{ height: "12px" }}>
              <div
                className="progress-fill"
                style={{ width: `${stats.xp_percent}%` }}
              />
            </div>
            <p className="text-xs text-muted mt-2">
              Nivel musical inicial:{" "}
              <strong>{stats.initial_level || "Sin evaluar"}</strong>
            </p>
          </div>

          {/* Análisis Avanzado — Premium */}
          {(() => {
            const communityAvg =
              ranking.length > 0
                ? Math.round(
                    ranking.reduce(
                      (s: number, r: any) => s + (r.xp || 0),
                      0
                    ) / ranking.length
                  )
                : null;
            const xpDiff =
              communityAvg !== null ? stats.xp - communityAvg : null;
            const dailyRate =
              stats.streak > 0 ? stats.xp / stats.streak : 0;
            const daysToNext =
              dailyRate > 0
                ? Math.max(
                    1,
                    Math.ceil((stats.xp_next - stats.xp) / dailyRate)
                  )
                : null;
            const intensity =
              stats.completed_lessons > 0
                ? (stats.total_exercises / stats.completed_lessons).toFixed(
                    1
                  )
                : "0";

            const Tiles = () => (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit,minmax(180px,1fr))",
                  gap: "12px",
                }}
              >
                <div className="stat-card">
                  <div className="stat-icon">
                    <FiUsers size={18} color="#a78bfa" />
                  </div>
                  <div
                    className="stat-value"
                    style={{ fontSize: "1.2rem" }}
                  >
                    {xpDiff === null
                      ? "—"
                      : `${xpDiff >= 0 ? "+" : ""}${xpDiff} XP`}
                  </div>
                  <div className="stat-label">
                    vs. promedio de la comunidad
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">
                    <FiTrendingUp size={18} color="#06b6d4" />
                  </div>
                  <div
                    className="stat-value"
                    style={{ fontSize: "1.2rem" }}
                  >
                    {daysToNext ? `~${daysToNext} días` : "—"}
                  </div>
                  <div className="stat-label">
                    estimado para el Nivel {stats.level + 1}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">
                    <FiTarget size={18} color="#f59e0b" />
                  </div>
                  <div
                    className="stat-value"
                    style={{ fontSize: "1.2rem" }}
                  >
                    {intensity}
                  </div>
                  <div className="stat-label">
                    ejercicios por lección (intensidad)
                  </div>
                </div>
              </div>
            );

            return (
              <div
                className="card fade-in-up delay-5"
                style={{
                  marginTop: "16px",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <h3
                  className="section-title mb-3"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <Icon name="chart" size={18}/> Análisis Avanzado{" "}
                  {!isPremium && (
                    <span
                      className="badge badge-gold"
                      style={{ fontSize: "0.6rem" }}
                    >
                      <Icon name="star" size={12}/> Premium
                    </span>
                  )}
                </h3>
                <div
                  style={{
                    filter: isPremium ? "none" : "blur(5px)",
                    pointerEvents: isPremium ? "auto" : "none",
                    userSelect: isPremium ? "auto" : "none",
                  }}
                >
                  <Tiles />
                </div>
                {!isPremium && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      top: "38px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "10px",
                      background: "rgba(10,10,20,0.45)",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.85rem",
                        fontWeight: 700,
                        color: "#fff",
                      }}
                    >
                      <Icon name="lock" size={16}/> Desbloquea el análisis avanzado
                    </span>
                    <button
                      className="btn btn-sm"
                      style={{
                        background:
                          "linear-gradient(135deg,#f59e0b,#d97706)",
                        color: "#fff",
                        border: "none",
                      }}
                      onClick={() => router.push("/premium")}
                    >
                      <Icon name="star" size={14}/> Hazte Premium
                    </button>
                  </div>
                )}
                <p className="text-xs text-muted mt-2">
                  Estimaciones basadas en tu actividad reciente — no son
                  una garantía exacta.
                </p>
              </div>
            );
          })()}

          {/* Certificate download */}
          <div
            className="card fade-in-up delay-5"
            style={{
              marginTop: "16px",
              border: "1px solid rgba(124,58,237,0.3)",
              background: "rgba(88,28,135,0.1)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <span style={{ fontSize: "2rem" }}><Icon name="book" size={32}/></span>
                <div>
                  <h3
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "1rem",
                      margin: 0,
                      color: "var(--accent-light)",
                    }}
                  >
                    Documentos de Progreso
                  </h3>
                  <p
                    style={{
                      fontSize: "0.78rem",
                      color: "var(--text-muted)",
                      margin: "2px 0 0",
                    }}
                  >
                    Reporte completo con gráficas o certificado oficial
                    firmado.
                  </p>
                </div>
              </div>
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
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                  onClick={() => {
                    const instrEmoji =
                      (user?.instrument_emoji as string | null) || "🎵";
                    const instrName =
                      (user?.instrument_name as string | null) ||
                      "Sin instrumento";
                    const today = new Date().toLocaleDateString("es-ES", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    });
                    const levelLabel =
                      stats?.initial_level === "beginner"
                        ? "Principiante"
                        : stats?.initial_level === "intermediate"
                        ? "Intermedio"
                        : stats?.initial_level === "advanced"
                        ? "Avanzado"
                        : "Sin evaluar";
                    const barData = xpChartData.length
                      ? xpChartData
                      : [{ dia: "Hoy", xp: stats?.xp || 0 }];
                    const maxXp = Math.max(
                      ...barData.map((d: any) => d.xp),
                      1
                    );
                    const bars = barData
                      .map((d: any, i: number) => {
                        const h = Math.max(
                          4,
                          Math.round((d.xp / maxXp) * 80)
                        );
                        return `<g>
                          <rect x="${i * 44 + 6}" y="${
                          90 - h
                        }" width="32" height="${h}" rx="4" fill="#7c3aed"/>
                          <text x="${
                            i * 44 + 22
                          }" y="100" text-anchor="middle" font-size="9" fill="#9490b5">${
                          d.dia
                        }</text>
                          <text x="${i * 44 + 22}" y="${
                          90 - h - 4
                        }" text-anchor="middle" font-size="8" fill="#a78bfa">${
                          d.xp
                        }</text>
                        </g>`;
                      })
                      .join("");
                    const svgW = barData.length * 44 + 12;
                    const chartSvg = `<svg width="${svgW}" height="110" xmlns="http://www.w3.org/2000/svg">${bars}</svg>`;
                    const earnedBadges = badges
                      .filter((b: any) => b.earned)
                      .slice(0, 6);
                    const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><title>Reporte MelodyPath — ${
                      user?.name || "Usuario"
                    }</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Segoe UI',Arial,sans-serif;background:#f8f7ff;color:#1a1a2e;padding:32px;max-width:800px;margin:0 auto}
h1{font-size:2rem;color:#7c3aed;margin-bottom:4px}
.subtitle{color:#6a6490;font-size:0.9rem;margin-bottom:28px}
.header{display:flex;align-items:center;gap:16px;padding:20px 24px;background:linear-gradient(135deg,#7c3aed15,#06b6d415);border:1px solid #7c3aed40;border-radius:12px;margin-bottom:24px}
.logo{width:56px;height:56px;background:linear-gradient(135deg,#7c3aed,#06b6d4);border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:1.8rem}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:24px}
.stat{background:#fff;border:1px solid #e8e5ff;border-radius:10px;padding:14px 16px;text-align:center}
.stat-val{font-size:1.6rem;font-weight:800;color:#7c3aed}
.stat-lbl{font-size:0.68rem;color:#9490b5;text-transform:uppercase;letter-spacing:.5px;margin-top:3px}
.section{margin-bottom:20px}
.section h2{font-size:1rem;color:#7c3aed;border-bottom:2px solid #7c3aed30;padding-bottom:6px;margin-bottom:12px}
.badge-row{display:flex;flex-wrap:wrap;gap:8px}
.badge{background:#f3f0ff;border:1px solid #7c3aed40;border-radius:8px;padding:6px 10px;font-size:0.78rem;display:flex;gap:5px;align-items:center}
.footer{text-align:center;color:#9490b5;font-size:0.72rem;margin-top:28px;border-top:1px solid #e8e5ff;padding-top:16px}
.highlight{color:#7c3aed;font-weight:700}
@media print{body{padding:16px}button{display:none}}
</style></head>
<body>
<div class="header">
  <div class="logo">🎵</div>
  <div>
    <h1>MelodyPath</h1>
    <div class="subtitle">Reporte de Progreso Musical · ${today}</div>
  </div>
</div>
<div class="section">
  <h2>👤 Perfil del Estudiante</h2>
  <p><strong>Nombre:</strong> ${
    user?.name || "—"
  } &nbsp;|&nbsp; <strong>Instrumento:</strong> ${instrEmoji} ${instrName} &nbsp;|&nbsp; <strong>Nivel inicial:</strong> ${levelLabel}</p>
</div>
<div class="grid">
  <div class="stat"><div class="stat-val">Nv.${
    stats?.level || 1
  }</div><div class="stat-lbl">Nivel actual</div></div>
  <div class="stat"><div class="stat-val">${
    stats?.xp || 0
  }</div><div class="stat-lbl">XP Total</div></div>
  <div class="stat"><div class="stat-val">${
    stats?.streak || 0
  }</div><div class="stat-lbl">Racha (días)</div></div>
  <div class="stat"><div class="stat-val">${
    stats?.accuracy_percent || 0
  }%</div><div class="stat-lbl">Precisión</div></div>
  <div class="stat"><div class="stat-val">${
    stats?.completed_lessons || 0
  }</div><div class="stat-lbl">Lecciones</div></div>
  <div class="stat"><div class="stat-val">${
    stats?.total_exercises || 0
  }</div><div class="stat-lbl">Ejercicios</div></div>
</div>
<div class="section">
  <h2>📊 Evolución XP — Últimos 7 días</h2>
  ${chartSvg}
</div>
<div class="section">
  <h2>🏆 Insignias obtenidas (${earnedBadges.length})</h2>
  ${
    earnedBadges.length > 0
      ? `<div class="badge-row">${earnedBadges
          .map(
            (b: any) =>
              `<div class="badge"><span>${
                b.icon || "🏅"
              }</span>${b.name}</div>`
          )
          .join("")}</div>`
      : '<p style="color:#9490b5;font-size:0.85rem">Aún no hay insignias obtenidas.</p>'
  }
</div>
<div class="section">
  <h2>📈 Progreso al siguiente nivel</h2>
  <div style="background:#e8e5ff;border-radius:99px;height:10px;overflow:hidden;margin-bottom:6px">
    <div style="height:100%;background:linear-gradient(90deg,#7c3aed,#06b6d4);width:${
      stats?.xp_percent || 0
    }%;border-radius:99px"></div>
  </div>
  <p style="font-size:0.78rem;color:#6a6490">${stats?.xp || 0} / ${
                      stats?.xp_next || 100
                    } XP para el nivel ${(stats?.level || 1) + 1}</p>
</div>
<div class="footer">
  Generado por <span class="highlight">MelodyPath</span> · Ingeniería de Software I · UAGRM · 2026<br/>
  Este reporte fue generado automáticamente el ${today}
</div>
<script>window.onload=()=>window.print();</script>
</body></html>`;
                    const w = window.open(
                      "",
                      "_blank",
                      "width=900,height=700"
                    );
                    if (w) {
                      w.document.write(html);
                      w.document.close();
                    }
                    toast.success(
                      "Reporte generado — ¡listo para imprimir!"
                    );
                  }}
                >
                  <Icon name="chart" size={14}/> Reporte Completo
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                  onClick={async () => {
                    try {
                      const res = await apiFetch(
                        "/progress/certificate/"
                      );
                      if (!res.ok) throw new Error();
                      const blob = await res.blob();
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `certificado_melodypath.pdf`;
                      a.click();
                      URL.revokeObjectURL(url);
                      toast.success("Certificado descargado");
                    } catch {
                      toast.error("Error al generar el certificado");
                    }
                  }}
                >
                  <FiAward size={14} />
                  Certificado General
                </button>
              </div>
            </div>
          </div>

          {/* Recordatorios de práctica */}
          <div
            className="card fade-in-up delay-5"
            style={{ marginTop: "16px" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "12px",
              }}
            >
              <h3
                className="section-title"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  margin: 0,
                }}
              >
                <Icon name="notification" size={18}/> Recordatorios de práctica
              </h3>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setEditingReminder(null);
                  setReminderTime("18:00");
                  setReminderDays([0, 1, 2, 3, 4, 5, 6]);
                  setReminderMsg("¡Hora de practicar! 🎵");
                  setShowReminderForm(true);
                }}
              >
                + Nuevo
              </button>
            </div>

            {showReminderForm && (
              <div
                style={{
                  padding: "14px",
                  background: "rgba(124,58,237,0.06)",
                  borderRadius: "10px",
                  marginBottom: "12px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap",
                    alignItems: "center",
                    marginBottom: "10px",
                  }}
                >
                  <label
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--text-secondary)",
                      minWidth: "50px",
                    }}
                  >
                    Hora:
                  </label>
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="form-input"
                    style={{
                      padding: "6px 10px",
                      fontSize: "0.82rem",
                      width: "120px",
                    }}
                  />
                </div>
                <div style={{ marginBottom: "10px" }}>
                  <label
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--text-secondary)",
                      display: "block",
                      marginBottom: "6px",
                    }}
                  >
                    Días:
                  </label>
                  <div
                    style={{
                      display: "flex",
                      gap: "6px",
                      flexWrap: "wrap",
                    }}
                  >
                    {DAY_NAMES.map((name, i) => (
                      <button
                        key={i}
                        onClick={() => toggleDay(i)}
                        className={`btn btn-sm ${
                          reminderDays.includes(i)
                            ? "btn-primary"
                            : "btn-ghost"
                        }`}
                        style={{
                          minWidth: "42px",
                          fontSize: "0.75rem",
                          padding: "4px 8px",
                        }}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    alignItems: "center",
                    marginBottom: "10px",
                  }}
                >
                  <label
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--text-secondary)",
                      minWidth: "50px",
                    }}
                  >
                    Mensaje:
                  </label>
                  <input
                    type="text"
                    value={reminderMsg}
                    onChange={(e) => setReminderMsg(e.target.value)}
                    className="form-input"
                    style={{
                      flex: 1,
                      padding: "6px 10px",
                      fontSize: "0.82rem",
                    }}
                    maxLength={200}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    justifyContent: "flex-end",
                  }}
                >
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setShowReminderForm(false);
                      setEditingReminder(null);
                    }}
                  >
                    Cancelar
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={handleSaveReminder}
                  >
                    {editingReminder != null
                      ? "Guardar cambios"
                      : "Crear recordatorio"}
                  </button>
                </div>
              </div>
            )}

            {reminders.length === 0 && !showReminderForm ? (
              <p
                style={{
                  fontSize: "0.82rem",
                  color: "var(--text-muted)",
                  textAlign: "center",
                  padding: "16px 0",
                }}
              >
                No tienes recordatorios configurados. Crea uno para no
                olvidar practicar.
              </p>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
              >
                {reminders.map((r: any) => (
                  <div
                    key={r.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "10px 14px",
                      background: "var(--bg-card)",
                      border: "1px solid var(--border)",
                      borderRadius: "10px",
                      opacity: r.is_active ? 1 : 0.5,
                    }}
                  >
                    <span style={{ fontSize: "1.1rem" }}>
                      {r.is_active ? <Icon name="notification" size={18}/> : <Icon name="notification" size={18} color="var(--text-muted)"/>}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 600,
                          margin: 0,
                        }}
                      >
                        {r.time?.slice(0, 5)} —{" "}
                        {(r.days ?? [])
                          .map((d: number) => DAY_NAMES[d])
                          .join(", ") || "Todos los días"}
                      </p>
                      <p
                        style={{
                          fontSize: "0.72rem",
                          color: "var(--text-muted)",
                          margin: "2px 0 0",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {r.message}
                      </p>
                    </div>
                    <button
                      className="btn btn-ghost btn-sm"
                      title={r.is_active ? "Desactivar" : "Activar"}
                      onClick={() => handleToggleReminder(r)}
                      style={{
                        fontSize: "0.75rem",
                        padding: "4px 8px",
                      }}
                    >
                      {r.is_active ? "Pausar" : "Activar"}
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      title="Editar"
                      onClick={() => startEdit(r)}
                      style={{
                        fontSize: "0.75rem",
                        padding: "4px 8px",
                      }}
                    >
                      <Icon name="edit" size={14}/>
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      title="Eliminar"
                      onClick={() => handleDeleteReminder(r.id)}
                      style={{
                        fontSize: "0.75rem",
                        padding: "4px 8px",
                        color: "#ef4444",
                      }}
                    >
                      <Icon name="delete" size={14}/>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Certificates per instrument/level */}
          <CertificatesGrid Sk={Sk} />
        </>
      )}
    </div>
  );
};
