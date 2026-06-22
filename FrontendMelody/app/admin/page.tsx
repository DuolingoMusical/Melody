"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { authAPI } from "@/lib/api";
import Icon from "@/components/Icon";
import { MdDashboard, MdPeople, MdLibraryMusic, MdSportsEsports, MdGroups, MdBarChart, MdNotifications, MdAssignment, MdPerson, MdLogout } from "react-icons/md";

import { useAdminStats, useAdminPlatformStats, useAdminUsers, useToggleUserActive, useTogglePremium } from "../../hooks/useAdmin";
import { useInstruments, useLessons, useChallenges } from "../../hooks/useQueries";
import { useCommunities } from "../../hooks/useCommunity";

import AdminDashboard from "./sections/AdminDashboard";
import UsersManagement from "./sections/UsersManagement";
import LessonsManagement from "./sections/LessonsManagement";
import ChallengesManagement from "./sections/ChallengesManagement";
import CommunitiesManagement from "./sections/CommunitiesManagement";
import InstrumentsSection from "./sections/InstrumentsSection";
import StatsSection from "./sections/StatsSection";
import NotificationsSection from "./sections/NotificationsSection";
import ReportsSection from "./sections/ReportsSection";

const BACKEND_BASE = process.env.NEXT_PUBLIC_API_URL
  ? new URL(process.env.NEXT_PUBLIC_API_URL).origin
  : "http://127.0.0.1:8000";
const DJANGO_ADMIN = process.env.NEXT_PUBLIC_DJANGO_ADMIN_URL || `${BACKEND_BASE}/django-admin`;
const API_DOCS = `${BACKEND_BASE}/api/docs/`;
const API_URL = process.env.NEXT_PUBLIC_API_URL || `${BACKEND_BASE}/api`;

export default function AdminPage() {
  const router = useRouter();
  const [active, setActive] = useState("dashboard");
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  // ── Auth + admin check ────────────────────────────
  useEffect(() => {
    if (!Cookies.get("access_token")) { setAuthorized(false); router.push("/login"); return; }
    authAPI.me().then(r => r.data).then(d => {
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

  // ── React Query Hooks ──────────────────────────────
  const { data: stats, isLoading: statsLoading } = useAdminStats({ enabled: authorized === true && (active === "dashboard" || active === "stats") });
  const { data: platformStats, isLoading: pStatsLoading } = useAdminPlatformStats({ enabled: authorized === true && (active === "dashboard" || active === "stats") });
  const { data: users = [] as any[], isLoading: usersLoading, refetch: refetchUsers } = useAdminUsers({ enabled: authorized === true && active === "users" });
  
  const { data: instruments = [] as any[], isLoading: instrumentsLoading, refetch: refetchInstruments } = useInstruments({ enabled: authorized === true && (active === "instruments" || active === "lessons") });
  const { data: lessons = [] as any[], isLoading: lessonsLoading, refetch: refetchLessons } = useLessons({ enabled: authorized === true && active === "lessons" });
  const { data: challenges = [] as any[], isLoading: challengesLoading, refetch: refetchChallenges } = useChallenges({ enabled: authorized === true && active === "challenges" });
  const { data: communities = [] as any[], isLoading: communitiesLoading, refetch: refetchCommunities } = useCommunities();

  const toggleUserActiveMutation = useToggleUserActive();
  const togglePremiumMutation = useTogglePremium();

  const loading = statsLoading || pStatsLoading || usersLoading || instrumentsLoading || lessonsLoading || challengesLoading || communitiesLoading;

  const loadSection = useCallback(async (section: string) => {
    // Para simular la antigua API en los modales, aunque React Query recarga automáticamente al invalidar.
    if (section === "users") refetchUsers();
    if (section === "instruments") refetchInstruments();
    if (section === "lessons") { refetchLessons(); refetchInstruments(); }
    if (section === "challenges") refetchChallenges();
    if (section === "community") refetchCommunities();
  }, [refetchUsers, refetchInstruments, refetchLessons, refetchChallenges, refetchCommunities]);

  const logout = () => { Cookies.remove("access_token"); Cookies.remove("refresh_token"); router.push("/login"); };

  const toggleUserActive = async (user: any) => {
    try {
      await toggleUserActiveMutation.mutateAsync({ id: user.id, is_active: !user.is_active });
      toast.success(`Usuario ${user.is_active ? "desactivado" : "activado"}`);
    } catch {
      toast.error("No se pudo actualizar el usuario");
    }
  };

  const togglePremium = async (user: any) => {
    try {
      await togglePremiumMutation.mutateAsync({ id: user.id, is_premium: !user.is_premium });
      toast.success(`Premium ${user.is_premium ? "quitado" : "activado"} para ${user.name}`);
    } catch {
      toast.error("No se pudo actualizar");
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

  const sections: Record<string, React.ReactNode> = {
    dashboard:     <AdminDashboard stats={stats} platformStats={platformStats} currentUser={currentUser} />,
    users:         <UsersManagement users={users as any[]} loading={loading} loadSection={loadSection} togglePremium={togglePremium} toggleUserActive={toggleUserActive} />,
    lessons:       <LessonsManagement lessons={lessons as any[]} instruments={instruments as any[]} loading={loading} loadSection={loadSection} DJANGO_ADMIN={DJANGO_ADMIN} />,
    instruments:   <InstrumentsSection instruments={instruments as any[]} loading={loading} loadSection={loadSection} DJANGO_ADMIN={DJANGO_ADMIN} />,
    challenges:    <ChallengesManagement challenges={challenges as any[]} loading={loading} loadSection={loadSection} DJANGO_ADMIN={DJANGO_ADMIN} />,
    community:     <CommunitiesManagement communities={communities as any[]} loading={loading} loadSection={loadSection} DJANGO_ADMIN={DJANGO_ADMIN} />,
    stats:         <StatsSection stats={stats} platformStats={platformStats} API_DOCS={API_DOCS} DJANGO_ADMIN={DJANGO_ADMIN} API_URL={API_URL} />,
    notifications: <NotificationsSection />,
    reports:       <ReportsSection />,
  };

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
    </div>
  );
}
