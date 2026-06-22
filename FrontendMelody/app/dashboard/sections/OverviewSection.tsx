"use client";
/**
 * OverviewSection — Pantalla de inicio del dashboard.
 *
 * Extraído de dashboard/page.tsx. Incluye sus propios hooks
 * (useCountUp, useRouter) para desacoplar del componente padre.
 */
import React from "react";
import { useRouter } from "next/navigation";
import {
  FiStar, FiZap, FiBook, FiTarget, FiClipboard, FiSliders,
  FiBarChart2, FiCheckCircle, FiArrowRight, FiTrendingUp,
} from "react-icons/fi";
import { GiGuitarHead, GiMusicalNotes, GiPianoKeys } from "react-icons/gi";
import Icon from "../../../components/Icon";
import { ReminderBanner } from "../../../components/ReminderBanner";
import { useCountUp } from "../../../hooks/useCountUp";
import type { Stats, User, Instrument, Lesson } from "../types";

interface OverviewSectionProps {
  user: User | null;
  stats: Stats | null;
  selectedInstrument: number | null;
  instruments: Instrument[];
  lessons: Lesson[];
  setActive: (s: string) => void;
  Sk: (props: { w?: string; h?: string; mb?: string; r?: string }) => React.ReactElement;
}

export function OverviewSection({
  user, stats, selectedInstrument, instruments, lessons, setActive, Sk,
}: OverviewSectionProps) {
  const router = useRouter();

  // Animated counters — viven aquí para no duplicar trabajo en el padre
  const xpCount       = useCountUp(stats?.xp ?? 0,                  1400, !!stats);
  const streakCount   = useCountUp(stats?.streak ?? 0,               1000, !!stats);
  const lessonsCount  = useCountUp(stats?.completed_lessons ?? 0,    1200, !!stats);
  const accuracyCount = useCountUp(stats?.accuracy_percent ?? 0,     1300, !!stats);

  const instrName  = (user?.instrument_name  as string | null) || instruments.find((i) => i.id === selectedInstrument)?.name  || null;
  const instrEmoji = (user?.instrument_emoji as string | null) || instruments.find((i) => i.id === selectedInstrument)?.emoji || "";
  const levelColor = stats?.initial_level === "advanced" ? "var(--red)" : stats?.initial_level === "intermediate" ? "#f59e0b" : "var(--green)";
  const levelLabel = stats?.initial_level === "beginner" ? "Principiante" : stats?.initial_level === "intermediate" ? "Intermedio" : stats?.initial_level === "advanced" ? "Avanzado" : null;

  const FLOW = [
    { id:"instrument",  icon:"graphic-eq", label:"Instrumento",  done: !!selectedInstrument },
    { id:"assessment",  icon:"clipboard",  label:"Evaluación",   done: !!stats?.initial_level },
    { id:"ai-lessons",  icon:"ai",         label:"Lecciones IA", done: !!stats?.initial_level },
    { id:"melody-eval", icon:"mic",        label:"Melodías",     done: (stats?.completed_lessons || 0) > 0 },
    { id:"practice",    icon:"music-note", label:"Práctica",     done: false },
  ];
  const currentStep = FLOW.findIndex(s => !s.done);

  return (
    <div className="fade-in">
      <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"6px"}}>
        ¡Hola, <span className="gradient-text">{user?.name || "Músico"}</span>! <GiMusicalNotes style={{display:"inline",verticalAlign:"middle",color:"var(--accent-light)"}}/>
      </h2>
      <p className="text-secondary mb-4">
        Continúa tu camino musical. {stats?.streak ? <><FiZap style={{display:"inline",verticalAlign:"middle",color:"#f97316"}} size={13}/> Racha de {stats.streak} días.</> : ""}
      </p>

      <ReminderBanner streak={stats?.streak ?? 0} />

      {!user?.is_premium && (
        <div className="card mb-5 fade-in-up" style={{
          display:"flex",alignItems:"center",gap:"14px",flexWrap:"wrap",padding:"16px 20px",
          background:"linear-gradient(135deg,rgba(245,158,11,0.12),rgba(217,119,6,0.06))",border:"1px solid rgba(245,158,11,0.35)",
        }}>
          <Icon name="star" size={28} color="#f59e0b" />
          <div style={{flex:1,minWidth:"220px"}}>
            <p style={{fontWeight:700,margin:0,color:"#f59e0b"}}>Hazte Premium</p>
            <p style={{fontSize:"0.8rem",color:"var(--text-secondary)",margin:"2px 0 0"}}>
              Desbloquea lecciones exclusivas y el análisis avanzado de tu progreso.
            </p>
          </div>
          <button className="btn btn-sm" style={{background:"linear-gradient(135deg,#f59e0b,#d97706)",color:"#fff",border:"none"}}
            onClick={() => router.push("/premium")}>
            Ver planes
          </button>
        </div>
      )}

      {/* Demo flow banner */}
      <div className="card mb-5 fade-in-up delay-1" style={{background:"var(--gradient-card)",border:"1px solid var(--accent)",padding:"16px 20px"}}>
        <p style={{fontSize:"0.72rem",letterSpacing:"1px",textTransform:"uppercase",color:"var(--text-muted)",marginBottom:"12px"}}>Flujo de aprendizaje</p>
        <div style={{display:"flex",gap:"4px",alignItems:"center",flexWrap:"wrap"}}>
          {FLOW.map((step, i) => (
            <React.Fragment key={step.id}>
              <button
                onClick={() => setActive(step.id)}
                style={{
                  display:"flex",alignItems:"center",gap:"6px",padding:"6px 12px",
                  borderRadius:"var(--radius-xs)",border:"none",cursor:"pointer",
                  background: i === currentStep ? "var(--accent)" : step.done ? "rgba(16,185,129,0.15)" : "var(--bg-secondary)",
                  color: i === currentStep ? "#fff" : step.done ? "#10b981" : "var(--text-muted)",
                  fontWeight: i === currentStep ? 700 : 400,
                  fontSize:"0.8rem",transition:"var(--transition)",
                  boxShadow: i === currentStep ? "0 0 12px rgba(124,58,237,0.4)" : "",
                }}
              >
                <span><Icon name={step.icon} size={16} /></span>
                <span>{step.label}</span>
                {step.done && <FiCheckCircle size={11} color="#10b981"/>}
              </button>
              {i < FLOW.length - 1 && <FiArrowRight size={13} color="var(--text-muted)" style={{flexShrink:0}}/>}
            </React.Fragment>
          ))}
        </div>
        {currentStep >= 0 && (
          <p style={{fontSize:"0.78rem",color:"var(--accent-light)",marginTop:"10px",fontWeight:600}}>
            → Siguiente: {FLOW[currentStep].label} — <span style={{cursor:"pointer",textDecoration:"underline"}} onClick={() => setActive(FLOW[currentStep].id)}>ir ahora</span>
          </p>
        )}
      </div>

      {/* Instrument + Level badges */}
      {(instrName || levelLabel) && (
        <div style={{display:"flex",gap:"10px",marginBottom:"20px",flexWrap:"wrap"}} className="fade-in-up delay-2">
          {instrName && (
            <div style={{display:"flex",alignItems:"center",gap:"8px",padding:"8px 16px",borderRadius:"var(--radius-sm)",background:"var(--bg-card)",border:"1px solid var(--border)"}}>
              <span style={{fontSize:"1.4rem"}}>{instrEmoji}</span>
              <div>
                <div style={{fontSize:"0.65rem",color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"1px"}}>Mi instrumento</div>
                <div style={{fontWeight:700,color:"var(--accent-light)"}}>{instrName}</div>
              </div>
            </div>
          )}
          {levelLabel && (
            <div style={{display:"flex",alignItems:"center",gap:"8px",padding:"8px 16px",borderRadius:"var(--radius-sm)",background:"var(--bg-card)",border:`1px solid ${levelColor}40`}}>
              <FiBarChart2 size={20} color={levelColor}/>
              <div>
                <div style={{fontSize:"0.65rem",color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"1px"}}>Nivel asignado</div>
                <div style={{fontWeight:700,color:levelColor}}>{levelLabel}</div>
              </div>
            </div>
          )}
          {stats && (
            <div style={{display:"flex",alignItems:"center",gap:"8px",padding:"8px 16px",borderRadius:"var(--radius-sm)",background:"var(--bg-card)",border:"1px solid var(--border)"}}>
              <FiStar size={18} color="#f59e0b"/>
              <div>
                <div style={{fontSize:"0.65rem",color:"var(--text-muted)",textTransform:"uppercase",letterSpacing:"1px"}}>Nivel</div>
                <div style={{fontWeight:700,color:"#f59e0b"}}>Nivel {stats.level} · {stats.xp} XP</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stat Cards */}
      {!stats ? (
        <div className="stats-grid">
          {[0,1,2,3].map(i=>(
            <div key={i} className={`stat-card fade-in-up delay-${i+1}`}>
              <Sk w="36px" h="36px" mb="12px" r="8px"/>
              <Sk w="55%" h="28px" mb="8px"/>
              <Sk w="40%" h="13px"/>
            </div>
          ))}
        </div>
      ) : (
        <div className="stats-grid">
          {[
            {icon:<FiStar size={18} color="#f59e0b"/>, value:xpCount,           label:"XP Total",      cls:"delay-1"},
            {icon:<FiZap  size={18} color="#f97316"/>, value:streakCount,        label:"Días de racha", cls:"delay-2"},
            {icon:<FiBook size={18} color="#60a5fa"/>, value:lessonsCount,       label:"Lecciones",     cls:"delay-3"},
            {icon:<FiTarget size={18} color="#a78bfa"/>,value:`${accuracyCount}%`,label:"Precisión",   cls:"delay-4"},
          ].map((s,i)=>(
            <div key={i} className={`stat-card fade-in-up ${s.cls}`}>
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {stats && (
        <div className="card mb-4 fade-in-up delay-5">
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:"8px"}}>
            <span style={{fontWeight:600}}>Nivel {stats.level}</span>
            <span className="text-muted text-xs">{stats.xp} / {stats.xp_next} XP</span>
          </div>
          <div className="progress-bar"><div className="progress-fill" style={{width:`${stats.xp_percent}%`}} /></div>
        </div>
      )}

      <div className="grid-2 fade-in-up delay-6">
        <div className="card">
          <h3 className="section-title mb-4" style={{display:"flex",alignItems:"center",gap:"8px"}}><FiTarget size={16}/>Próximos pasos</h3>
          {[
            {icon:<GiGuitarHead size={15}/>,text:"Elige tu instrumento",id:"instrument", done:!!selectedInstrument},
            {icon:<FiClipboard size={15}/>,text:"Completa la evaluación inicial",id:"assessment", done:!!stats?.initial_level},
            {icon:<FiSliders size={15}/>,text:"Lecciones personalizadas con IA",id:"ai-lessons", done:false},
            {icon:<FiBarChart2 size={15}/>,text:"Evalúa una melodía con el micrófono",id:"melody-eval", done:false},
            {icon:<GiPianoKeys size={15}/>,text:"Practica identificación de notas",id:"notes", done:false},
          ].map((s,i)=>(
            <div key={i} onClick={()=>setActive(s.id)} style={{display:"flex",alignItems:"center",gap:"12px",padding:"10px",borderRadius:"var(--radius-xs)",cursor:"pointer"}} onMouseEnter={e=>(e.currentTarget.style.background="var(--bg-card-hover)")} onMouseLeave={e=>(e.currentTarget.style.background="")}>
              <span style={{color: s.done ? "#10b981" : "var(--accent-light)"}}>{s.done ? <FiCheckCircle size={15} color="#10b981"/> : s.icon}</span>
              <span className="text-sm" style={{color: s.done ? "var(--text-muted)" : "var(--text-primary)", textDecoration: s.done ? "line-through" : "none"}}>{s.text}</span>
              {!s.done && <FiArrowRight size={13} style={{marginLeft:"auto",color:"var(--accent-light)"}}/>}
            </div>
          ))}
        </div>
        <div className="card">
          <h3 className="section-title mb-4" style={{display:"flex",alignItems:"center",gap:"8px"}}><FiZap size={16}/>Acciones rápidas</h3>
          <div style={{display:"flex",flexDirection:"column",gap:"8px"}}>
            <button className="btn btn-primary btn-sm" style={{justifyContent:"flex-start",gap:"8px"}} onClick={()=>setActive("ai-lessons")}>
              <FiSliders size={14}/>Generar lecciones con IA
            </button>
            <button className="btn btn-secondary btn-sm" style={{justifyContent:"flex-start",gap:"8px"}} onClick={()=>setActive("melody-eval")}>
              <FiBook size={14}/>Evaluar melodía 🎙
            </button>
            <button className="btn btn-secondary btn-sm" style={{justifyContent:"flex-start",gap:"8px"}} onClick={()=>setActive("challenges")}>
              <FiZap size={14}/>Ver retos del día
            </button>
            <button className="btn btn-secondary btn-sm" style={{justifyContent:"flex-start",gap:"8px"}} onClick={()=>setActive("community")}>
              <FiTarget size={14}/>Ver ranking y comunidad
            </button>
          </div>
        </div>
      </div>

      {/* Practice Calendar */}
      {stats && (
        <div className="card mb-4 fade-in-up delay-6" style={{marginTop:"16px"}}>
          <h3 className="section-title mb-3" style={{display:"flex",alignItems:"center",gap:"8px"}}>
            <FiTrendingUp size={15}/>Calendario de práctica
          </h3>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:"4px",maxWidth:"350px"}}>
            {["L","M","X","J","V","S","D"].map(d => (
              <div key={d} style={{textAlign:"center",fontSize:"0.6rem",color:"var(--text-muted)",marginBottom:"2px"}}>{d}</div>
            ))}
            {Array.from({length:28}).map((_,i) => {
              const daysAgo = 27 - i;
              const practiced = stats.streak > 0 && daysAgo < stats.streak;
              const isToday = daysAgo === 0;
              const intensity = practiced ? Math.min(1, 0.3 + (i / 28) * 0.7) : 0;
              return (
                <div key={i} title={`${daysAgo === 0 ? "Hoy" : `Hace ${daysAgo} días`}`} style={{
                  width:"100%",aspectRatio:"1",borderRadius:"3px",
                  background: practiced ? `rgba(16,185,129,${intensity})` : "rgba(255,255,255,0.04)",
                  border: isToday ? "2px solid #10b981" : "1px solid rgba(255,255,255,0.06)",
                }}/>
              );
            })}
          </div>
          <p className="text-xs text-muted mt-2">Últimos 28 días · Racha actual: {stats.streak} días</p>
        </div>
      )}

      {/* Lesson Progress Bar */}
      {stats && lessons.length > 0 && (
        <div className="card fade-in-up delay-6" style={{marginTop:"16px"}}>
          <h3 className="section-title mb-3" style={{display:"flex",alignItems:"center",gap:"8px"}}>
            <FiBook size={15}/>Progreso por nivel
          </h3>
          {["beginner","intermediate","advanced"].map(level => {
            const levelLessons = lessons.filter((l) => (l as { level: string }).level === level);
            const completed = levelLessons.filter((l) => l.completed).length;
            const total = levelLessons.length;
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
            const color = level === "beginner" ? "#10b981" : level === "intermediate" ? "#f59e0b" : "#ef4444";
            const label = level === "beginner" ? "Principiante" : level === "intermediate" ? "Intermedio" : "Avanzado";
            if (total === 0) return null;
            return (
              <div key={level} style={{marginBottom:"12px"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:"4px"}}>
                  <span style={{fontSize:"0.8rem",fontWeight:600,color}}>{label}</span>
                  <span style={{fontSize:"0.75rem",color:"var(--text-muted)"}}>{completed}/{total} · {pct}%</span>
                </div>
                <div style={{height:"8px",background:"var(--bg-secondary)",borderRadius:"99px",overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${pct}%`,background:color,borderRadius:"99px",transition:"width 0.5s"}}/>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
