"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar
} from "recharts";
import { apiFetch } from "@/lib/api";
import Icon from "@/components/Icon";
import { MdDashboard, MdPeople, MdLibraryMusic, MdSportsEsports, MdEmojiEvents, MdGroups, MdBarChart, MdSettings, MdEdit, MdDelete, MdAdd, MdDownload, MdOpenInNew, MdLogout, MdPerson, MdAdminPanelSettings, MdNotifications, MdAssignment, MdNewReleases, MdStar, MdLock, MdLockOpen, MdCampaign, MdDescription, MdInsertChart } from "react-icons/md";

const BACKEND_BASE = process.env.NEXT_PUBLIC_API_URL
  ? new URL(process.env.NEXT_PUBLIC_API_URL).origin
  : "http://127.0.0.1:8000";
const DJANGO_ADMIN = process.env.NEXT_PUBLIC_DJANGO_ADMIN_URL || `${BACKEND_BASE}/django-admin`;
const API_DOCS = `${BACKEND_BASE}/api/docs/`;
const API_URL = process.env.NEXT_PUBLIC_API_URL || `${BACKEND_BASE}/api`;

// ── Skeleton loader ──────────────────────────────────
const Sk = ({ w = "100%", h = "16px", r = "6px", mb = "0" }: any) => (
  <div style={{ width: w, height: h, borderRadius: r, marginBottom: mb, background: "var(--bg-secondary)", animation: "pulse 1.5s ease-in-out infinite" }} />
);

