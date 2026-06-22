import React from "react";
import { 
  MdBarChart, MdPeople, MdStar, MdPerson, MdAdminPanelSettings, 
  MdSportsEsports, MdLibraryMusic, MdOpenInNew 
} from "react-icons/md";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from "recharts";
import Icon from "@/components/Icon";

const Sk = ({ w = "100%", h = "16px", r = "6px", mb = "0" }: any) => (
  <div style={{ width: w, height: h, borderRadius: r, marginBottom: mb, background: "var(--bg-secondary)", animation: "pulse 1.5s ease-in-out infinite" }} />
);

interface StatsSectionProps {
  stats: any;
  platformStats: any;
  API_DOCS: string;
  DJANGO_ADMIN: string;
  API_URL: string;
}

export default function StatsSection({ stats, platformStats, API_DOCS, DJANGO_ADMIN, API_URL }: StatsSectionProps) {
  if (!stats || !platformStats) return (
    <div>
      <Sk h="28px" w="300px" mb="24px" />
      <div className="stats-grid mb-6">{[0,1,2,3,4,5].map(i => <div key={i} className="stat-card"><Sk h="80px" /></div>)}</div>
    </div>
  );

  const levelData = [
    { nivel: "Principiante", lecciones: platformStats.lessons_by_level?.beginner || 0 },
    { nivel: "Intermedio", lecciones: platformStats.lessons_by_level?.intermediate || 0 },
    { nivel: "Avanzado", lecciones: platformStats.lessons_by_level?.advanced || 0 },
  ];

  const roleData = platformStats.users_by_role || {};

  return (
    <div className="fade-in">
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "4px" }}>
        <MdBarChart style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />
        Estadísticas de Plataforma
      </h2>
      <p className="text-secondary mb-6">HU-025 — Métricas en tiempo real de MelodyPath</p>

      <div className="stats-grid mb-6">
        {[
          { icon: <MdPeople />, value: stats.total_users, label: "Usuarios activos" },
          { icon: <MdStar />, value: stats.premium_users, label: "Premium" },
          { icon: <MdPerson />, value: roleData.user || 0, label: "Usuarios free" },
          { icon: <MdAdminPanelSettings />, value: roleData.admin || 0, label: "Administradores" },
          { icon: <MdSportsEsports />, value: platformStats.total_challenges || 0, label: "Retos activos" },
          { icon: <Icon name="badge" size={20} />, value: platformStats.total_badges || 0, label: "Insignias" },
          { icon: <MdLibraryMusic />, value: stats.total_lessons, label: "Lecciones activas" },
          { icon: <Icon name="target" size={20} />, value: platformStats.total_exercise_attempts || 0, label: "Intentos de ejercicios" },
        ].map((s, i) => (
          <div key={i} className={`stat-card fade-in-up delay-${(i % 6) + 1}`}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ fontSize: "1.5rem" }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card fade-in-up delay-3">
          <h3 className="section-title mb-4">
            <MdLibraryMusic style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />
            Lecciones por nivel
          </h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={levelData} margin={{ top: 5, right: 8, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="nivel" tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "10px", fontSize: "0.82rem" }} />
              <Bar dataKey="lecciones" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card fade-in-up delay-4">
          <h3 className="section-title mb-4">
            <MdOpenInNew style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />
            APIs del admin
          </h3>
          {[
            { label: "Swagger UI", url: API_DOCS },
            { label: "Django Admin", url: `${DJANGO_ADMIN}/` },
            { label: "Estadísticas API", url: `${API_URL}/admin-panel/stats/` },
            { label: "Métricas plataforma", url: `${API_URL}/admin-panel/platform-stats/` },
            { label: "Usuarios API", url: `${API_URL}/admin-panel/users/` },
          ].map((link, i) => (
            <a key={i} href={link.url} target="_blank" rel="noreferrer"
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)", color: "var(--accent-light)", textDecoration: "none", fontSize: "0.875rem" }}>
              {link.label} <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>↗</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
