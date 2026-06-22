import React from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { MdPeople, MdNewReleases, MdStar, MdLibraryMusic, MdAssignment, MdEmojiEvents } from "react-icons/md";
import Icon from "@/components/Icon";

// ── Skeleton loader local ──
const Sk = ({ h = "16px", w = "100%", mb = "0" }) => (
  <div style={{ width: w, height: h, borderRadius: "6px", marginBottom: mb, background: "var(--bg-secondary)", animation: "pulse 1.5s ease-in-out infinite" }} />
);

export default function AdminDashboard({ stats, platformStats, currentUser }: { stats: any, platformStats: any, currentUser: any }) {
  if (!stats || !platformStats) return (
    <div>
      <Sk h="28px" w="300px" mb="24px" />
      <div className="stats-grid mb-6">{[0, 1, 2, 3].map(i => <div key={i} className="stat-card"><Sk h="80px" /></div>)}</div>
      <div className="card"><Sk h="200px" /></div>
    </div>
  );

  const chartData = stats.daily_active_users?.map((d: any) => ({
    fecha: d.date.slice(5),
    usuarios: d.users,
  })) || [];

  return (
    <div className="fade-in">
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "4px" }}>Panel de Administración</h2>
      <p className="text-secondary mb-6">Bienvenido, {currentUser?.name}. Resumen general de MelodyPath.</p>

      <div className="stats-grid mb-6">
        {[
          { icon: <MdPeople />, value: stats.total_users, label: "Usuarios activos" },
          { icon: <MdNewReleases />, value: stats.new_this_week, label: "Nuevos esta semana" },
          { icon: <MdStar />, value: stats.premium_users, label: "Usuarios premium" },
          { icon: <MdLibraryMusic />, value: stats.total_lessons, label: "Lecciones activas" },
          { icon: <Icon name="verified" size={20} />, value: stats.total_completions, label: "Completaciones" },
          { icon: <Icon name="target" size={20} />, value: `${stats.avg_accuracy_percent}%`, label: "Precisión promedio" },
        ].map((s, i) => (
          <div key={i} className={`stat-card fade-in-up delay-${(i % 6) + 1}`}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ fontSize: "1.5rem" }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2 mb-4">
        <div className="card fade-in-up delay-3">
          <h3 className="section-title mb-4"><Icon name="chart" size={18} style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Usuarios activos — últimos 7 días</h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={chartData} margin={{ top: 5, right: 8, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="adminGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="fecha" tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "10px", color: "var(--text-primary)", fontSize: "0.82rem" }} />
              <Area type="monotone" dataKey="usuarios" stroke="#7c3aed" strokeWidth={2.5} fill="url(#adminGrad)" dot={{ fill: "#9d5df0", strokeWidth: 0, r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card fade-in-up delay-4">
          <h3 className="section-title mb-4"><MdEmojiEvents style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Lecciones más completadas</h3>
          {stats.popular_lessons?.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {stats.popular_lessons.map((l: any, i: number) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ fontWeight: 700, color: "var(--accent-light)", minWidth: "20px" }}>#{i + 1}</span>
                  <span style={{ flex: 1, fontSize: "0.85rem" }}>{l.lesson__title}</span>
                  <span className="badge badge-cyan">{l.completions} veces</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-secondary text-sm">Aún no hay lecciones completadas.</p>
          )}
        </div>
      </div>

      <div className="card fade-in-up delay-5">
        <h3 className="section-title mb-4"><MdAssignment style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Historias de Usuario — Admin (HU-021 al HU-026)</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {[
            { hu: "HU-021", desc: "Gestión de usuarios", done: true },
            { hu: "HU-022", desc: "CRUD de lecciones", done: true },
            { hu: "HU-023", desc: "Gestión de instrumentos", done: true },
            { hu: "HU-024", desc: "Admin retos y recompensas", done: true },
            { hu: "HU-025", desc: "Estadísticas de uso", done: true },
            { hu: "HU-026", desc: "Gestión de comunidades", done: true },
          ].map((hu, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", background: "var(--bg-secondary)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
              <span className="badge badge-accent">{hu.hu}</span>
              <span style={{ fontSize: "0.82rem" }}>{hu.desc}</span>
              <span style={{ color: "var(--green)" }}>✓</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