export default function AdminPage() {
  const router = useRouter();
  const [active, setActive] = useState("dashboard");
  const [currentUser, setCurrentUser] = useState<any>(null);
  // null = verificando todavía, false = acceso denegado, true = es admin.
  // Mientras no sea exactamente `true`, no se renderiza el panel ni se
  // disparan los fetch de /admin-panel/* — evita el "flash" del admin
  // completo para alguien que no tiene permiso, mientras se confirma el rol.
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  // Data states
  const [stats, setStats] = useState<any>(null);
  const [platformStats, setPlatformStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [instruments, setInstruments] = useState<any[]>([]);
  const [challenges, setChallenges] = useState<any[]>([]);
  const [communities, setCommunities] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  // ── User create modal ─────────────────────────────────
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "user" as "user" | "admin" | "premium" });

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error("Completa todos los campos"); return; }
    setSubmitting(true);
    try {
      const res = await apiFetch("/admin-panel/users/", {
        method: "POST",
        body: JSON.stringify({ ...form, is_premium: form.role === "premium", is_active: true }),
      });
      if (!res.ok) { const d = await res.json(); toast.error(d.email?.[0] || d.detail || "Error"); return; }
      toast.success("Usuario creado");
      setShowCreate(false);
      setForm({ name: "", email: "", password: "", role: "user" });
      const usersRes = await apiFetch("/admin-panel/users/");
      if (usersRes.ok) setUsers(await usersRes.json());
    } catch { toast.error("Error al crear usuario"); }
    finally { setSubmitting(false); }
  };

  // ── Lesson create/edit modal (HU-022) ─────────────────
  const emptyLessonForm = {
    title: "", description: "", content: "", video_url: "",
    instrument: "", level: "beginner", lesson_type: "teoria",
    duration_minutes: 10, xp_reward: 50, is_premium: false, is_active: true, prerequisite: "",
  };
  const [lessonModal, setLessonModal] = useState<{ open: boolean; editing: any | null }>({ open: false, editing: null });
  const [lessonForm, setLessonForm] = useState<any>(emptyLessonForm);
  const [savingLesson, setSavingLesson] = useState(false);

  // ── Auth + admin check ────────────────────────────
  useEffect(() => {
    if (!Cookies.get("access_token")) { setAuthorized(false); router.push("/login"); return; }
    apiFetch("/auth/me/").then(r => r.json()).then(d => {
      setCurrentUser(d);
      if (d.role !== "admin") {
        setAuthorized(false);
        toast.error("Acceso denegado. Solo administradores.");
        router.push("/dashboard");
      } else {
        setAuthorized(true);
      }
    }).catch(() => { setAuthorized(false); router.push("/login"); });
  }, []);

  // ── Load data by section ──────────────────────────
  const loadSection = useCallback(async (section: string) => {
    setLoading(true);
    try {
      if (section === "dashboard" || section === "stats") {
        const [s, ps] = await Promise.all([
          apiFetch("/admin-panel/stats/").then(r => r.json()),
          apiFetch("/admin-panel/platform-stats/").then(r => r.json()),
        ]);
        setStats(s);
        setPlatformStats(ps);
      }
      if (section === "users") {
        const d = await apiFetch("/admin-panel/users/").then(r => r.json());
        setUsers(Array.isArray(d) ? d : d.results || []);
      }
      if (section === "lessons") {
        const [d, ins] = await Promise.all([
          apiFetch("/lessons/").then(r => r.json()),
          apiFetch("/instruments/").then(r => r.json()),
        ]);
        setLessons(Array.isArray(d) ? d : d.results || []);
        setInstruments(Array.isArray(ins) ? ins : ins.results || []);
      }
      if (section === "instruments") {
        const d = await apiFetch("/instruments/").then(r => r.json());
        setInstruments(Array.isArray(d) ? d : d.results || []);
      }
      if (section === "challenges") {
        const d = await apiFetch("/challenges/").then(r => r.json());
        setChallenges(Array.isArray(d) ? d : []);
      }
      if (section === "community") {
        const d = await apiFetch("/community/").then(r => r.json());
        setCommunities(Array.isArray(d) ? d : d.results || []);
      }
    } catch {
      toast.error("Error al cargar datos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { if (authorized) loadSection(active); }, [active, authorized]);

  const logout = () => { Cookies.remove("access_token"); Cookies.remove("refresh_token"); router.push("/login"); };

  // ── Toggle user active status ──────────────────────
  const toggleUserActive = async (user: any) => {
    const res = await apiFetch(`/admin-panel/users/${user.id}/`, {
      method: "PATCH",
      body: JSON.stringify({ is_active: !user.is_active }),
    });
    if (res.ok) {
      toast.success(`Usuario ${user.is_active ? "desactivado" : "activado"}`);
      setUsers(us => us.map(u => u.id === user.id ? { ...u, is_active: !u.is_active } : u));
    } else {
      toast.error("No se pudo actualizar el usuario");
    }
  };

  // ── Toggle premium ──────────────────────────────────
  const togglePremium = async (user: any) => {
    const res = await apiFetch(`/admin-panel/users/${user.id}/`, {
      method: "PATCH",
      body: JSON.stringify({ is_premium: !user.is_premium }),
    });
    if (res.ok) {
      toast.success(`Premium ${user.is_premium ? "quitado" : "activado"} para ${user.name}`);
      setUsers(us => us.map(u => u.id === user.id ? { ...u, is_premium: !u.is_premium } : u));
    } else {
      toast.error("No se pudo actualizar");
    }
  };

  // ── Lesson CRUD (HU-022) ────────────────────────────
  const openCreateLesson = () => { setLessonForm(emptyLessonForm); setLessonModal({ open: true, editing: null }); };
  const openEditLesson = (l: any) => {
    setLessonForm({
      title: l.title || "", description: l.description || "", content: l.content || "", video_url: l.video_url || "",
      instrument: l.instrument || "", level: l.level || "beginner", lesson_type: l.lesson_type || "teoria",
      duration_minutes: l.duration_minutes ?? 10, xp_reward: l.xp_reward ?? 50,
      is_premium: !!l.is_premium, is_active: l.is_active !== false, prerequisite: l.prerequisite || "",
    });
    setLessonModal({ open: true, editing: l });
  };
  const closeLessonModal = () => setLessonModal({ open: false, editing: null });

  const saveLesson = async () => {
    if (!lessonForm.title.trim()) { toast.error("El título es obligatorio"); return; }
    setSavingLesson(true);
    const payload = {
      ...lessonForm,
      instrument: lessonForm.instrument ? Number(lessonForm.instrument) : null,
      prerequisite: lessonForm.prerequisite ? Number(lessonForm.prerequisite) : null,
      duration_minutes: Number(lessonForm.duration_minutes) || 0,
      xp_reward: Number(lessonForm.xp_reward) || 0,
    };
    try {
      const editing = lessonModal.editing;
      const res = await apiFetch(editing ? `/admin-panel/lessons/${editing.id}/` : "/admin-panel/lessons/", {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success(editing ? "Lección actualizada" : "Lección creada");
        closeLessonModal();
        loadSection("lessons");
      } else {
        toast.error("No se pudo guardar. Verifica que el endpoint /admin-panel/lessons/ exista en el backend.");
      }
    } catch {
      toast.error("Error de conexión al guardar la lección");
    } finally {
      setSavingLesson(false);
    }
  };

  const deleteLesson = async (l: any) => {
    if (!window.confirm(`¿Eliminar la lección "${l.title}"? Esta acción no se puede deshacer.`)) return;
    try {
      const res = await apiFetch(`/admin-panel/lessons/${l.id}/`, { method: "DELETE" });
      if (res.ok || res.status === 204) {
        toast.success("Lección eliminada");
        setLessons(ls => ls.filter((x: any) => x.id !== l.id));
      } else {
        toast.error("No se pudo eliminar");
      }
    } catch {
      toast.error("Error de conexión al eliminar");
    }
  };

  const nav = [
    { id: "dashboard",      icon: <MdDashboard />, label: "Dashboard" },
    { id: "users",          icon: <MdPeople />, label: "Usuarios" },
    { id: "lessons",        icon: <MdLibraryMusic />, label: "Lecciones" },
    { id: "instruments",    icon: <Icon name="piano" size={20} />, label: "Instrumentos" },
    { id: "challenges",     icon: <MdSportsEsports />, label: "Retos" },
    { id: "community",      icon: <MdGroups />, label: "Comunidades" },
    { id: "stats",          icon: <MdBarChart />, label: "Estadísticas" },
    { id: "notifications",  icon: <MdNotifications />, label: "Notificaciones" },
    { id: "reports",        icon: <MdAssignment />, label: "Reportes" },
  ];

  // ── SECTIONS ─────────────────────────────────────────

  const DashboardSection = () => {
    if (!stats || !platformStats) return (
      <div>
        <Sk h="28px" w="300px" mb="24px" />
        <div className="stats-grid mb-6">{[0,1,2,3].map(i => <div key={i} className="stat-card"><Sk h="80px" /></div>)}</div>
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
  };

  const UsersSection = () => (
    <div className="fade-in">
      <div className="section-header mb-4">
        <div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem" }}><MdPeople style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Gestión de Usuarios</h2>
          <p className="text-secondary text-sm">HU-021 — {users.length} usuarios registrados</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => loadSection("users")}>↻ Actualizar</button>
      </div>
      <div className="card">
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {[0,1,2,3].map(i => <Sk key={i} h="48px" />)}
          </div>
        ) : users.length === 0 ? (
          <p className="text-secondary">No se encontraron usuarios.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Usuario</th><th>Email</th><th>Rol</th><th>Nivel</th><th>XP</th><th>Racha</th><th>Premium</th><th>Estado</th><th>Acciones</th></tr>
              </thead>
              <tbody>
                {users.map((u: any) => (
                  <tr key={u.id}>
                    <td><div style={{ fontWeight: 600, color: "var(--text-primary)" }}>{u.name}</div></td>
                    <td style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{u.email}</td>
                    <td><span className={`badge ${u.role === "admin" ? "badge-red" : "badge-cyan"}`}>{u.role}</span></td>
                    <td style={{ textAlign: "center" }}>{u.level}</td>
                    <td style={{ textAlign: "right" }}>{(u.xp || 0).toLocaleString()}</td>
                    <td style={{ textAlign: "center" }}><Icon name="fire" size={16} style={{ display: "inline-block", verticalAlign: "middle", marginRight: "2px" }} />{u.streak}</td>
                    <td style={{ textAlign: "center" }}>
                      <button
                        onClick={() => togglePremium(u)}
                        className={`badge ${u.is_premium ? "badge-gold" : "badge-muted"}`}
                        style={{ cursor: "pointer", border: "none", background: "none" }}
                        title="Clic para cambiar"
                      >
                        {u.is_premium ? <><MdStar style={{ display: "inline-block", verticalAlign: "middle", marginRight: "2px" }} />Premium</> : "Free"}
                      </button>
                    </td>
                    <td>
                      <span className={`badge ${u.is_active ? "badge-green" : "badge-red"}`}>
                        {u.is_active ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => toggleUserActive(u)}
                        title={u.is_active ? "Desactivar" : "Activar"}
                      >
                        {u.is_active ? <MdLock /> : <MdLockOpen />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  const LessonsSection = () => (
    <div className="fade-in">
      <div className="section-header mb-4">
        <div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem" }}><MdLibraryMusic style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Gestión de Lecciones</h2>
          <p className="text-secondary text-sm">HU-022 — {lessons.length} lecciones en total</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn btn-secondary btn-sm" onClick={() => loadSection("lessons")}>↻ Actualizar</button>
          <button className="btn btn-primary btn-sm" onClick={openCreateLesson}><MdAdd style={{ display: "inline-block", verticalAlign: "middle", marginRight: "2px" }} />Nueva lección</button>
        </div>
      </div>
      <div className="card">
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {[0,1,2,3].map(i => <Sk key={i} h="48px" />)}
          </div>
        ) : lessons.length === 0 ? (
          <p className="text-secondary">No hay lecciones todavía. Usa "+ Nueva lección" para crear la primera.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Título</th><th>Instrumento</th><th>Nivel</th><th>Tipo</th><th>XP</th><th>Duración</th><th>Premium</th><th>Estado</th><th>Acciones</th></tr></thead>
              <tbody>
                {lessons.map((l: any) => (
                  <tr key={l.id}>
                    <td style={{ fontWeight: 600, color: "var(--text-primary)", maxWidth: "200px" }}>{l.title}</td>
                    <td>{l.instrument_name || "—"}</td>
                    <td><span className={`badge ${l.level === "beginner" ? "badge-green" : l.level === "intermediate" ? "badge-cyan" : "badge-accent"}`}>{l.level}</span></td>
                    <td style={{ fontSize: "0.82rem" }}>{l.lesson_type}</td>
                    <td className="text-gold">+{l.xp_reward}</td>
                    <td style={{ fontSize: "0.82rem" }}>{l.duration_minutes}min</td>
                    <td>{l.is_premium ? <span className="badge badge-gold"><MdStar style={{ display: "inline-block", verticalAlign: "middle" }} /></span> : <span className="badge badge-muted">Free</span>}</td>
                    <td><span className={`badge ${l.is_active ? "badge-green" : "badge-red"}`}>{l.is_active ? "Activa" : "Inactiva"}</span></td>
                    <td>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEditLesson(l)} title="Editar"><MdEdit /></button>
                        <button className="btn btn-ghost btn-sm" onClick={() => deleteLesson(l)} title="Eliminar" style={{ color: "var(--red)" }}><MdDelete /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {lessonModal.open && (
        <div className="modal-backdrop" onClick={closeLessonModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "560px" }}>
            <div className="modal-header">
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "1.1rem", margin: 0 }}>
                {lessonModal.editing ? <><MdEdit style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }} />Editar lección</> : <><MdAdd style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }} />Nueva lección</>}
              </h3>
              <button className="modal-close" onClick={closeLessonModal}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="form-group">
                <label className="form-label">Título *</label>
                <input className="form-input" value={lessonForm.title} onChange={e => setLessonForm((f: any) => ({ ...f, title: e.target.value }))} placeholder="Ej. Acordes básicos de guitarra" />
              </div>
              <div className="form-group">
                <label className="form-label">Descripción</label>
                <input className="form-input" value={lessonForm.description} onChange={e => setLessonForm((f: any) => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Contenido</label>
                <textarea className="form-input" rows={3} value={lessonForm.content} onChange={e => setLessonForm((f: any) => ({ ...f, content: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">URL de video (YouTube)</label>
                <input className="form-input" value={lessonForm.video_url} onChange={e => setLessonForm((f: any) => ({ ...f, video_url: e.target.value }))} placeholder="https://youtube.com/watch?v=..." />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div className="form-group">
                  <label className="form-label">Instrumento</label>
                  <select className="form-input" value={lessonForm.instrument} onChange={e => setLessonForm((f: any) => ({ ...f, instrument: e.target.value }))}>
                    <option value="">— Ninguno —</option>
                    {instruments.map((ins: any) => (<option key={ins.id} value={ins.id}>{ins.emoji} {ins.name}</option>))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Nivel</label>
                  <select className="form-input" value={lessonForm.level} onChange={e => setLessonForm((f: any) => ({ ...f, level: e.target.value }))}>
                    <option value="beginner">Principiante</option>
                    <option value="intermediate">Intermedio</option>
                    <option value="advanced">Avanzado</option>
                  </select>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                <div className="form-group">
                  <label className="form-label">Tipo</label>
                  <input className="form-input" value={lessonForm.lesson_type} onChange={e => setLessonForm((f: any) => ({ ...f, lesson_type: e.target.value }))} placeholder="teoria, practica..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Duración (min)</label>
                  <input type="number" className="form-input" value={lessonForm.duration_minutes} onChange={e => setLessonForm((f: any) => ({ ...f, duration_minutes: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">XP</label>
                  <input type="number" className="form-input" value={lessonForm.xp_reward} onChange={e => setLessonForm((f: any) => ({ ...f, xp_reward: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Lección prerequisito (opcional)</label>
                <select className="form-input" value={lessonForm.prerequisite} onChange={e => setLessonForm((f: any) => ({ ...f, prerequisite: e.target.value }))}>
                  <option value="">— Ninguna —</option>
                  {lessons.filter((l: any) => !lessonModal.editing || l.id !== lessonModal.editing.id).map((l: any) => (<option key={l.id} value={l.id}>{l.title}</option>))}
                </select>
              </div>
              <div style={{ display: "flex", gap: "20px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", cursor: "pointer" }}>
                  <input type="checkbox" checked={lessonForm.is_premium} onChange={e => setLessonForm((f: any) => ({ ...f, is_premium: e.target.checked }))} /> <MdStar style={{ display: "inline-block", verticalAlign: "middle" }} /> Premium
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.85rem", cursor: "pointer" }}>
                  <input type="checkbox" checked={lessonForm.is_active} onChange={e => setLessonForm((f: any) => ({ ...f, is_active: e.target.checked }))} /> Activa
                </label>
              </div>
              <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "8px" }}>
                <button className="btn btn-secondary btn-sm" onClick={closeLessonModal}>Cancelar</button>
                <button className="btn btn-primary btn-sm" disabled={savingLesson} onClick={saveLesson}>
                  {savingLesson ? "Guardando..." : lessonModal.editing ? "Guardar cambios" : "Crear lección"}
                </button>
              </div>
              <p className="text-xs text-muted">
                Si tu backend aún no tiene el endpoint <code>/admin-panel/lessons/</code>, puedes seguir usando{" "}
                <a href={`${DJANGO_ADMIN}/lessons/lesson/add/`} target="_blank" rel="noreferrer" style={{ color: "var(--accent-light)" }}>Django Admin ↗</a>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const InstrumentsSection = () => (
    <div className="fade-in">
      <div className="section-header mb-4">
        <div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem" }}><Icon name="piano" size={22} style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Instrumentos</h2>
          <p className="text-secondary text-sm">HU-023 — {instruments.length} instrumentos disponibles</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => loadSection("instruments")}>↻ Actualizar</button>
      </div>
      <div className="grid-3">
        {loading ? (
          [0,1,2,3,4,5].map(i => <div key={i} className="card"><Sk h="120px" /></div>)
        ) : instruments.map((ins: any) => (
          <div key={ins.id} className="card fade-in-up" style={{ textAlign: "center" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "8px" }}>{ins.emoji}</div>
            <div style={{ fontWeight: 700, marginBottom: "4px" }}>{ins.name}</div>
            <span className="badge badge-muted mt-1">{ins.category}</span>
            <p className="text-xs text-muted mt-2" style={{ lineHeight: 1.4 }}>{ins.description?.slice(0, 60)}...</p>
            <div className="mt-3" style={{ display: "flex", gap: "6px", justifyContent: "center" }}>
              <a href={`${DJANGO_ADMIN}/instruments/instrument/${ins.id}/change/`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><MdEdit style={{ display: "inline-block", verticalAlign: "middle", marginRight: "2px" }} />Editar</a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const ChallengesSection = () => (
    <div className="fade-in">
      <div className="section-header mb-4">
        <div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem" }}><MdSportsEsports style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Retos y Recompensas</h2>
          <p className="text-secondary text-sm">HU-024 — {challenges.length} retos activos</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn btn-secondary btn-sm" onClick={() => loadSection("challenges")}>↻ Actualizar</button>
          <a href={`${DJANGO_ADMIN}/gamification/challenge/add/`} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">+ Nuevo reto ↗</a>
        </div>
      </div>
      <div className="card">
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {[0,1,2].map(i => <Sk key={i} h="48px" />)}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Reto</th><th>Descripción</th><th>Frecuencia</th><th>XP</th><th>Meta</th><th>Estado</th></tr></thead>
              <tbody>
                {challenges.map((c: any) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>{c.title}</td>
                    <td style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{c.description}</td>
                    <td><span className={`badge ${c.frequency === "daily" ? "badge-cyan" : "badge-accent"}`}>{c.frequency_display || c.frequency}</span></td>
                    <td className="text-gold">+{c.xp_reward} XP</td>
                    <td style={{ fontSize: "0.82rem" }}>{c.target_count}</td>
                    <td><span className={`badge ${c.is_active ? "badge-green" : "badge-muted"}`}>{c.is_active ? "Activo" : "Inactivo"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  const CommunitySection = () => (
    <div className="fade-in">
      <div className="section-header mb-4">
        <div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem" }}><MdGroups style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Comunidades</h2>
          <p className="text-secondary text-sm">HU-026 — {communities.length} comunidades</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button className="btn btn-secondary btn-sm" onClick={() => loadSection("community")}>↻ Actualizar</button>
          <a href={`${DJANGO_ADMIN}/community/community/add/`} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">+ Nueva ↗</a>
        </div>
      </div>
      {loading ? (
        <div className="grid-2">{[0,1,2,3].map(i => <div key={i} className="card"><Sk h="100px" /></div>)}</div>
      ) : communities.length === 0 ? (
        <div className="card"><p className="text-secondary">No hay comunidades. <a href={`${DJANGO_ADMIN}/`} target="_blank" rel="noreferrer" style={{ color: "var(--accent-light)" }}>Agregar desde Django Admin ↗</a></p></div>
      ) : (
        <div className="grid-2">
          {communities.map((c: any) => (
            <div key={c.id} className="card fade-in-up">
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                <span style={{ fontSize: "1.8rem" }}>{c.icon || <Icon name="music-note" size={28} />}</span>
                <div>
                  <div style={{ fontWeight: 700 }}>{c.name}</div>
                  <div className="text-xs text-muted">{c.instrument_name || c.description?.slice(0, 40)}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {c.external_url && <a href={c.external_url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">Ver enlace ↗</a>}
                <a href={`${DJANGO_ADMIN}/community/community/${c.id}/change/`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm"><MdEdit style={{ display: "inline-block", verticalAlign: "middle", marginRight: "2px" }} />Editar</a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const StatsSection = () => {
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
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", marginBottom: "4px" }}><MdBarChart style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Estadísticas de Plataforma</h2>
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
            <h3 className="section-title mb-4"><MdLibraryMusic style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Lecciones por nivel</h3>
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
            <h3 className="section-title mb-4"><MdOpenInNew style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />APIs del admin</h3>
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
  };

  // ── NOTIFICATIONS SECTION ────────────────────────────────
  const NotificationsSection = () => {
    const [notifs, setNotifs]       = useState<any[]>([]);
    const [nTitle, setNTitle]       = useState("");
    const [nMessage, setNMessage]   = useState("");
    const [nType, setNType]         = useState("info");
    const [sending, setSending]     = useState(false);

    const fetchNotifs = async () => {
      const d = await apiFetch("/admin-panel/notifications/").then(r => r.json()).catch(() => []);
      setNotifs(Array.isArray(d) ? d : []);
    };
    useEffect(() => { fetchNotifs(); }, []);

    const handleSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!nTitle || !nMessage) { toast.error("Completa todos los campos"); return; }
      setSending(true);
      const res = await apiFetch("/admin-panel/notifications/send/", {
        method: "POST",
        body: JSON.stringify({ title: nTitle, message: nMessage, type: nType }),
      });
      if (res.ok) {
        toast.success("Notificación enviada a todos los usuarios ✅");
        setNTitle(""); setNMessage("");
        fetchNotifs();
      } else { toast.error("Error al enviar"); }
      setSending(false);
    };

    const handleClear = async () => {
      await apiFetch("/admin-panel/notifications/send/", { method: "DELETE" });
      toast.success("Notificaciones eliminadas"); fetchNotifs();
    };

    const TYPE_COLORS: Record<string,string> = {
      info: "#60a5fa", warning: "#f59e0b", success: "#10b981", error: "#ef4444"
    };
    const TYPE_ICONS: Record<string,string> = {
      info: "ℹ️", warning: "⚠️", success: "✅", error: "❌"
    };

    return (
      <div className="fade-in">
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"24px",flexWrap:"wrap",gap:"12px"}}>
          <div>
            <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"4px"}}><MdNotifications style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Notificaciones</h2>
            <p className="text-secondary text-sm">Envía mensajes a todos los usuarios de la plataforma.</p>
          </div>
          {notifs.length > 0 && (
            <button className="btn btn-secondary btn-sm" onClick={handleClear}><MdDelete style={{ display: "inline-block", verticalAlign: "middle", marginRight: "2px" }} />Limpiar historial</button>
          )}
        </div>

        {/* Form */}
        <div className="card mb-6">
          <h3 className="section-title mb-4">Nueva notificación</h3>
          <form onSubmit={handleSend} style={{display:"flex",flexDirection:"column",gap:"14px"}}>
            <div className="grid-2" style={{gap:"12px"}}>
              <div className="form-group">
                <label className="form-label">Título</label>
                <input className="form-input" placeholder="Ej: Nueva función disponible" value={nTitle} onChange={e => setNTitle(e.target.value)}/>
              </div>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="form-input" value={nType} onChange={e => setNType(e.target.value)}
                  style={{background:"var(--bg-secondary)",color:"var(--text-primary)"}}>
                  <option value="info">ℹ️ Info</option>
                  <option value="success">✅ Éxito</option>
                  <option value="warning">⚠️ Advertencia</option>
                  <option value="error">❌ Error</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Mensaje</label>
              <textarea className="form-input" rows={3} placeholder="Escribe el mensaje para todos los usuarios..."
                value={nMessage} onChange={e => setNMessage(e.target.value)}
                style={{resize:"vertical",fontFamily:"var(--font-sans)"}}/>
            </div>
            <div style={{display:"flex",gap:"10px",alignItems:"center"}}>
              <button type="submit" className="btn btn-primary" disabled={sending}>
                {sending ? "Enviando..." : <><MdCampaign style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }} />Enviar a todos los usuarios</>}
              </button>
              <span className="text-xs text-muted">Se enviará a todos los usuarios activos</span>
            </div>
          </form>
        </div>

        {/* History */}
        <h3 className="section-title mb-4">Historial de notificaciones ({notifs.length})</h3>
        {notifs.length === 0 ? (
          <div className="card"><p className="text-secondary">No hay notificaciones enviadas todavía.</p></div>
        ) : (
          <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
            {notifs.map((n:any) => (
              <div key={n.id} className="card fade-in-up" style={{
                borderLeft:`4px solid ${TYPE_COLORS[n.type] || "var(--accent)"}`,
                display:"flex",alignItems:"flex-start",gap:"14px"
              }}>
                <span style={{fontSize:"1.3rem",flexShrink:0}}>{TYPE_ICONS[n.type] || <MdNotifications />}</span>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700,marginBottom:"4px"}}>{n.title}</div>
                  <p style={{fontSize:"0.85rem",color:"var(--text-secondary)",margin:"0 0 8px"}}>{n.message}</p>
                  <div style={{display:"flex",gap:"10px",flexWrap:"wrap"}}>
                    <span className="badge badge-muted" style={{fontSize:"0.65rem"}}>Enviada el {n.created_at}</span>
                    <span className="badge badge-muted" style={{fontSize:"0.65rem"}}>Por: {n.sent_by}</span>
                    <span className="badge badge-muted" style={{fontSize:"0.65rem"}}>Para: {n.target === "all" ? "Todos los usuarios" : n.target}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // ── REPORTS SECTION ──────────────────────────────────────
  const ReportsSection = () => {
    const [exporting, setExporting] = useState<string|null>(null);
    const [preview, setPreview]     = useState<any|null>(null);
    const [previewLoading, setPreviewLoading] = useState(false);

    const fetchPreview = async () => {
      setPreviewLoading(true);
      const d = await apiFetch("/admin-panel/report/export/?export_format=json")
        .then(r => r.json()).catch(() => null);
      setPreview(d); setPreviewLoading(false);
    };
    useEffect(() => { fetchPreview(); }, []);

    const handleDownload = async (fmt: string) => {
      setExporting(fmt);
      try {
        const res = await apiFetch(`/admin-panel/report/export/?export_format=${fmt}`);
        if (!res.ok) { toast.error("Error al exportar"); return; }
        const blob = await res.blob();
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement("a");
        a.href     = url;
        a.download = `melodypath_report_${new Date().toISOString().slice(0,10)}.${fmt}`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success(`Reporte ${fmt.toUpperCase()} descargado ✅`);
      } catch { toast.error("Error al exportar"); }
      finally { setExporting(null); }
    };

    return (
      <div className="fade-in">
        <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"4px"}}><MdAssignment style={{ display: "inline-block", verticalAlign: "middle", marginRight: "6px" }} />Reportes y Exportación</h2>
        <p className="text-secondary mb-6">Exporta todos los datos de la plataforma en diferentes formatos.</p>

        {/* Export buttons */}
        <div className="grid-2 mb-6">
          <div className="card" style={{textAlign:"center",padding:"32px"}}>
            <div style={{fontSize:"3rem",marginBottom:"12px"}}><MdDescription style={{ fontSize: "3rem" }} /></div>
            <h3 style={{fontFamily:"var(--font-display)",fontSize:"1.1rem",marginBottom:"8px"}}>Reporte JSON</h3>
            <p className="text-sm text-secondary mb-4">Datos completos en formato JSON. Ideal para procesar con código o APIs.</p>
            <button className="btn btn-primary" onClick={() => handleDownload("json")} disabled={exporting === "json"}>
              {exporting === "json" ? "Generando..." : <><MdDownload style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }} />Descargar JSON</>}
            </button>
          </div>
          <div className="card" style={{textAlign:"center",padding:"32px"}}>
            <div style={{fontSize:"3rem",marginBottom:"12px"}}><MdInsertChart style={{ fontSize: "3rem" }} /></div>
            <h3 style={{fontFamily:"var(--font-display)",fontSize:"1.1rem",marginBottom:"8px"}}>Reporte CSV</h3>
            <p className="text-sm text-secondary mb-4">Compatible con Excel y Google Sheets. Incluye usuarios y lecciones.</p>
            <button className="btn btn-primary" onClick={() => handleDownload("csv")} disabled={exporting === "csv"}>
              {exporting === "csv" ? "Generando..." : <><MdDownload style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }} />Descargar CSV</>}
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="card">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"16px"}}>
            <h3 className="section-title">Vista previa del reporte</h3>
            <button className="btn btn-secondary btn-sm" onClick={fetchPreview}>↻ Actualizar</button>
          </div>
          {previewLoading ? (
            <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
              {[0,1,2].map(i => <Sk key={i} h="20px"/>)}
            </div>
          ) : preview ? (
            <div>
              <p style={{fontSize:"0.75rem",color:"var(--text-muted)",marginBottom:"12px"}}>
                Generado: {preview.generated_at} · Por: {preview.generated_by}
              </p>
              <div className="stats-grid mb-4">
                {Object.entries(preview.summary || {}).map(([k,v]:any, i) => (
                  <div key={i} className="stat-card" style={{padding:"14px"}}>
                    <div className="stat-value" style={{fontSize:"1.3rem"}}>{v}</div>
                    <div className="stat-label" style={{fontSize:"0.65rem"}}>{k.replace(/_/g," ").toUpperCase()}</div>
                  </div>
                ))}
              </div>
              <div style={{background:"var(--bg-secondary)",borderRadius:"var(--radius-sm)",padding:"12px",fontSize:"0.72rem",fontFamily:"monospace",color:"var(--text-muted)",maxHeight:"180px",overflowY:"auto"}}>
                <pre style={{margin:0}}>{JSON.stringify(preview.summary, null, 2)}</pre>
              </div>
              <p className="text-xs text-muted mt-2">
                Incluye {preview.users?.length || 0} usuarios y {preview.lessons?.length || 0} lecciones.
              </p>
            </div>
          ) : (
            <p className="text-secondary">No se pudo cargar la vista previa.</p>
          )}
        </div>
      </div>
    );
  };

  const sections: Record<string, React.ReactNode> = {
    dashboard:     <DashboardSection />,
    users:         <UsersSection />,
    lessons:       <LessonsSection />,
    instruments:   <InstrumentsSection />,
    challenges:    <ChallengesSection />,
    community:     <CommunitySection />,
    stats:         <StatsSection />,
    notifications: <NotificationsSection />,
    reports:       <ReportsSection />,
  };

  // No renderizamos el panel (ni disparamos sus fetch) hasta confirmar el rol.
  if (authorized !== true) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-primary)" }}>
        <p className="text-secondary">{authorized === false ? "Acceso denegado..." : "Verificando acceso..."}</p>
      </div>
    );
  }

  return (
    <div>
      <nav className="navbar">
        <div className="nav-brand">
          <div className="nav-brand-icon"><Icon name="music-note" size={22} /></div>
          <span className="nav-brand-name">Melody<span>Path</span>{" "}
            <span style={{ fontSize: "0.7rem", background: "var(--accent-glow)", color: "var(--accent-light)", padding: "2px 8px", borderRadius: "99px", border: "1px solid var(--accent)" }}>ADMIN</span>
          </span>
        </div>
        <div className="nav-right">
          <a href={API_DOCS} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">API Docs ↗</a>
          <a href={`${DJANGO_ADMIN}/`} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">Django Admin ↗</a>
          <div className="avatar" style={{ background: "linear-gradient(135deg,#ef4444,#f59e0b)" }}>
            {currentUser?.name?.[0] || "A"}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Salir</button>
        </div>
      </nav>
      <div className="layout">
        <aside className="sidebar">
          <span className="sidebar-label">Administración</span>
          {nav.map(item => (
            <button key={item.id} className={`sidebar-item ${active === item.id ? "active" : ""}`} onClick={() => setActive(item.id)}>
              <span className="icon">{item.icon}</span>{item.label}
            </button>
          ))}
          <div className="divider" />
          <a href="/dashboard" className="sidebar-item"><span className="icon"><MdPerson /></span>Vista usuario</a>
          <button className="sidebar-item" style={{ color: "var(--red)" }} onClick={logout}><span className="icon"><MdLogout /></span>Cerrar sesión</button>
        </aside>
        <main className="main">{sections[active]}</main>
      </div>

      {showCreate && (
        <div
          onClick={() => !submitting && setShowCreate(false)}
          style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",backdropFilter:"blur(4px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:"20px"}}
        >
          <form
            onClick={e => e.stopPropagation()}
            onSubmit={handleCreateUser}
            style={{maxWidth:"460px",width:"100%",background:"var(--bg-card)",border:"1px solid var(--border)",borderRadius:"var(--radius)",padding:"28px",display:"flex",flexDirection:"column",gap:"16px",boxShadow:"0 24px 60px rgba(0,0,0,0.5)"}}
          >
            <div>
              <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.25rem",fontWeight:800,marginBottom:"4px"}}>+ Nuevo usuario</h2>
              <p className="text-secondary text-sm">El usuario podrá iniciar sesión con estas credenciales en /login.</p>
            </div>
            <div className="form-group">
              <label className="form-label">Nombre completo</label>
              <input className="form-input" type="text" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Ej. Ana García" disabled={submitting} autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="usuario@correo.com" disabled={submitting} />
            </div>
            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <input className="form-input" type="text" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Mínimo 6 caracteres" disabled={submitting} />
            </div>
            <div className="form-group">
              <label className="form-label">Rol</label>
              <select className="form-input" value={form.role} onChange={e=>setForm({...form,role:e.target.value as any})} disabled={submitting}>
                <option value="user">Usuario</option>
                <option value="premium">Premium</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <div style={{display:"flex",gap:"10px",marginTop:"6px"}}>
              <button type="button" className="btn btn-ghost" onClick={()=>setShowCreate(false)} disabled={submitting} style={{flex:1}}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={submitting} style={{flex:2}}>{submitting ? "Creando…" : "Crear usuario"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
