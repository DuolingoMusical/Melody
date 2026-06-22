"use client";
import React, { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import {
  FiHome, FiClipboard, FiMusic, FiBook, FiTarget, FiSliders,
  FiZap, FiTrendingUp, FiAward, FiUsers, FiSettings, FiLogOut,
  FiStar, FiBarChart2, FiCheckCircle, FiArrowRight,
} from "react-icons/fi";
import { GiGuitarHead, GiMusicalNotes, GiPianoKeys } from "react-icons/gi";
import Icon from "../../components/Icon";
import { usePitchDetector } from "../../hooks/usePitchDetector";
import { useMetronome } from "../../hooks/useMetronome";
import { useSoundFx } from "../../hooks/useSoundFx";
import { useCountUp } from "../../hooks/useCountUp";
import dynamic from "next/dynamic";

const sectionLoading = () => (
  <div className="card fade-in" style={{ padding: "40px", display: "flex", justifyContent: "center" }}>
    <div className="skeleton" style={{ width: "100%", height: "300px", borderRadius: "12px" }} />
  </div>
);

const DrumSection = dynamic(() => import("../../components/DrumSection").then(mod => mod.DrumSection), { ssr: false, loading: sectionLoading });
const PianoSection = dynamic(() => import("../../components/PianoSection").then(mod => mod.PianoSection), { ssr: false, loading: sectionLoading });
const GuitarChordsSection = dynamic(() => import("../../components/GuitarChordsSection").then(mod => mod.GuitarChordsSection), { ssr: false, loading: sectionLoading });
const GuitarTunerSection = dynamic(() => import("../../components/GuitarTunerSection").then(mod => mod.GuitarTunerSection), { ssr: false, loading: sectionLoading });
const IntervalTrainerSection = dynamic(() => import("../../components/IntervalTrainerSection").then(mod => mod.IntervalTrainerSection), { ssr: false, loading: sectionLoading });
const VocalWarmupSection = dynamic(() => import("../../components/VocalWarmupSection").then(mod => mod.VocalWarmupSection), { ssr: false, loading: sectionLoading });
const TutorChatBox = dynamic(() => import("../../components/TutorChatBox").then(mod => mod.TutorChatBox), { ssr: false, loading: () => <div className="skeleton" style={{width:"100%", height:"400px"}}/> });
const HandPoseCard = dynamic(() => import("../../components/HandPoseCard").then(mod => mod.HandPoseCard), { ssr: false, loading: () => <div className="skeleton" style={{width:"100%", height:"200px"}}/> });

import { ErrorBoundary } from "../../components/ErrorBoundary";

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
  AiLessonsSection,
  FreePracticeSection,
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


import { useQueryClient } from "@tanstack/react-query";

export default function DashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, setUser, stats, setStats } = useAuthStore();
  const [active, setActive] = useState("overview");
  const [showSplash, setShowSplash] = useState(false);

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
  const { data: assessmentData } = useAssessmentInitial({ enabled: active === "assessment" }) as { data: any };
  const questions = assessmentData?.questions ?? [];
  const assessmentInstrument = assessmentData?.instrument ?? null;
  const assessmentAlreadyDone = assessmentData?.already_done ?? false;

  // Instruments
  const { data: instruments = [] } = useInstruments({ enabled: active === "instrument" }) as { data: any[] };
  const [selectedInstrument, setSelectedInstrument] = useState<number | null>(null);

  // Challenges
  const { data: challenges = [] } = useChallenges({ enabled: active === "challenges" }) as { data: any[] };

  // Badges
  const { data: badges = [] } = useUserBadges({ enabled: active === "badges" }) as { data: any[] };

  // Ranking
  const { data: ranking = [] } = useRanking({ enabled: active === "community" || active === "progress" }) as { data: any[] };
  const { data: myRankingHistory = [] } = useRankingHistory({ enabled: active === "community" }) as { data: any[] };

  // Lessons
  const { data: lessons = [] } = useLessons({ enabled: active === "lessons" }) as { data: any[] };
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  // AI Personalized Lessons
  const [aiLessons, setAiLessons] = useState<AiLessonsResponse | null>(null);
  const [aiLessonsLoading, setAiLessonsLoading] = useState(false);
  const [aiLessonsError, setAiLessonsError] = useState(false);
  const lastShownLessonIdsRef = useRef<number[]>([]);
  const [feedbackLessonIds, setFeedbackLessonIds] = useState<Set<number>>(new Set());

  // Exercises
  const { data: exercises = [] } = useExercises({ enabled: active === "exercises" }) as { data: any[] };
  const [exModule, setExModule] = useState<string | null>(null);
  const [exIdx, setExIdx] = useState(0);
  const [exAnswer, setExAnswer] = useState("");
  const [exFeedback, setExFeedback] = useState<ExerciseFeedback | null>(null);
  const [exScore, setExScore] = useState({correct:0,total:0});
  const [exDone, setExDone] = useState(false);

  // Stats
  const { data: fetchedStats } = useProgressStats({ enabled: (active === "progress" || active === "overview") && !stats }) as { data: any };
  useEffect(() => {
    if (fetchedStats) setStats(fetchedStats);
  }, [fetchedStats, setStats]);

  // HU-009: Note trainer — el estado vive ahora dentro del componente
  // standalone NoteTrainerSection (ver más abajo), no aquí.

  // ── Confetti ──────────────────────────────────────────
  const [showConfetti, setShowConfetti] = useState(false);
  useEffect(() => {
    if (exDone) {
      setShowConfetti(true);
      const t = setTimeout(() => setShowConfetti(false), 4500);
      return () => clearTimeout(t);
    }
  }, [exDone]);

  // ── Animated counters ─────────────────────────────────
  const xpCount       = useCountUp(stats?.xp ?? 0,                  1400, !!stats);
  const streakCount   = useCountUp(stats?.streak ?? 0,               1000, !!stats);
  const lessonsCount  = useCountUp(stats?.completed_lessons ?? 0,    1200, !!stats);
  const accuracyCount = useCountUp(stats?.accuracy_percent ?? 0,     1300, !!stats);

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
        if (d.instrument) setSelectedInstrument(d.instrument);
      });
    } else {
      if (user.instrument) setSelectedInstrument(user.instrument);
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
    if (active === "ai-lessons") {
      fetchAiLessons();
    }
    if (active === "exercises") {
      setExModule(null); setExIdx(0); setExAnswer(""); setExFeedback(null); setExDone(false); setExScore({correct:0,total:0});
    }
  }, [active]);

  const logout = () => { Cookies.remove("access_token"); Cookies.remove("refresh_token"); router.push("/login"); };

  // ── Select instrument ─────────────────────────────────
  const handleSelectInstrument = async (id: number) => {
    setSelectedInstrument(id);
    try {
      await usersAPI.updateInstrument(String(id));
      toast.success("¡Instrumento guardado! Ahora completa tu evaluación inicial 🎯");
      queryClient.invalidateQueries({ queryKey: ["assessment", "initial"] });
      // Reset assessment state so it reloads with instrument-specific questions
      setTimeout(() => setActive("assessment"), 800);
    } catch {
      toast.error("No se pudo guardar el instrumento");
    }
  };

  // ── Complete challenge ────────────────────────────────
  const handleCompleteChallenge = async (id: number) => {
    try {
      const res = await gamificationAPI.completeChallenge(id);
      toast.success(res.data.message || "¡Reto avanzado!");
      queryClient.invalidateQueries({ queryKey: ["challenges"] });
      queryClient.invalidateQueries({ queryKey: ["progress", "stats"] });
    } catch {
      toast.error("Error al completar reto");
    }
  };

  // ── Complete lesson ───────────────────────────────────
  const handleCompleteLesson = async (id: number) => {
    try {
      const res = await lessonsAPI.complete(id);
      const data = res.data;
      toast.success(data.message || `¡Lección completada! +${data.xp_earned} XP`);
      queryClient.invalidateQueries({ queryKey: ["lessons"] });
      queryClient.invalidateQueries({ queryKey: ["progress", "stats"] });
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Error al completar lección");
    }
  };

  // ── Submit exercise ───────────────────────────────────
  const handleSubmitExercise = async (ex: any) => {
    if (!exAnswer) { toast.error("Selecciona una respuesta"); return; }
    try {
      const res = await exercisesAPI.submit(ex.id, exAnswer);
      const data = res.data;
      setExFeedback(data);
      setExScore(s => ({correct: s.correct+(data.is_correct?1:0), total: s.total+1}));
      if (data.is_correct) toast.success(`¡Correcto! +${data.xp_earned} XP 🎉`);
      else toast.error("Respuesta incorrecta 😕");
      queryClient.invalidateQueries({ queryKey: ["progress", "stats"] });
    } catch {
      toast.error("Error al enviar ejercicio");
    }
  };

  const handleNextExercise = (total: number) => {
    if (exIdx >= total-1) { setExDone(true); return; }
    setExIdx(i => i+1);
    setExAnswer("");
    setExFeedback(null);
  };

  // ── Fetch AI Lessons ─────────────────────────────────
  const fetchAiLessons = async () => {
    setAiLessonsLoading(true);
    setAiLessons(null);
    setAiLessonsError(false);
    const recent = lastShownLessonIdsRef.current.join(",");
    try {
      const res = await aiAPI.getPersonalizedLessons(recent);
      const d = res.data;
      setAiLessons(d);
      setAiLessonsLoading(false);
      lastShownLessonIdsRef.current = (d?.lecciones || []).map((l: any) => l.id);
    } catch {
      setAiLessonsLoading(false); setAiLessonsError(true);
    }
  };

  const sendLessonFeedback = async (lessonId: number, feedbackType: "not_interested" | "already_know") => {
    setFeedbackLessonIds(prev => new Set(prev).add(lessonId));
    setAiLessons(prev => prev ? { ...prev, lecciones: prev.lecciones.filter((l: any) => l.id !== lessonId) } : prev);
    try {
      await aiAPI.sendLessonFeedback(lessonId, feedbackType);
      toast.success(feedbackType === "already_know" ? "Anotado — no te la volveremos a sugerir 👍" : "Listo, buscaremos otras opciones para ti");
    } catch {
      toast.error("No se pudo guardar tu feedback");
    }
  };

  // Tabs specific to each instrument — hidden if user picks a different instrument
  const INSTRUMENT_TABS: Record<string, string[]> = {
    "Canto":    ["warmup", "karaoke", "melody-eval"],
    "Guitarra": ["chords", "tuner", "melody-eval"],
    "Piano":    ["piano", "melody-eval"],
    "Batería":  ["drums", "metronome"],
  };
  const userInstrName = user?.instrument_name || instruments.find((i:any) => i.id === selectedInstrument)?.name || "";
  const allowedInstrTabs = INSTRUMENT_TABS[userInstrName] || [];
  const instrumentOnlyTabs = new Set(["warmup","karaoke","drums","piano","chords","tuner"]);

  const allNav = [
    { id:"overview",    icon:<FiHome size={16}/>, label:"Inicio" },
    { id:"assessment",  icon:<FiClipboard size={16}/>, label:"Evaluación inicial" },
    { id:"instrument",  icon:<GiGuitarHead size={16}/>, label:"Mi instrumento" },
    { id:"lessons",     icon:<FiBook size={16}/>, label:"Lecciones" },
    { id:"ai-lessons",  icon:<FiSliders size={16}/>, label:<>Lecciones IA <Icon name="star" size={12} color="#f59e0b" /></> },
    { id:"exercises",   icon:<FiTarget size={16}/>, label:"Ejercicios" },
    { id:"notes",       icon:<GiPianoKeys size={16}/>, label:"Notas musicales" },
    { id:"intervals",   icon:<Icon name="music-note" size={16} />, label:<>Intervalos <Icon name="star" size={12} color="#f59e0b" /></> },
    { id:"melody-eval", icon:<FiBarChart2 size={16}/>, label:"Evaluar melodía" },
    { id:"warmup",     icon:<Icon name="mic" size={16} />, label:"Calentamiento vocal" },
    { id:"karaoke",    icon:<FiMusic size={16}/>, label:"Karaoke" },
    { id:"drums",     icon:<Icon name="drums" size={16} />, label:"Batería" },
    { id:"piano",     icon:<Icon name="piano" size={16} />, label:"Piano" },
    { id:"chords",    icon:<Icon name="graphic-eq" size={16} />, label:"Acordes" },
    { id:"tuner",     icon:<Icon name="graphic-eq" size={16} />, label:"Afinador" },
    // OLD_MARKER_drums     icon:<span style={{fontSize:"1rem",lineHeight:1}}>{"\uD83E\uDD41"}</span>, label:"Batería" },
    { id:"piano",     icon:<span style={{fontSize:"1rem",lineHeight:1}}>{"\uD83C\uDFA7"}</span>, label:"Piano" },
    { id:"chords",    icon:<span style={{fontSize:"1rem",lineHeight:1}}>{"\uD83C\uDFB8"}</span>, label:"Acordes" },
    { id:"tuner",     icon:<span style={{fontSize:"1rem",lineHeight:1}}>{"\uD83C\uDF9A"}</span>, label:"Afinador" },
    { id:"metronome",  icon:<FiTarget size={16}/>, label:"Metrónomo" },
    { id:"practice",   icon:<FiMusic size={16}/>, label:"Práctica libre" },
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

  // ── Confetti component ────────────────────────────────
  const CONF_COLORS = ["#7c3aed","#06b6d4","#f59e0b","#10b981","#a78bfa","#60a5fa","#f97316","#ec4899"];
  const ConfettiShow = () => {
    const pieces = Array.from({length:75},(_,i)=>({
      id:i,
      left: Math.random()*100,
      delay: Math.random()*1.8,
      dur: 2.8+Math.random()*2,
      color: CONF_COLORS[i % CONF_COLORS.length],
      size: 7+Math.floor(Math.random()*8),
      br: Math.random()>0.5?"50%":"3px",
      wav: 2+Math.random()*3,
    }));
    return (
      <div className="confetti-container">
        {pieces.map(p=>(
          <div key={p.id} className="confetti-piece" style={{
            left:`${p.left}%`,
            backgroundColor:p.color,
            width:`${p.size}px`,
            height:`${p.size}px`,
            borderRadius:p.br,
            animationDuration:`${p.dur}s, ${p.wav}s`,
            animationDelay:`${p.delay}s, ${p.delay}s`,
          }}/>
        ))}
      </div>
    );
  };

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
        <div className="card" style={{textAlign:"center",padding:"50px 30px",maxWidth:"500px",margin:"40px auto",
          background:"linear-gradient(135deg,rgba(245,158,11,0.08),rgba(217,119,6,0.04))",
          border:"1px solid rgba(245,158,11,0.3)"}}>
          <div style={{marginBottom:"16px"}}><Icon name="premium" size={48} color="#f59e0b" /></div>
          <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.4rem",marginBottom:"8px",color:"#f59e0b"}}>
            Contenido Premium
          </h2>
          <p style={{fontSize:"0.9rem",color:"var(--text-secondary)",marginBottom:"6px"}}>
            <strong>{feature}</strong> está disponible para usuarios Premium.
          </p>
          <p style={{fontSize:"0.8rem",color:"var(--text-muted)",marginBottom:"20px"}}>
            Actualiza tu plan para desbloquear lecciones avanzadas, análisis con IA, karaoke completo y más.
          </p>
          <button className="btn" style={{background:"linear-gradient(135deg,#f59e0b,#d97706)",color:"#fff",border:"none",padding:"10px 28px",fontSize:"0.9rem"}}
            onClick={() => router.push("/premium")}>
            Ver planes Premium
          </button>
          <div style={{marginTop:"20px",display:"flex",flexDirection:"column",gap:"8px",textAlign:"left",maxWidth:"300px",margin:"20px auto 0"}}>
            {["Lecciones avanzadas exclusivas","Análisis de desempeño con IA","Karaoke ilimitado","Visión artificial avanzada","Certificados personalizados","Soporte prioritario"].map((f,i) => (
              <div key={i} style={{display:"flex",alignItems:"center",gap:"8px",fontSize:"0.78rem",color:"var(--text-secondary)"}}>
                <span style={{color:"#f59e0b"}}>✓</span>{f}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const sections: Record<string, React.ReactNode> = {
    overview:    <OverviewSection user={user} stats={stats} selectedInstrument={selectedInstrument} instruments={instruments} lessons={lessons} setActive={setActive} Sk={Sk} />,
    assessment:  <AssessmentSection key={selectedInstrument || "none"} assessmentAlreadyDone={assessmentAlreadyDone} questions={questions} assessmentInstrument={assessmentInstrument} setActive={setActive} />,
    instrument:  <InstrumentSection instruments={instruments} selectedInstrument={selectedInstrument} handleSelectInstrument={handleSelectInstrument} setActive={setActive} Sk={Sk} />,
    lessons:     <LessonsSection lessons={lessons} activeLesson={activeLesson} setActiveLesson={setActiveLesson} handleCompleteLesson={handleCompleteLesson} setActive={setActive} user={user} Sk={Sk} />,
    "ai-lessons": <PremiumGate feature="Lecciones personalizadas con IA"><AiLessonsSection aiLessons={aiLessons} aiLessonsLoading={aiLessonsLoading} aiLessonsError={aiLessonsError} fetchAiLessons={fetchAiLessons} sendLessonFeedback={sendLessonFeedback} feedbackLessonIds={feedbackLessonIds} setActiveLesson={setActiveLesson} setActive={setActive} Sk={Sk} TutorChatBox={TutorChatBox} /></PremiumGate>,
    exercises:   <ExercisesSection exercises={exercises} exModule={exModule} setExModule={setExModule} exIdx={exIdx} setExIdx={setExIdx} exAnswer={exAnswer} setExAnswer={setExAnswer} exFeedback={exFeedback} setExFeedback={setExFeedback} exScore={exScore} setExScore={setExScore} exDone={exDone} setExDone={setExDone} handleSubmitExercise={handleSubmitExercise} handleNextExercise={handleNextExercise} setActive={setActive} />,
    notes:       <NoteTrainerSection pitch={pitch} sfx={sfx} />,
    intervals:   <PremiumGate feature="Entrenamiento de intervalos"><IntervalTrainerSection /></PremiumGate>,
    "melody-eval": <MelodyEvalSection pitch={pitch} sfx={sfx} user={user} MELODIES={MELODIES} />,
    warmup:      <VocalWarmupSection pitch={pitch} />,
    karaoke:     <KaraokeSection pitch={pitch} />,
    drums:       <DrumSection />,
    piano:       <PianoSection />,
    chords:      <GuitarChordsSection pitch={pitch} />,
    tuner:       <GuitarTunerSection pitch={pitch} />,
    metronome:   <MetronomeSection metronome={metronome} />,
    practice:    <FreePracticeSection pitch={pitch} user={user} instruments={instruments} selectedInstrument={selectedInstrument} />,
    challenges:  <ChallengesSection challenges={challenges} handleCompleteChallenge={handleCompleteChallenge} Sk={Sk} />,
    progress:    <ProgressSection stats={stats} user={user} ranking={ranking} badges={badges} xpCount={xpCount} streakCount={streakCount} lessonsCount={lessonsCount} accuracyCount={accuracyCount} Sk={Sk} />,
    badges:      <BadgesSection badges={badges} />,
    community:   <CommunitySection ranking={ranking} myRankingHistory={myRankingHistory} Sk={Sk} />,
    profile:     <ProfileSection user={user} setUser={setUser} stats={stats} setActive={setActive} />,
  };

  return (
    <div>
      {showSplash && (
        <WelcomeSplash userName={user?.name} onDone={handleSplashDone} />
      )}
      {showConfetti && <ConfettiShow/>}
      <nav className="navbar">
        <div className="nav-brand">
          <div className="nav-brand-icon"><GiMusicalNotes size={20}/></div>
          <span className="nav-brand-name">Melody<span>Path</span></span>
        </div>
        <div className="nav-right">
          {stats && <div className="xp-pill" style={{display:"flex",alignItems:"center",gap:"4px"}}><FiStar size={13} color="#f59e0b"/> {stats.xp} XP</div>}
          {stats && <div className="xp-pill" style={{color:"var(--cyan)",display:"flex",alignItems:"center",gap:"4px"}}><FiZap size={13} color="#f97316"/> {stats.streak}</div>}
          {user?.is_premium ? (
            <span className="badge badge-gold" style={{fontSize:"0.7rem"}}>Premium</span>
          ) : (
            <button className="btn btn-sm" style={{background:"linear-gradient(135deg,#f59e0b,#d97706)",color:"#fff",border:"none"}}
              onClick={()=>router.push("/premium")}>
              Hazte Premium
            </button>
          )}
          <div className="avatar">{user?.name?.[0] || "U"}</div>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Salir</button>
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
          {nav.slice(2,15).map(item=>(
            <button key={item.id} className={`sidebar-item ${active===item.id?"active":""}`} onClick={()=>setActive(item.id)}>
              <span className="icon">{item.icon}</span>{item.label}
            </button>
          ))}
          <span className="sidebar-label">Social</span>
          {nav.slice(15).map(item=>(
            <button key={item.id} className={`sidebar-item ${active===item.id?"active":""}`} onClick={()=>setActive(item.id)}>
              <span className="icon">{item.icon}</span>{item.label}
            </button>
          ))}
          <div className="divider" />
          {user?.role === "admin" && (
            <a href="/admin" className="sidebar-item" style={{display:"flex",alignItems:"center",gap:"8px"}}><span className="icon" style={{display:"flex"}}><FiSettings size={16}/></span>Panel admin</a>
          )}
          <button className="sidebar-item" style={{color:"var(--red)",display:"flex",alignItems:"center",gap:"8px"}} onClick={logout}><span className="icon" style={{display:"flex"}}><FiLogOut size={16}/></span>Cerrar sesión</button>
        </aside>
        <main className="main">
          <OnboardingBanner sectionId={active} />
          <ErrorBoundary key={active} fallbackMessage={`No se pudo cargar la sección: ${active}`}>
            {sections[active]}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
