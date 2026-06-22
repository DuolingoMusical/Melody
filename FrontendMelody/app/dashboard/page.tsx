"use client";
import React, { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import {
  FiHome, FiClipboard, FiMusic, FiBook, FiTarget, FiSliders,
  FiZap, FiTrendingUp, FiAward, FiUsers, FiSettings, FiLogOut,
  FiStar, FiBarChart2, FiCheckCircle, FiArrowRight, FiHeart,
} from "react-icons/fi";
import { GiGuitarHead, GiMusicalNotes, GiPianoKeys } from "react-icons/gi";
import Icon from "../../components/Icon";
import { usePitchDetector } from "../../hooks/usePitchDetector";
import { useMetronome } from "../../hooks/useMetronome";
import { useSoundFx } from "../../hooks/useSoundFx";
import { useCountUp } from "../../hooks/useCountUp";
import dynamic from "next/dynamic";

import { SectionLoading } from "../../components/SectionLoading";

const DrumSection = dynamic(() => import("../../components/DrumSection").then(mod => mod.DrumSection), { ssr: false, loading: SectionLoading });
const PianoSection = dynamic(() => import("../../components/PianoSection").then(mod => mod.PianoSection), { ssr: false, loading: SectionLoading });
const GuitarChordsSection = dynamic(() => import("../../components/GuitarChordsSection").then(mod => mod.GuitarChordsSection), { ssr: false, loading: SectionLoading });
const GuitarTunerSection = dynamic(() => import("../../components/GuitarTunerSection").then(mod => mod.GuitarTunerSection), { ssr: false, loading: SectionLoading });
const IntervalTrainerSection = dynamic(() => import("../../components/IntervalTrainerSection").then(mod => mod.IntervalTrainerSection), { ssr: false, loading: SectionLoading });
const VocalWarmupSection = dynamic(() => import("../../components/VocalWarmupSection").then(mod => mod.VocalWarmupSection), { ssr: false, loading: SectionLoading });
const TutorChatBox = dynamic(() => import("../../components/TutorChatBox").then(mod => mod.TutorChatBox), { ssr: false, loading: () => <div className="skeleton" style={{width:"100%", height:"400px"}}/> });

const AiLessonsSection = dynamic(() => import("./sections/AiLessonsSection").then(mod => mod.AiLessonsSection), { ssr: false, loading: SectionLoading });
const FreePracticeSection = dynamic(() => import("./sections/FreePracticeSection").then(mod => mod.FreePracticeSection), { ssr: false, loading: SectionLoading });

import { ErrorBoundary } from "../../components/ErrorBoundary";
import { InteractiveErrorBoundary } from "../../components/InteractiveErrorBoundary";

import { WelcomeSplash, OnboardingBanner } from "../../components/DashboardExtras";
import { ReminderBanner } from "../../components/ReminderBanner";
import { progressAPI, authAPI, usersAPI, assessmentAPI, gamificationAPI, lessonsAPI, exercisesAPI, aiAPI } from "../../lib/api";
import { useAuthStore } from "../../store/useAuthStore";
import {
  useProgressStats,
  useChallenges,
  useUserBadges,
  useRanking,
  useRankingHistory,
  useInstruments,
  useLessons,
  useExercises,
  useAssessmentInitial,
} from "../../hooks/useQueries";
import type { Question, QuizResult, Instrument, Challenge, Badge, RankingEntry, RankingHistory, Lesson, AiLessonsResponse, Exercise, ExerciseFeedback } from "./types";
import {
  InstrumentSection,
  ChallengesSection,
  ProgressSection,
  BadgesSection,
  CommunitySection,
  LessonsSection,
  ExercisesSection,
  MelodyEvalSection,
  MetronomeSection,
  ProfileSection,
  OverviewSection,
  AssessmentSection,
  KaraokeSection,
  NoteTrainerSection,
} from "./sections";


// ─────────────────────────────────────────────────────────────────────────────
// Los siguientes componentes han sido extraídos a sus propios archivos:
//   TutorChatBox        → components/TutorChatBox.tsx
//   HandPoseCard        → components/HandPoseCard.tsx
//   KaraokeSection      → app/dashboard/sections/KaraokeSection.tsx
//   NoteTrainerSection  → app/dashboard/sections/NoteTrainerSection.tsx
//   OverviewSection     → app/dashboard/sections/OverviewSection.tsx
//   AssessmentSection   → app/dashboard/sections/AssessmentSection.tsx
// Se importan en la cabecera de este archivo.
// ─────────────────────────────────────────────────────────────────────────────


import { useQueryClient, useQuery } from "@tanstack/react-query";

export default function DashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, setUser, stats, setStats } = useAuthStore();
  const [active, setActive] = useState("overview");
  const [showSplash, setShowSplash] = useState(false);
  const [navHearts] = useState(5); // Lives indicator — managed per-exercise session

  // Check first visit for splash screen
  useEffect(() => {
    try {
      if (!localStorage.getItem("melodypath_welcomed")) setShowSplash(true);
    } catch { /* localStorage not available */ }
  }, []);

  const handleSplashDone = useCallback(() => {
    setShowSplash(false);
    try { localStorage.setItem("melodypath_welcomed", "1"); } catch { /* ignore */ }
  }, []);

  // Assessment
  // Logic internalized to AssessmentSection.

  // Instruments
  // Logic internalized to InstrumentSection

  // Challenges
  // Logic internalized to ChallengesSection

  // Badges
  // Logic internalized to BadgesSection

  // Ranking
  // Logic internalized to CommunitySection and ProgressSection

  // Lessons
  // Logic internalized to LessonsSection

  // AI Personalized Lessons
  // Logic internalized to AiLessonsSection.

  // Exercises
  // Logic internalized to ExercisesSection.

  // Stats
  const { data: fetchedStats } = useProgressStats({ enabled: (active === "progress" || active === "overview") && !stats });
  useEffect(() => {
    if (fetchedStats) setStats(fetchedStats);
  }, [fetchedStats, setStats]);

  // HU-009: Note trainer — el estado vive ahora dentro del componente
  // standalone NoteTrainerSection (ver más abajo), no aquí.

  // ── Confetti ──────────────────────────────────────────
  // Localizado en ExercisesSection

  // ── Animated counters ─────────────────────────────────
  // Localizado en OverviewSection y ProgressSection

  // ── Web Audio API: Real-time pitch detection ──────────
  const pitch = usePitchDetector();
  const metronome = useMetronome();
  const sfx = useSoundFx();
  // ── Auth check ────────────────────────────────────────
  useEffect(() => {
    if (!Cookies.get("access_token")) { router.push("/login"); return; }
    if (!user) {
      authAPI.me().then(res => {
        const d = res.data;
        setUser(d);
      });
    }
  }, [user, setUser, router]);

  // ── Load data by section ──────────────────────────────
  useEffect(() => {
    // Al cambiar de sección, apaga el micrófono del afinador (usePitchDetector).
    if (active !== "karaoke" && active !== "practice" && active !== "tuner" && active !== "chords" && active !== "warmup") {
      pitch.stop();
    }
    // Mismo problema que el pitch detector: el metrónomo usa un setTimeout
    if (active !== "metronome" && metronome.isPlaying) {
      metronome.stop();
    }
  }, [active]);

  const logout = () => { Cookies.remove("access_token"); Cookies.remove("refresh_token"); router.push("/login"); };

  // ── Complete challenge ────────────────────────────────
  // Handler localizado en ChallengesSection

  // ── Exercises ─────────────────────────────────────────
  // Handlers localizados en ExercisesSection

  // ── Complete lesson ───────────────────────────────────
  // Handler localizado en LessonsSection



  // ── Fetch AI Lessons ─────────────────────────────────
  // (Lógica delegada a AiLessonsSection)

  // Tabs specific to each instrument — hidden if user picks a different instrument
  const INSTRUMENT_TABS: Record<string, string[]> = {
    "Canto":    ["warmup", "karaoke", "melody-eval"],
    "Guitarra": ["chords", "tuner", "melody-eval"],
    "Piano":    ["piano", "melody-eval"],
    "Batería":  ["drums", "metronome"],
  };
  const userInstrName = user?.instrument_name || "";
  const allowedInstrTabs = INSTRUMENT_TABS[userInstrName] || [];
  const instrumentOnlyTabs = new Set(["warmup","karaoke","drums","piano","chords","tuner"]);

  const allNav = [
    { id:"overview",    icon:<FiHome size={16}/>, label:"Inicio" },
    { id:"assessment",  icon:<FiClipboard size={16}/>, label:"Evaluación inicial" },
    { id:"instrument",  icon:<GiGuitarHead size={16}/>, label:"Mi instrumento" },
    { id:"lessons",     icon:<FiBook size={16}/>, label:"Lecciones" },
    { id:"ai-lessons",  icon:<FiSliders size={16}/>, label:<>Lecciones IA <Icon name="star" size={12} color="var(--gold)" /></> },
    { id:"exercises",   icon:<FiTarget size={16}/>, label:"Ejercicios" },
    { id:"notes",       icon:<GiPianoKeys size={16}/>, label:"Notas musicales" },
    { id:"intervals",   icon:<Icon name="music-note" size={16} />, label:<>Intervalos <Icon name="star" size={12} color="var(--gold)" /></> },
    { id:"melody-eval", icon:<FiBarChart2 size={16}/>, label:"Evaluar melodía" },
    { id:"warmup",      icon:<Icon name="mic" size={16} />, label:"Calentamiento vocal" },
    { id:"karaoke",     icon:<FiMusic size={16}/>, label:"Karaoke" },
    { id:"drums",       icon:<Icon name="drums" size={16} />, label:"Batería" },
    { id:"piano",       icon:<Icon name="piano" size={16} />, label:"Piano" },
    { id:"chords",      icon:<Icon name="graphic-eq" size={16} />, label:"Acordes" },
    { id:"tuner",       icon:<Icon name="tune" size={16} />, label:"Afinador" },
    { id:"metronome",   icon:<Icon name="timer" size={16} />, label:"Metrónomo" },
    { id:"practice",    icon:<FiMusic size={16}/>, label:"Práctica libre" },
    { id:"challenges",  icon:<FiZap size={16}/>, label:"Retos" },
    { id:"progress",    icon:<FiTrendingUp size={16}/>, label:"Mi progreso" },
    { id:"badges",      icon:<FiAward size={16}/>, label:"Insignias" },
    { id:"community",   icon:<FiUsers size={16}/>, label:"Comunidad" },
    { id:"profile",     icon:<FiSettings size={16}/>, label:"Mi perfil" },
  ];

  // Filter nav: hide instrument-specific tabs that don't match user's instrument
  const nav = allNav.filter(item => {
    if (!instrumentOnlyTabs.has(item.id)) return true;
    if (!userInstrName) return true;
    return allowedInstrTabs.includes(item.id);
  });

  // ── Helper: Skeleton placeholder ──────────────────────
  const Sk = ({w="100%",h="18px",mb="0",r="var(--radius-xs)"}:{w?:string,h?:string,mb?:string,r?:string}) => (
    <div className="skeleton" style={{width:w,height:h,marginBottom:mb,borderRadius:r,flexShrink:0}}/>
  );



  // ── Sections ──────────────────────────────────────────

  // ── MELODIES constant (used by MelodyEvalSection) ──────
  const MELODIES: Record<string, {name:string; notes:string[]; bpm:number}[]> = {
    beginner: [
      {name: "Escala de Do Mayor", notes: ["Do","Re","Mi","Fa","Sol","La","Si","Do"], bpm: 60},
      {name: "Mary Had a Little Lamb", notes: ["Mi","Re","Do","Re","Mi","Mi","Mi"], bpm: 70},
      {name: "Twinkle Twinkle", notes: ["Do","Do","Sol","Sol","La","La","Sol"], bpm: 65},
    ],
    intermediate: [
      {name: "Escala pentatónica", notes: ["Do","Re","Mi","Sol","La","Do","La","Sol","Mi","Re","Do"], bpm: 80},
      {name: "Oda a la Alegría", notes: ["Mi","Mi","Fa","Sol","Sol","Fa","Mi","Re","Do","Do","Re","Mi","Mi","Re","Re"], bpm: 75},
    ],
    advanced: [
      {name: "Escala cromática", notes: ["Do","Do#","Re","Re#","Mi","Fa","Fa#","Sol","Sol#","La","La#","Si","Do"], bpm: 90},
      {name: "Arpegio mayor", notes: ["Do","Mi","Sol","Do","Sol","Mi","Do"], bpm: 85},
    ],
  };

  // ── Sections are now imported from ./sections/ ──────────
  // (InstrumentSection, ChallengesSection, ProgressSection, BadgesSection,
  //  CommunitySection, LessonsSection, ExercisesSection, MelodyEvalSection,
  //  MetronomeSection, AiLessonsSection, FreePracticeSection, ProfileSection)

  const isPremium = !!user?.is_premium || user?.role === "admin";
  const PremiumGate = ({ children, feature }: { children: React.ReactNode; feature: string }) => {
    if (isPremium) return <>{children}</>;
    return (
      <div className="fade-in">
        <div className="glass-card flex-col-gap-8" style={{ textAlign: "center", padding: "40px", maxWidth: "500px", margin: "40px auto" }}>
          <div style={{ marginBottom: "8px" }}><Icon name="premium" size={48} color="var(--gold)" /></div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem" }}>
            Contenido Premium
          </h2>
          <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
            <strong>{feature}</strong> está disponible para usuarios Premium.
          </p>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "12px" }}>
            Actualiza tu plan para desbloquear lecciones avanzadas, análisis con IA, karaoke completo y más.
          </p>
          <button className="btn btn-gold hover-lift" style={{ padding: "10px 28px", fontSize: "0.9rem" }}
            onClick={() => router.push("/premium")}>
            Ver planes Premium
          </button>
          <div className="flex-col-gap-8" style={{ marginTop: "20px", textAlign: "left", maxWidth: "300px", margin: "20px auto 0" }}>
            {["Lecciones avanzadas exclusivas","Análisis de desempeño con IA","Karaoke ilimitado","Visión artificial avanzada","Certificados personalizados","Soporte prioritario"].map((f,i) => (
              <div key={i} className="flex-row-gap-8" style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                <Icon name="check" size={14} color="var(--text-muted)" />{f}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const sections: Record<string, React.ReactNode> = {
    overview:    <OverviewSection user={user} stats={stats} setActive={setActive} Sk={Sk} />,
    assessment:  <AssessmentSection key="assessment" setActive={setActive} />,
    instrument:  <InstrumentSection setActive={setActive} Sk={Sk} />,
    lessons:     <LessonsSection setActive={setActive} user={user} Sk={Sk} />,
    "ai-lessons": <PremiumGate feature="Lecciones personalizadas con IA"><AiLessonsSection setActive={setActive} Sk={Sk} TutorChatBox={TutorChatBox} /></PremiumGate>,
    exercises:   <ExercisesSection setActive={setActive} />,
    notes:       <InteractiveErrorBoundary><NoteTrainerSection pitch={pitch} sfx={sfx} /></InteractiveErrorBoundary>,
    intervals:   <PremiumGate feature="Entrenamiento de intervalos"><InteractiveErrorBoundary><IntervalTrainerSection /></InteractiveErrorBoundary></PremiumGate>,
    "melody-eval": <InteractiveErrorBoundary><MelodyEvalSection pitch={pitch} sfx={sfx} user={user} MELODIES={MELODIES} /></InteractiveErrorBoundary>,
    warmup:      <InteractiveErrorBoundary><VocalWarmupSection pitch={pitch} /></InteractiveErrorBoundary>,
    karaoke:     <InteractiveErrorBoundary><KaraokeSection pitch={pitch} /></InteractiveErrorBoundary>,
    drums:       <InteractiveErrorBoundary><DrumSection /></InteractiveErrorBoundary>,
    piano:       <InteractiveErrorBoundary><PianoSection /></InteractiveErrorBoundary>,
    chords:      <InteractiveErrorBoundary><GuitarChordsSection pitch={pitch} /></InteractiveErrorBoundary>,
    tuner:       <InteractiveErrorBoundary><GuitarTunerSection pitch={pitch} /></InteractiveErrorBoundary>,
    metronome:   <InteractiveErrorBoundary><MetronomeSection metronome={metronome} /></InteractiveErrorBoundary>,
    practice:    <InteractiveErrorBoundary><FreePracticeSection pitch={pitch} user={user} /></InteractiveErrorBoundary>,
    challenges:  <ChallengesSection Sk={Sk} />,
    progress:    <ProgressSection stats={stats} user={user} Sk={Sk} />,
    badges:      <BadgesSection Sk={Sk} />,
    community:   <CommunitySection Sk={Sk} />,
    profile:     <ProfileSection user={user} setUser={setUser} stats={stats} setActive={setActive} />,
  };

  return (
    <div>
      {showSplash && (
        <WelcomeSplash userName={user?.name} onDone={handleSplashDone} />
      )}
      <nav className="navbar">
        <div className="nav-brand">
          <div className="nav-brand-icon"><GiMusicalNotes size={20}/></div>
          <span className="nav-brand-name">Melody<span>Path</span></span>
        </div>
        <div className="nav-right">
          {stats && <div className="xp-pill flex-row-gap-8"><FiStar size={13} color="var(--gold)"/> {stats.xp} XP</div>}
          {stats && <div className="xp-pill flex-row-gap-8" style={{color:"var(--text-secondary)"}}><FiZap size={13} color="var(--gold)"/> {stats.streak}</div>}
          {/* Hearts / lives indicator */}
          <div className="xp-pill flex-row-gap-8" style={{ gap: "3px" }} title={`${navHearts} vidas restantes`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <FiHeart
                key={i}
                size={13}
                color={i < navHearts ? "#ef4444" : "var(--bg-elevated)"}
                fill={i < navHearts ? "#ef4444" : "none"}
                style={{ transition: "all 0.3s" }}
              />
            ))}
          </div>
          {user?.is_premium ? (
            <span className="badge badge-gold hover-lift" style={{fontSize:"0.7rem"}}>Premium</span>
          ) : (
            <button className="btn btn-sm btn-gold hover-lift"
              onClick={()=>router.push("/premium")}>
              Hazte Premium
            </button>
          )}
          <div className="avatar hover-lift">{user?.name?.[0] || "U"}</div>
          <button className="btn btn-ghost btn-sm hover-lift" onClick={logout}>Salir</button>
        </div>
      </nav>
      <div className="layout">
        <aside className="sidebar">
          <span className="sidebar-label">Principal</span>
          {nav.slice(0,2).map(item=>(
            <button key={item.id} className={`sidebar-item ${active===item.id?"active":""}`} onClick={()=>setActive(item.id)}>
              <span className="icon">{item.icon}</span>{item.label}
            </button>
          ))}
          <span className="sidebar-label">Aprendizaje</span>
          {nav.slice(2,17).map(item=>(
            <button key={item.id} className={`sidebar-item ${active===item.id?"active":""}`} onClick={()=>setActive(item.id)}>
              <span className="icon">{item.icon}</span>{item.label}
            </button>
          ))}
          <span className="sidebar-label">Social</span>
          {nav.slice(17).map(item=>(
            <button key={item.id} className={`sidebar-item ${active===item.id?"active":""}`} onClick={()=>setActive(item.id)}>
              <span className="icon">{item.icon}</span>{item.label}
            </button>
          ))}
          <div className="divider" />
          {user?.role === "admin" && (
            <a href="/admin" className="sidebar-item flex-row-gap-8"><span className="icon"><FiSettings size={16}/></span>Panel admin</a>
          )}
          <button className="sidebar-item flex-row-gap-8" style={{color:"var(--red)"}} onClick={logout}><span className="icon"><FiLogOut size={16}/></span>Cerrar sesión</button>
        </aside>
        <main className="main">
          <OnboardingBanner sectionId={active} />
          <ErrorBoundary key={active} fallbackMessage={`No se pudo cargar la sección: ${active}`}>
            <React.Suspense fallback={<SectionLoading />}>
              {sections[active]}
            </React.Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
