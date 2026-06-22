"use client";
import React, { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import {
  FiHome, FiClipboard, FiMusic, FiBook, FiTarget, FiSliders,
  FiZap, FiTrendingUp, FiAward, FiUsers, FiSettings, FiLogOut,
  FiStar, FiCheckCircle, FiBarChart2, FiArrowRight, FiRefreshCw
} from "react-icons/fi";
import { GiGuitarHead, GiMusicalNotes, GiPianoKeys } from "react-icons/gi";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar
} from "recharts";
import Icon from "../../components/Icon";
import { useCountUp } from "../../hooks/useCountUp";
import { usePitchDetector } from "../../hooks/usePitchDetector";
import { useHandPose, type FingerFeedback } from "../../hooks/useHandPose";
import { useMetronome } from "../../hooks/useMetronome";
import { useSoundFx } from "../../hooks/useSoundFx";
import { DrumSection } from "../../components/DrumSection";
import { WelcomeSplash, OnboardingBanner } from "../../components/DashboardExtras";
import { PianoSection } from "../../components/PianoSection";
import { GuitarChordsSection } from "../../components/GuitarChordsSection";
import { GuitarTunerSection } from "../../components/GuitarTunerSection";
import { LessonPath } from "../../components/LessonPath";
import { IntervalTrainerSection } from "../../components/IntervalTrainerSection";
import { VocalWarmupSection } from "../../components/VocalWarmupSection";
import { ReminderBanner } from "../../components/ReminderBanner";
import { progressAPI, apiFetch } from "../../lib/api";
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
} from "./sections";

// ── Tutor chat box (standalone — DEBE estar fuera de DashboardPage) ────
// Si este input viviera dentro de AiLessonsSection (que se define de nuevo
// en cada render de DashboardPage), cada letra que escribes dispararía un
// setState en el padre, que recrea AiLessonsSection con una identidad de
// función distinta, y React la desmonta y monta de cero — el input perdía
// el foco después de cada tecla. Al vivir aquí afuera, el estado del chat
// es local a este componente y escribir no afecta al resto del dashboard.
function TutorChatBox() {
  const [chatMessages, setChatMessages] = React.useState<{ role: "user" | "tutor"; text: string }[]>([]);
  const [chatInput, setChatInput] = React.useState("");
  const [chatLoading, setChatLoading] = React.useState(false);
  const [historyLoaded, setHistoryLoaded] = React.useState(false);

  // Carga el historial persistido al montar — antes el chat se perdía al recargar.
  React.useEffect(() => {
    apiFetch("/ai/tutor-chat/history/")
      .then(r => r.json())
      .then(d => {
        if (Array.isArray(d)) setChatMessages(d.map((m: any) => ({ role: m.role, text: m.text })));
      })
      .catch(() => console.error("Error al cargar historial del chat"))
      .finally(() => setHistoryLoaded(true));
  }, []);

  const sendChatMessage = async () => {
    const text = chatInput.trim();
    if (!text || chatLoading) return;
    setChatMessages(prev => [...prev, { role: "user", text }]);
    setChatInput("");
    setChatLoading(true);
    try {
      const res = await apiFetch("/ai/tutor-chat/", { method: "POST", body: JSON.stringify({ message: text }) });
      const data = await res.json();
      setChatMessages(prev => [...prev, { role: "tutor", text: data.reply || "No tengo una respuesta para eso ahora mismo." }]);
    } catch {
      setChatMessages(prev => [...prev, { role: "tutor", text: "No pude conectarme. Intenta de nuevo en un momento." }]);
    } finally {
      setChatLoading(false);
    }
  };

  const clearHistory = async () => {
    setChatMessages([]);
    try { await apiFetch("/ai/tutor-chat/history/", { method: "DELETE" }); } catch {}
  };

  return (
    <div className="card mt-6" style={{padding:"20px"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"6px"}}>
        <h3 className="section-title" style={{display:"flex",alignItems:"center",gap:"8px",margin:0}}>
          <FiSliders size={15}/>Pregúntale a tu tutor
        </h3>
        {chatMessages.length > 0 && (
          <button className="btn-ghost btn-sm" style={{color:"var(--text-muted)",fontSize:"0.75rem"}} onClick={clearHistory}>
            Borrar conversación
          </button>
        )}
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:"10px",maxHeight:"260px",overflowY:"auto",marginBottom:"12px",marginTop:"10px"}}>
        {historyLoaded && chatMessages.length === 0 && (
          <p className="text-secondary text-sm">¿Por qué me recomendaste esto? ¿Tienes algo más fácil? Pregunta lo que quieras.</p>
        )}
        {chatMessages.map((m, i) => (
          <div key={i} style={{
            alignSelf: m.role === "user" ? "flex-end" : "flex-start",
            maxWidth: "85%",
            background: m.role === "user" ? "var(--accent-glow)" : "var(--bg-secondary)",
            border: `1px solid ${m.role === "user" ? "var(--accent)" : "var(--border)"}`,
            borderRadius: "var(--radius-sm)", padding: "8px 12px", fontSize: "0.85rem", lineHeight: 1.5,
          }}>
            {m.text}
          </div>
        ))}
        {chatLoading && <p className="text-xs text-muted">El tutor está escribiendo…</p>}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); sendChatMessage(); }} style={{display:"flex",gap:"8px"}}>
        <input className="form-input" placeholder="Escribe tu pregunta..." value={chatInput}
          onChange={e => setChatInput(e.target.value)} disabled={chatLoading} />
        <button type="submit" className="btn btn-primary btn-sm" disabled={chatLoading || !chatInput.trim()}>Enviar</button>
      </form>
    </div>
  );
}

// ── Types ──────────────────────────────────────────────
import type {
  Question, Instrument, Stats, User, QuizResult, Challenge,
  Badge, RankingEntry, Lesson, Exercise, ExerciseFeedback,
  AiLessonsResponse, RankingHistory,
} from "./types";

// ── Detección de posición de manos (v2.0 Beta) ──────────
const FINGER_STATUS_COLOR: Record<string, string> = { good: "#10b981", warn: "#f59e0b", bad: "#ef4444" };
const OVERALL_COLOR: Record<string, string> = { good: "#10b981", warning: "#f59e0b", bad: "#ef4444", none: "var(--text-muted)" };

function HandPoseCard({ instrumentName, pitch }: {
  instrumentName: string;
  pitch: { note: string; isListening: boolean; cents: number; frequency: number };
}) {
  const hand = useHandPose(instrumentName);
  const { posture } = hand;
  const postureColor = OVERALL_COLOR[posture.overall] || "var(--text-muted)";

  return (
    <div className="card fade-in-up delay-4" style={{border:"1px solid rgba(168,85,247,0.3)",background:"rgba(88,28,135,0.15)"}}>
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"12px",flexWrap:"wrap",gap:"8px"}}>
        <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
          <Icon name="hand" size={24} />
          <div>
            <h3 style={{fontFamily:"var(--font-display)",fontSize:"1rem",margin:0,color:"var(--accent-light)"}}>
              Visión Artificial — Postura de manos
            </h3>
            <span className="badge badge-muted" style={{fontSize:"0.65rem",marginTop:"4px"}}>
              {instrumentName ? `Modo: ${instrumentName}` : "v2.0 Beta"}
            </span>
          </div>
        </div>
        <button
          className={`btn btn-sm ${hand.isActive ? "btn-primary" : "btn-secondary"}`}
          onClick={() => (hand.isActive ? hand.stop() : hand.start())}
          disabled={hand.isLoading}
        >
          {hand.isLoading ? "Cargando modelo…" : hand.isActive ? "Detener cámara" : "Activar cámara"}
        </button>
      </div>

      {hand.error && (
        <p style={{fontSize:"0.8rem",color:"var(--red)",marginBottom:"12px"}}>{hand.error}</p>
      )}

      {!hand.isActive && !hand.error && (
        <p style={{fontSize:"0.82rem",lineHeight:1.6,color:"var(--text-secondary)"}}>
          Activa tu cámara para analizar en tiempo real la posición de tus manos usando <strong>MediaPipe Hands</strong>
          (21 puntos de referencia por mano). Todo se procesa localmente en tu navegador — nada se envía a un servidor.
          {instrumentName && <><br/>Las reglas de postura están adaptadas a <strong>{instrumentName}</strong>.</>}
        </p>
      )}

      {/* Camera feed */}
      <div style={{position:"relative",width:"100%",aspectRatio:"4/3",borderRadius:"var(--radius-sm)",overflow:"hidden",background:"#0a0a18",display: hand.isActive ? "block" : "none"}}>
        <video ref={hand.videoRef} muted playsInline style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",transform:"scaleX(-1)"}}/>
        <canvas ref={hand.canvasRef} style={{position:"absolute",inset:0,width:"100%",height:"100%",transform:"scaleX(-1)"}}/>

        {/* Audio overlay (combined audio+video) */}
        {pitch.isListening && pitch.note && (
          <div style={{position:"absolute",top:8,right:8,background:"rgba(0,0,0,0.7)",borderRadius:"8px",padding:"6px 12px",display:"flex",alignItems:"center",gap:"8px",zIndex:5}}>
            <span style={{fontSize:"1.3rem",fontWeight:900,color: Math.abs(pitch.cents) < 10 ? "#10b981" : "#f59e0b",fontFamily:"var(--font-display)"}}>
              {pitch.note}
            </span>
            <span style={{fontSize:"0.7rem",color:"#a0a0b0",fontFamily:"monospace"}}>{pitch.frequency} Hz</span>
            <span style={{fontSize:"0.7rem",color: Math.abs(pitch.cents) < 10 ? "#10b981" : "#f59e0b"}}>
              {Math.abs(pitch.cents) < 10 ? "✓" : `${pitch.cents > 0 ? "+" : ""}${pitch.cents}¢`}
            </span>
          </div>
        )}

        {/* Overall posture badge on video */}
        {hand.handsDetected > 0 && (
          <div style={{position:"absolute",bottom:8,left:8,background:"rgba(0,0,0,0.7)",borderRadius:"8px",padding:"6px 12px",zIndex:5}}>
            <span style={{fontSize:"0.75rem",fontWeight:700,color:postureColor}}>
              {posture.overall === "good" ? "✓ Postura correcta" : posture.overall === "warning" ? "⚠ Ajusta postura" : "✗ Postura incorrecta"}
            </span>
          </div>
        )}
      </div>

      {/* Overall posture message */}
      {hand.isActive && (
        <div style={{marginTop:"12px",padding:"10px 12px",borderRadius:"var(--radius-xs)",
          background:"rgba(124,58,237,0.08)",border:`1px solid ${postureColor}40`}}>
          <p style={{fontSize:"0.8rem",margin:0,color:postureColor,fontWeight:600}}>
            {hand.handsDetected === 0
              ? "Coloca tu mano frente a la cámara…"
              : posture.message}
          </p>
          {!posture.wristOk && hand.handsDetected > 0 && (
            <p style={{fontSize:"0.75rem",margin:"6px 0 0",color:"#f59e0b"}}>
              ⚠ Muñeca: mantén la muñeca alineada con el antebrazo para prevenir lesiones.
            </p>
          )}
        </div>
      )}

      {/* Per-finger feedback grid */}
      {hand.isActive && posture.fingers.length > 0 && (
        <div style={{marginTop:"10px",display:"grid",gridTemplateColumns:"repeat(5, 1fr)",gap:"6px"}}>
          {posture.fingers.map((f: FingerFeedback, i: number) => (
            <div key={i} style={{
              padding:"8px 4px",textAlign:"center",borderRadius:"var(--radius-xs)",
              background:`${FINGER_STATUS_COLOR[f.status]}15`,
              border:`1px solid ${FINGER_STATUS_COLOR[f.status]}40`,
            }}>
              <div style={{fontSize:"1.1rem",marginBottom:"2px"}}>
                {f.status === "good" ? "✓" : f.status === "warn" ? "⚠" : "✗"}
              </div>
              <div style={{fontSize:"0.65rem",fontWeight:700,color:FINGER_STATUS_COLOR[f.status]}}>
                {f.name}
              </div>
              <div style={{fontSize:"0.55rem",color:"var(--text-muted)",marginTop:"2px",lineHeight:1.2}}>
                {f.message}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Combined audio+video info when both active */}
      {hand.isActive && pitch.isListening && (
        <div style={{marginTop:"10px",padding:"10px 12px",background:"rgba(124,58,237,0.06)",
          borderRadius:"var(--radius-xs)",border:"1px solid rgba(124,58,237,0.15)"}}>
          <p style={{fontSize:"0.78rem",color:"var(--accent-light)",margin:0,fontWeight:600}}>
            <Icon name="mic" size={14} color="var(--accent-light)" />{"+ "}<Icon name="hand" size={14} color="var(--accent-light)" /> Modo combinado activo
          </p>
          <p style={{fontSize:"0.72rem",color:"var(--text-muted)",margin:"4px 0 0"}}>
            Estamos evaluando simultáneamente tu <strong>afinación</strong> (micrófono) y tu <strong>postura</strong> (cámara).
            {pitch.note && hand.handsDetected > 0 && (
              <> Nota detectada: <strong style={{color: Math.abs(pitch.cents) < 10 ? "#10b981" : "#f59e0b"}}>{pitch.note}</strong>
              {" "}{Math.abs(pitch.cents) < 10 ? "afinado" : "desafinado"} | Postura: <strong style={{color:postureColor}}>{posture.overall === "good" ? "correcta" : "necesita ajuste"}</strong>.</>
            )}
          </p>
        </div>
      )}

      <div style={{marginTop:"14px",padding:"10px 12px",background:"rgba(16,185,129,0.08)",
        borderRadius:"var(--radius-xs)",border:"1px solid rgba(16,185,129,0.2)"}}>
        <p style={{fontSize:"0.78rem",color:"#6ee7b7",margin:0}}>
          <Icon name="lightbulb" size={14} color="#6ee7b7" /> <strong>¿Por qué es importante?</strong> La posición incorrecta de manos es la causa principal
          de lesiones como el síndrome del túnel carpiano en músicos. Esta función ayuda a prevenirlo con
          feedback visual en tiempo real, adaptado a tu instrumento.
        </p>
      </div>
    </div>
  );
}

// ── Karaoke Section (standalone — must be OUTSIDE DashboardPage) ────────
interface KaraokeLine { time: number; text: string; notes: string[]; }
interface KaraokeSongData { id?: number; title: string; artist: string; bpm: number; difficulty: string; lines: KaraokeLine[]; }
interface PitchState { note: string; isListening: boolean; cents: number; frequency: number; volume: number; error: string | null; start: () => void; stop: () => void; }

const FALLBACK_SONGS: KaraokeSongData[] = [
  { title:"Feliz Cumpleaños", artist:"Tradicional", bpm:100, difficulty:"Principiante",
    lines:[
      {time:0,  text:"Feliz cumpleaños a ti",         notes:["Sol","Sol","La","Sol","Do","Si"]},
      {time:4,  text:"Feliz cumpleaños a ti",         notes:["Sol","Sol","La","Sol","Re","Do"]},
      {time:8,  text:"Feliz cumpleaños querido amigo", notes:["Sol","Sol","Sol","Mi","Do","Si","La"]},
      {time:12, text:"Feliz cumpleaños a ti",         notes:["Fa","Fa","Mi","Do","Re","Do"]},
    ]
  },
  { title:"Estrellita ¿Dónde Estás?", artist:"Tradicional", bpm:90, difficulty:"Principiante",
    lines:[
      {time:0,  text:"Estrellita, ¿dónde estás?", notes:["Do","Do","Sol","Sol","La","La","Sol"]},
      {time:5,  text:"Me pregunto lo que eres",   notes:["Fa","Fa","Mi","Mi","Re","Re","Do"]},
      {time:10, text:"En el cielo o en el mar",   notes:["Sol","Sol","Fa","Fa","Mi","Mi","Re"]},
      {time:20, text:"Estrellita, ¿dónde estás?", notes:["Do","Do","Sol","Sol","La","La","Sol"]},
      {time:25, text:"Me pregunto lo que eres",   notes:["Fa","Fa","Mi","Mi","Re","Re","Do"]},
    ]
  },
];

function KaraokeSection({ pitch }: { pitch: PitchState }) {
  const [karaokeSongs, setKaraokeSongs] = React.useState<KaraokeSongData[]>([]);
  const [karLoading, setKarLoading]     = React.useState(true);
  const [songIdx, setSongIdx]           = React.useState(0);
  const [karActive, setKarActive]       = React.useState(false);
  const [karLine, setKarLine]           = React.useState(0);
  const [karNote, setKarNote]           = React.useState(0);
  const [karScore, setKarScore]         = React.useState(0);
  const [karTotal, setKarTotal]         = React.useState(0);
  const [karDone, setKarDone]           = React.useState(false);
  const [karHistory, setKarHistory]     = React.useState<{expected:string;got:string;ok:boolean}[]>([]);
  const karTimerRef  = React.useRef<ReturnType<typeof setInterval>|null>(null);
  const karLineRef   = React.useRef(0);
  const karNoteRef   = React.useRef(0);
  const songsRef     = React.useRef<KaraokeSongData[]>([]);
  const songIdxRef   = React.useRef(0);

  // Keep refs in sync so timer callbacks always see fresh values
  React.useEffect(() => { songsRef.current   = karaokeSongs; }, [karaokeSongs]);
  React.useEffect(() => { songIdxRef.current = songIdx;       }, [songIdx]);

  React.useEffect(() => {
    apiFetch("/lessons/karaoke/").then(r => r.json()).then(data => {
      const songs = Array.isArray(data) ? data : (data.results ?? []);
      setKaraokeSongs(songs.length > 0 ? songs : FALLBACK_SONGS);
    }).catch(() => setKaraokeSongs(FALLBACK_SONGS))
      .finally(() => setKarLoading(false));
  }, []);

  const song        = karaokeSongs[songIdx] ?? FALLBACK_SONGS[0];
  const currentLine = song?.lines?.[karLine];

  const stopKaraoke = React.useCallback(() => {
    setKarActive(false);
    if (karTimerRef.current) { clearInterval(karTimerRef.current); karTimerRef.current = null; }
  }, []);

  const startKaraoke = React.useCallback(() => {
    setKarActive(true); setKarLine(0); setKarNote(0);
    setKarScore(0); setKarTotal(0); setKarDone(false); setKarHistory([]);
    karLineRef.current = 0; karNoteRef.current = 0;
    if (!pitch.isListening) pitch.start();

    if (karTimerRef.current) clearInterval(karTimerRef.current);
    const activeSong = songsRef.current[songIdxRef.current] ?? FALLBACK_SONGS[0];
    karTimerRef.current = setInterval(() => {
      const lines = songsRef.current[songIdxRef.current]?.lines ?? activeSong.lines;
      const line  = lines[karLineRef.current];
      if (!line) return;
      karNoteRef.current++;
      if (karNoteRef.current >= line.notes.length) {
        karNoteRef.current = 0;
        karLineRef.current++;
        if (karLineRef.current >= lines.length) {
          setKarDone(true); setKarActive(false);
          if (karTimerRef.current) clearInterval(karTimerRef.current);
          return;
        }
        setKarLine(karLineRef.current);
      }
      setKarNote(karNoteRef.current);
    }, (60 / activeSong.bpm) * 1000);
  }, [pitch]);

  React.useEffect(() => () => { if (karTimerRef.current) clearInterval(karTimerRef.current); }, []);

  // Score tracking
  React.useEffect(() => {
    if (!karActive || karDone || !pitch.isListening || !pitch.note || !currentLine) return;
    const expected = currentLine.notes[karNote];
    if (!expected) return;
    const base  = (n: string) => n.replace(/#/g,"").replace(/b/g,"");
    const match = pitch.note === expected || base(pitch.note) === base(expected);
    setKarHistory(prev => [...prev.slice(-30), { expected, got: pitch.note, ok: match }]);
    setKarTotal(t => t + 1);
    if (match) setKarScore(s => s + 1);
  }, [karNote, karLine, pitch.note, karActive, karDone, pitch.isListening, currentLine]);

  const accuracy    = karTotal > 0 ? Math.round((karScore / karTotal) * 100) : 0;
  const rating      = accuracy >= 90 ? "PERFECTO" : accuracy >= 70 ? "EXCELENTE" : accuracy >= 50 ? "BUENO" : accuracy >= 30 ? "REGULAR" : "SIGUE PRACTICANDO";
  const ratingColor = accuracy >= 90 ? "#10b981"  : accuracy >= 70 ? "#06b6d4"   : accuracy >= 50 ? "#f59e0b" : accuracy >= 30 ? "#f97316" : "#ef4444";

  const Sk = ({ h = "70px" }: { h?: string }) => (
    <div style={{ height: h, borderRadius: "var(--radius-xs)", background: "var(--bg-secondary)", animation: "pulse 1.5s ease-in-out infinite" }} />
  );

  return (
    <div className="fade-in">
      <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"6px",display:"flex",alignItems:"center",gap:"10px"}}>
        <FiMusic size={22}/>Karaoke — Dar la Nota
        <span className="badge badge-accent" style={{fontSize:"0.65rem"}}>Canto</span>
      </h2>
      <p className="text-secondary mb-4">
        Canta siguiendo la letra y las notas. El micrófono detecta tu afinación en tiempo real.
      </p>

      {/* Song selector — agrupado por dificultad para que sea más fácil de escanear */}
      {karLoading && (
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:"10px",marginBottom:"16px"}}>
          {[0,1,2].map(i => <div key={i} className="card"><Sk /></div>)}
        </div>
      )}

      {!karLoading && karaokeSongs.length === 0 && (
        <div className="card" style={{marginBottom:"16px"}}>
          <p className="text-secondary">No hay canciones disponibles. El admin puede agregar desde el panel.</p>
        </div>
      )}

      {!karLoading && karaokeSongs.length > 0 && (() => {
        const LEVEL_ORDER = ["Principiante", "Intermedio", "Avanzado"];
        const LEVEL_COLOR: Record<string, string> = { Principiante: "var(--green)", Intermedio: "#f59e0b", Avanzado: "var(--red)" };
        const levels = [...LEVEL_ORDER, ...Array.from(new Set(karaokeSongs.map(s => s.difficulty))).filter(d => !LEVEL_ORDER.includes(d))];

        return levels.map(level => {
          const songsInLevel = karaokeSongs.filter(s => s.difficulty === level);
          if (songsInLevel.length === 0) return null;
          const levelColor = LEVEL_COLOR[level] || "var(--text-muted)";
          return (
            <div key={level} style={{marginBottom:"22px"}}>
              <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"10px"}}>
                <span style={{width:"8px",height:"8px",borderRadius:"50%",background:levelColor,flexShrink:0}}/>
                <h3 style={{fontSize:"0.78rem",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.5px",color:"var(--text-secondary)",margin:0}}>{level}</h3>
                <span className="text-xs text-muted">({songsInLevel.length})</span>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:"10px"}}>
                {songsInLevel.map((s) => {
                  const i = karaokeSongs.indexOf(s);
                  const isSelected = songIdx === i;
                  return (
                    <button key={i}
                      onClick={() => { setSongIdx(i); stopKaraoke(); setKarDone(false); }}
                      className="card"
                      style={{
                        textAlign:"left",cursor:"pointer",padding:"12px 14px",
                        border: isSelected ? "2px solid var(--accent)" : "1px solid var(--border)",
                        borderLeftColor: levelColor, borderLeftWidth:"3px", borderLeftStyle:"solid",
                        background: isSelected ? "var(--accent-glow)" : "var(--bg-card)",
                        transition:"all 0.2s",
                      }}>
                      <div style={{display:"flex",alignItems:"center",gap:"6px",marginBottom:"2px"}}>
                        <FiMusic size={11} color={levelColor} style={{flexShrink:0}}/>
                        <div style={{fontWeight:700,fontSize:"0.85rem",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.title}</div>
                        {isSelected && <FiCheckCircle size={14} color="var(--accent-light)" style={{marginLeft:"auto",flexShrink:0}}/>}
                      </div>
                      <div style={{fontSize:"0.72rem",color:"var(--text-muted)"}}>{s.artist}</div>
                      <div style={{display:"flex",gap:"6px",marginTop:"6px"}}>
                        <span className="badge badge-muted" style={{fontSize:"0.6rem"}}>{s.bpm} BPM</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        });
      })()}

      {/* Main karaoke display */}
      <div className="card" style={{background:"linear-gradient(180deg,#0a0a1a,#1a0a2e)",border:"1px solid rgba(124,58,237,0.3)",overflow:"hidden"}}>

        {/* Title bar */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 18px",borderBottom:"1px solid rgba(124,58,237,0.2)"}}>
          <div>
            <div style={{fontFamily:"var(--font-display)",fontSize:"1.1rem",fontWeight:800}}>{song?.title}</div>
            <div style={{fontSize:"0.75rem",color:"var(--text-muted)"}}>{song?.artist}</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:"16px"}}>
            {karActive && (
              <div style={{textAlign:"center"}}>
                <div style={{fontSize:"1.8rem",fontWeight:900,fontFamily:"var(--font-display)",color:ratingColor}}>{accuracy}%</div>
                <div style={{fontSize:"0.65rem",color:ratingColor,fontWeight:700}}>{rating}</div>
              </div>
            )}
            <button
              className={`btn btn-sm ${karActive ? "btn-secondary" : "btn-primary"}`}
              onClick={karActive ? stopKaraoke : startKaraoke}>
              {karActive ? "Parar" : "Cantar"}
            </button>
          </div>
        </div>

        {/* Pitch bars */}
        {karActive && !karDone && (
          <div style={{padding:"10px 18px",background:"rgba(0,0,0,0.3)"}}>
            <div style={{display:"flex",gap:"3px",alignItems:"flex-end",height:"50px"}}>
              {karHistory.slice(-25).map((h, i) => (
                <div key={i} style={{
                  flex:1,minWidth:"8px",
                  height:`${30 + (i / 25) * 20}px`,
                  background: h.ok ? "linear-gradient(180deg,#10b981,#06b6d4)" : "linear-gradient(180deg,#f97316,#ef4444)",
                  borderRadius:"3px 3px 0 0",
                  opacity: 0.5 + (i / 25) * 0.5,
                  transition:"height 0.15s",
                }}/>
              ))}
              {karHistory.length === 0 && (
                <div style={{width:"100%",textAlign:"center",color:"var(--text-muted)",fontSize:"0.75rem",paddingBottom:"12px"}}>
                  Canta para ver tu afinación aquí...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Lyrics */}
        <div style={{padding:"20px 18px",minHeight:"140px",display:"flex",flexDirection:"column",justifyContent:"center",textAlign:"center"}}>
          {!karActive && !karDone && (
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"14px"}}>
              <div style={{width:"56px",height:"56px",borderRadius:"50%",background:"rgba(124,58,237,0.15)",border:"1px solid rgba(124,58,237,0.4)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                <FiMusic size={24} color="#a855f7"/>
              </div>
              <div style={{display:"flex",gap:"8px"}}>
                {song?.difficulty && <span className="badge badge-muted" style={{fontSize:"0.65rem"}}>{song.difficulty}</span>}
                {song?.bpm && <span className="badge badge-muted" style={{fontSize:"0.65rem"}}>{song.bpm} BPM</span>}
                {song?.lines && <span className="badge badge-muted" style={{fontSize:"0.65rem"}}>{song.lines.length} líneas</span>}
              </div>
              {song?.lines?.[0]?.text && (
                <p style={{fontSize:"0.85rem",color:"var(--text-secondary)",fontStyle:"italic",maxWidth:"320px"}}>
                  "{song.lines[0].text}…"
                </p>
              )}
              <p style={{fontSize:"0.9rem",color:"var(--text-muted)"}}>
                Presiona <strong>"Cantar"</strong> arriba para empezar
              </p>
            </div>
          )}

          {karActive && currentLine && (
            <>
              {karLine > 0 && (
                <p style={{fontSize:"0.85rem",color:"var(--text-muted)",marginBottom:"8px",opacity:0.5}}>
                  {song.lines[karLine - 1]?.text}
                </p>
              )}
              <p style={{fontSize:"1.4rem",fontWeight:800,fontFamily:"var(--font-display)",color:"#fff",marginBottom:"8px",
                textShadow:"0 0 20px rgba(124,58,237,0.6)"}}>
                {currentLine.text}
              </p>
              {karLine < song.lines.length - 1 && (
                <p style={{fontSize:"0.85rem",color:"var(--text-muted)",opacity:0.5}}>
                  {song.lines[karLine + 1]?.text}
                </p>
              )}
              {/* Note pills */}
              <div style={{marginTop:"14px",display:"flex",justifyContent:"center",gap:"6px",flexWrap:"wrap"}}>
                {currentLine.notes.map((n, i) => {
                  const isCur = i === karNote, isPast = i < karNote;
                  return (
                    <span key={i} style={{
                      padding:"4px 10px",borderRadius:"var(--radius-xs)",fontSize:"0.75rem",fontWeight:700,
                      background: isCur ? "#7c3aed" : isPast ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.05)",
                      color:      isCur ? "#fff"    : isPast ? "#10b981"              : "var(--text-muted)",
                      border:     isCur ? "1px solid #a855f7" : "1px solid transparent",
                      transform:  isCur ? "scale(1.15)" : "scale(1)",
                      transition:"all 0.15s",
                    }}>{n}</span>
                  );
                })}
              </div>
              {/* Live note comparison */}
              <div style={{marginTop:"12px",display:"flex",justifyContent:"center",alignItems:"center",gap:"12px"}}>
                <span style={{fontSize:"0.7rem",color:"var(--text-muted)"}}>Tu nota:</span>
                <span style={{fontSize:"1.5rem",fontWeight:900,fontFamily:"var(--font-display)",
                  color: pitch.note === currentLine.notes[karNote] ? "#10b981" : pitch.note ? "#f59e0b" : "var(--text-muted)"}}>
                  {pitch.note || "—"}
                </span>
                <span style={{fontSize:"0.7rem",color:"var(--text-muted)"}}>Objetivo:</span>
                <span style={{fontSize:"1.5rem",fontWeight:900,fontFamily:"var(--font-display)",color:"#a855f7"}}>
                  {currentLine.notes[karNote] || "—"}
                </span>
              </div>
            </>
          )}

          {/* Results */}
          {karDone && (
            <div style={{padding:"20px"}}>
              <div style={{fontSize:"3rem",fontWeight:900,fontFamily:"var(--font-display)",color:ratingColor,marginBottom:"8px"}}>
                {accuracy}%
              </div>
              <div style={{fontSize:"1.3rem",fontWeight:800,color:ratingColor,marginBottom:"4px"}}>{rating}</div>
              <div style={{fontSize:"0.85rem",color:"var(--text-muted)",marginBottom:"16px"}}>
                {karScore} de {karTotal} notas correctas · {song?.title}
              </div>
              <div style={{display:"flex",gap:"10px",justifyContent:"center"}}>
                <button className="btn btn-primary" onClick={startKaraoke}>Cantar de nuevo</button>
                <button className="btn btn-secondary" onClick={() => { setSongIdx(i => (i + 1) % Math.max(karaokeSongs.length, 1)); setKarDone(false); }}>
                  Siguiente canción →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── HU-009: Note Trainer Section (standalone — mismo motivo que KaraokeSection) ──
// Antes vivía como `const NoteTrainerSection = () => {...}` dentro de
// DashboardPage, con su propio useState para `micMode`. Activar el
// micrófono llama a pitch.start(), que actualiza estado del hook
// compartido cada ~80ms y eso re-renderiza DashboardPage — lo que
// recreaba esta sección desde cero y reseteaba `micMode` a false casi
// de inmediato. El botón "Activar micrófono" parecía no hacer nada (se
// prendía y se apagaba solo). Al vivir aquí afuera con su propio estado
// local, activar el micrófono ya no se autocancela.
const NOTES = ["Do","Re","Mi","Fa","Sol","La","Si"];

function NoteTrainerSection({ pitch, sfx }: { pitch: PitchState; sfx: { playCorrect: () => void; playWrong: () => void; playNote: (note: string, duration?: number, octaveShift?: number) => void } }) {
  const [currentNote, setCurrentNote] = React.useState("");
  const [noteAnswer, setNoteAnswer] = React.useState("");
  const [noteFeedback, setNoteFeedback] = React.useState<"correct"|"wrong"|null>(null);
  const [noteScore, setNoteScore] = React.useState({correct:0,total:0});
  const [micMode, setMicMode]           = React.useState(false);
  const [autoMatched, setAutoMatched]   = React.useState(false);
  const autoRef                         = React.useRef<ReturnType<typeof setTimeout>|null>(null);
  const nextNoteRef                     = React.useRef<ReturnType<typeof setTimeout>|null>(null);

  const pickNote = React.useCallback(() => {
    setCurrentNote(NOTES[Math.floor(Math.random()*NOTES.length)]);
    setNoteAnswer(""); setNoteFeedback(null);
  }, []);

  // Elige una nota nueva cada vez que se entra a esta pestaña (al montar).
  React.useEffect(() => { pickNote(); }, [pickNote]);

  // Apaga el micrófono al salir de esta pestaña (al desmontar), por las
  // mismas razones que en Karaoke/Metrónomo. Importante: la dependencia es
  // `pitch.stop` (estable, useCallback con deps []), NO el objeto `pitch`
  // completo — ese se recrea en cada render de DashboardPage, así que
  // usarlo como dependencia dispararía el cleanup (y pararía el mic) en
  // cada render en vez de solo al desmontar.
  React.useEffect(() => () => {
    pitch.stop();
    if (autoRef.current) clearTimeout(autoRef.current);
    if (nextNoteRef.current) clearTimeout(nextNoteRef.current);
  }, [pitch.stop]);

  // Auto-answer via mic: if detected note matches target for 1.2s
  React.useEffect(() => {
    if (!micMode || !pitch.isListening || !pitch.note || !currentNote) return;
    const base = (n: string) => n.replace("#","").replace("b","");
    const match = pitch.note === currentNote ||
                  pitch.note === currentNote + "#" ||
                  base(pitch.note) === base(currentNote);
    if (match && !noteFeedback && !autoMatched) {
      if (!autoRef.current) {
        autoRef.current = setTimeout(() => {
          setAutoMatched(true);
          setNoteAnswer(currentNote);
          setNoteFeedback("correct");
          setNoteScore(s => ({correct: s.correct+1, total: s.total+1}));
          autoRef.current = null;
          nextNoteRef.current = setTimeout(() => { setAutoMatched(false); pickNote(); }, 1400);
        }, 1200);
      }
    } else {
      if (autoRef.current) { clearTimeout(autoRef.current); autoRef.current = null; }
    }
  }, [pitch.note, currentNote, noteFeedback, micMode, pitch.isListening, autoMatched, pickNote]);

  const handleNoteAnswer = (note: string) => {
    if (noteFeedback) return;
    setNoteAnswer(note);
    const correct = note === currentNote;
    setNoteFeedback(correct ? "correct" : "wrong");
    setNoteScore(s => ({correct: s.correct+(correct?1:0), total: s.total+1}));
    correct ? sfx.playCorrect() : sfx.playWrong();
    nextNoteRef.current = setTimeout(() => pickNote(), 1200);
  };

  const WHITE_KEYS = ["Do","Re","Mi","Fa","Sol","La","Si"];
  const BLACK_KEYS: Record<number,string> = {0:"Do#",1:"Re#",3:"Fa#",4:"Sol#",5:"La#"};

  // Tuner needle position: cents range -50..+50 → 0..100%
  const needlePos = Math.max(0, Math.min(100, 50 + (pitch.cents ?? 0)));
  const centsColor = Math.abs(pitch.cents) < 10 ? "#10b981" : Math.abs(pitch.cents) < 25 ? "#f59e0b" : "#ef4444";
  const pitchMatchesTarget = pitch.note && currentNote && (
    pitch.note === currentNote || pitch.note.replace("#","") === currentNote
  );

  return (
    <div className="fade-in">
      <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"8px",display:"flex",alignItems:"center",gap:"10px"}}>
        <GiPianoKeys size={22}/>Identificación de Notas
        <span className="badge badge-accent" style={{fontSize:"0.65rem",marginLeft:"4px"}}>Web Audio API</span>
      </h2>
      <p className="text-secondary mb-4">Entrena tu oído musical. Usa el teclado o activa el micrófono para detección automática.</p>

      {/* Score + mode toggle */}
      <div style={{display:"flex",gap:"12px",alignItems:"center",marginBottom:"20px",flexWrap:"wrap"}}>
        <div className="stat-card fade-in-up delay-1" style={{minWidth:"110px",textAlign:"center"}}>
          <div className="stat-icon"><FiCheckCircle size={18} color="#10b981"/></div>
          <div className="stat-value">{noteScore.correct}</div>
          <div className="stat-label">Correctas</div>
        </div>
        <div className="stat-card fade-in-up delay-2" style={{minWidth:"110px",textAlign:"center"}}>
          <div className="stat-icon"><FiTarget size={18} color="#a78bfa"/></div>
          <div className="stat-value">{noteScore.total > 0 ? Math.round(noteScore.correct/noteScore.total*100) : 0}%</div>
          <div className="stat-label">Precisión</div>
        </div>
        <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>
          <button className="btn btn-secondary btn-sm" onClick={() => setNoteScore({correct:0,total:0})}>
            <FiRefreshCw size={13}/>Reiniciar
          </button>
          <button
            className={`btn btn-sm ${micMode ? "btn-primary" : "btn-secondary"}`}
            style={{display:"flex",alignItems:"center",gap:"6px"}}
            onClick={() => {
              if (micMode) { pitch.stop(); setMicMode(false); }
              else { pitch.start(); setMicMode(true); }
            }}
          >
            {micMode ? <><FiSliders size={13}/>Detener micrófono</> : <><FiSliders size={13}/>Activar micrófono</>}
          </button>
        </div>
      </div>

      {pitch.error && (
        <div style={{background:"rgba(239,68,68,0.1)",border:"1px solid var(--red)",borderRadius:"var(--radius-sm)",padding:"10px 14px",marginBottom:"16px",color:"var(--red)",fontSize:"0.875rem"}}>
          {pitch.error}
        </div>
      )}

      <div style={{display:"flex",gap:"20px",flexWrap:"wrap",alignItems:"flex-start"}}>

        {/* ── Mic Tuner Panel ────────────────────── */}
        {micMode && (
          <div className="card fade-in-up" style={{flex:"1",minWidth:"260px",maxWidth:"320px",textAlign:"center",padding:"24px"}}>
            <p className="text-xs text-muted mb-3" style={{letterSpacing:"1px",textTransform:"uppercase"}}>
              {pitch.isListening ? "Escuchando..." : "Iniciando..."}
            </p>

            {/* Detected note — big */}
            <div style={{
              fontFamily:"var(--font-display)",fontSize:"4rem",fontWeight:900,
              color: pitch.note ? (pitchMatchesTarget ? "#10b981" : "var(--text-primary)") : "var(--text-muted)",
              transition:"color 0.3s",marginBottom:"4px",lineHeight:1,
            }}>
              {pitch.note || "—"}
            </div>

            {/* Frequency */}
            <div style={{fontSize:"0.8rem",color:"var(--text-muted)",marginBottom:"16px",fontFamily:"monospace"}}>
              {pitch.frequency > 0 ? `${pitch.frequency} Hz` : "—"}
            </div>

            {/* Tuner rail (cents) */}
            <div style={{marginBottom:"14px"}}>
              <div style={{position:"relative",height:"6px",background:"var(--border)",borderRadius:"99px",marginBottom:"4px"}}>
                <div style={{position:"absolute",left:"50%",top:"-2px",width:"2px",height:"10px",background:"var(--border-light)",borderRadius:"1px"}}/>
                <div style={{
                  position:"absolute",top:"-4px",left:`${needlePos}%`,
                  width:"14px",height:"14px",background:centsColor,
                  borderRadius:"50%",transform:"translateX(-50%)",
                  transition:"left 0.1s,background 0.2s",
                  boxShadow:`0 0 8px ${centsColor}80`,
                }}/>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:"0.65rem",color:"var(--text-muted)"}}>
                <span>-50¢</span><span style={{color:centsColor,fontWeight:600}}>{pitch.cents > 0 ? "+" : ""}{pitch.cents}¢</span><span>+50¢</span>
              </div>
            </div>

            {/* Volume bar */}
            <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"16px"}}>
              <FiSliders size={12} color="var(--text-muted)"/>
              <div style={{flex:1,height:"4px",background:"var(--border)",borderRadius:"99px",overflow:"hidden"}}>
                <div style={{width:`${Math.min(100,pitch.volume/2.55)}%`,height:"100%",background:"var(--gradient-main)",transition:"width 0.05s",borderRadius:"99px"}}/>
              </div>
            </div>

            {/* Match indicator */}
            {pitch.note && currentNote && (
              <div style={{
                padding:"8px 14px",borderRadius:"var(--radius-sm)",
                background: pitchMatchesTarget ? "rgba(16,185,129,0.15)" : "rgba(124,58,237,0.1)",
                border:`1px solid ${pitchMatchesTarget ? "var(--green)" : "var(--border)"}`,
                fontSize:"0.8rem",fontWeight:600,
                color: pitchMatchesTarget ? "var(--green)" : "var(--text-secondary)",
              }}>
                {pitchMatchesTarget ? `✓ ¡${pitch.note} detectada! Espera...` : `Buscando: ${currentNote}`}
              </div>
            )}
          </div>
        )}

        {/* ── Quiz card ─────────────────────────── */}
        <div className="card fade-in-up delay-2" style={{flex:"1",minWidth:"280px",maxWidth:"600px",textAlign:"center",padding:"28px"}}>
          <p className="text-secondary text-sm mb-2">¿Cuál es esta nota?</p>
          <div style={{fontFamily:"var(--font-display)",fontSize:"4rem",fontWeight:900,marginBottom:"8px"}} className="gradient-text">
            {currentNote ? "♪" : "?"}
          </div>
          {currentNote && !noteFeedback && (
            <button className="btn btn-sm btn-secondary mb-3" style={{fontSize:"0.75rem",gap:"4px"}}
              onClick={() => sfx.playNote(currentNote)}>
              <Icon name="music-note" size={14} /> Escuchar nota
            </button>
          )}
          <div style={{fontSize:"1rem",fontWeight:600,marginBottom:"20px",color:"var(--text-muted)",letterSpacing:"2px"}}>
            {noteFeedback === "correct" && <span style={{color:"var(--green)"}}>✓ ¡Correcto!</span>}
            {noteFeedback === "wrong"   && <span style={{color:"var(--red)"}}>✗ Era: {currentNote}</span>}
            {!noteFeedback && (micMode ? `Toca o canta ${currentNote}` : "Selecciona en el teclado")}
          </div>

          {/* Piano keyboard */}
          <div style={{position:"relative",height:"120px",display:"flex",justifyContent:"center",marginBottom:"20px"}}>
            <div style={{position:"relative",display:"flex",gap:"3px"}}>
              {WHITE_KEYS.map((note,i) => {
                const isAnswer  = noteAnswer === note;
                const isCorrect = noteFeedback==="correct" && isAnswer;
                const isWrong   = noteFeedback==="wrong"   && isAnswer;
                const isTarget  = noteFeedback==="wrong"   && note === currentNote;
                const isMicHit  = micMode && pitch.note === note && pitch.isListening;
                let bg = "#f8f8f8";
                if (isCorrect || isTarget) bg = "#10b981";
                else if (isWrong) bg = "#ef4444";
                else if (isMicHit) bg = "#a78bfa";
                return (
                  <button key={note} onClick={() => handleNoteAnswer(note)}
                    style={{width:"52px",height:"110px",background:bg,border:"1px solid #ccc",borderRadius:"0 0 8px 8px",cursor:noteFeedback?"default":"pointer",color:"#222",fontSize:"0.75rem",fontWeight:700,display:"flex",alignItems:"flex-end",justifyContent:"center",paddingBottom:"10px",position:"relative",zIndex:1,transition:"all 0.15s",boxShadow:isCorrect||isTarget?"0 0 12px rgba(16,185,129,0.5)":isMicHit?"0 0 14px rgba(167,139,250,0.7)":""}}>
                    {note}
                  </button>
                );
              })}
              {Object.entries(BLACK_KEYS).map(([posStr,note]) => {
                const pos  = Number(posStr);
                const left = pos*55 + 36;
                const isMicHit = micMode && pitch.note === note && pitch.isListening;
                return (
                  <button key={note} onClick={() => handleNoteAnswer(note)}
                    style={{position:"absolute",top:0,left:`${left}px`,width:"32px",height:"70px",background:isMicHit?"#7c3aed":"#1a1a2e",borderRadius:"0 0 5px 5px",cursor:noteFeedback?"default":"pointer",color:"#fff",fontSize:"0.6rem",fontWeight:700,zIndex:2,border:"none",display:"flex",alignItems:"flex-end",justifyContent:"center",paddingBottom:"6px",transition:"all 0.15s",boxShadow:isMicHit?"0 0 14px rgba(124,58,237,0.8)":""}}>
                    {note}
                  </button>
                );
              })}
            </div>
          </div>
          <button className="btn btn-primary" onClick={pickNote}>Siguiente nota →</button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [active, setActive] = useState("overview");
  const [user, setUser] = useState<User | null>(null);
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
  const [questions, setQuestions] = useState<Question[]>([]);
  const [assessmentInstrument, setAssessmentInstrument] = useState<string | null>(null);
  const [assessmentAlreadyDone, setAssessmentAlreadyDone] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizDone, setQuizDone] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [quizIdx, setQuizIdx] = useState(0);

  // Instruments
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [selectedInstrument, setSelectedInstrument] = useState<number | null>(null);

  // Stats
  const [stats, setStats] = useState<Stats | null>(null);

  // Challenges
  const [challenges, setChallenges] = useState<Challenge[]>([]);

  // Badges
  const [badges, setBadges] = useState<Badge[]>([]);

  // Ranking
  const [ranking, setRanking] = useState<RankingEntry[]>([]);
  const [myRankingHistory, setMyRankingHistory] = useState<RankingHistory[]>([]);

  // Lessons
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  // AI Personalized Lessons
  const [aiLessons, setAiLessons] = useState<AiLessonsResponse | null>(null);
  const [aiLessonsLoading, setAiLessonsLoading] = useState(false);
  const [aiLessonsError, setAiLessonsError] = useState(false);
  const lastShownLessonIdsRef = useRef<number[]>([]);
  const [feedbackLessonIds, setFeedbackLessonIds] = useState<Set<number>>(new Set());

  // Exercises
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [exModule, setExModule] = useState<string | null>(null);
  const [exIdx, setExIdx] = useState(0);
  const [exAnswer, setExAnswer] = useState("");
  const [exFeedback, setExFeedback] = useState<ExerciseFeedback | null>(null);
  const [exScore, setExScore] = useState({correct:0,total:0});
  const [exDone, setExDone] = useState(false);

  // HU-009: Note trainer — el estado vive ahora dentro del componente
  // standalone NoteTrainerSection (ver más abajo), no aquí.

  // ── Confetti ──────────────────────────────────────────
  const [showConfetti, setShowConfetti] = useState(false);
  useEffect(() => {
    if (quizDone || exDone) {
      setShowConfetti(true);
      const t = setTimeout(() => setShowConfetti(false), 4500);
      return () => clearTimeout(t);
    }
  }, [quizDone, exDone]);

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
    apiFetch("/auth/me/").then(r => r.json()).then(d => { setUser(d); if (d.instrument) setSelectedInstrument(d.instrument); });
  }, []);

  // ── Load data by section ──────────────────────────────
  useEffect(() => {
    // Al cambiar de sección, apaga el micrófono del afinador (usePitchDetector).
    // Antes, si salías de Karaoke (o de Práctica libre) sin pulsar "Parar",
    // el detector se quedaba escuchando en segundo plano para siempre y sus
    // actualizaciones de estado cada ~80ms re-renderizaban TODO el dashboard
    // sin parar — eso es lo que se veía como la pantalla "parpadeando" al
    // entrar a Lecciones IA (o a cualquier otra sección) después de Karaoke.
    if (active !== "karaoke" && active !== "practice" && active !== "tuner" && active !== "chords" && active !== "warmup") {
      pitch.stop();
    }
    // Mismo problema que el pitch detector: el metrónomo usa un setTimeout
    // que se reprograma a sí mismo y actualiza estado en cada tick. Si lo
    // dejas corriendo y cambias de pestaña, provoca el mismo parpadeo en
    // cualquier otra sección.
    if (active !== "metronome" && metronome.isPlaying) {
      metronome.stop();
    }
    if (active === "assessment") {
      apiFetch("/assessment/initial/").then(r => r.json()).then(d => {
        setQuestions(d.questions ?? []);
        setAssessmentInstrument(d.instrument ?? null);
        setAssessmentAlreadyDone(d.already_done ?? false);
      }).catch(() => toast.error("Error al cargar evaluación"));
    }
    if (active === "instrument") {
      apiFetch("/instruments/").then(r => r.json()).then(d => setInstruments(Array.isArray(d) ? d : d.results || [])).catch(() => toast.error("Error al cargar instrumentos"));
    }
    if (active === "progress" || active === "overview") {
      apiFetch("/progress/stats/").then(r => r.json()).then(setStats).catch(() => toast.error("Error al cargar estadísticas"));
    }
    if (active === "progress") {
      // Para el panel de Análisis Avanzado (Premium): promedio de XP de la comunidad
      apiFetch("/ranking/").then(r => r.json()).then(d => setRanking(Array.isArray(d) ? d : [])).catch(() => toast.error("Error al cargar ranking"));
    }
    if (active === "challenges") {
      apiFetch("/challenges/").then(r => r.json()).then(d => setChallenges(Array.isArray(d) ? d : [])).catch(() => toast.error("Error al cargar retos"));
    }
    if (active === "badges") {
      apiFetch("/badges/user/").then(r => r.json()).then(d => setBadges(Array.isArray(d) ? d : [])).catch(() => toast.error("Error al cargar insignias"));
    }
    if (active === "community") {
      apiFetch("/ranking/").then(r => r.json()).then(d => setRanking(Array.isArray(d) ? d : [])).catch(() => toast.error("Error al cargar ranking"));
      apiFetch("/ranking/history/").then(r => r.json()).then(d => setMyRankingHistory(Array.isArray(d) ? d : [])).catch(() => toast.error("Error al cargar historial de ranking"));
    }
    if (active === "lessons") {
      apiFetch("/lessons/").then(r => r.json()).then(d => setLessons(Array.isArray(d) ? d : d.results || [])).catch(() => toast.error("Error al cargar lecciones"));
    }
    if (active === "ai-lessons") {
      fetchAiLessons();
    }
    if (active === "exercises") {
      apiFetch("/exercises/").then(r => r.json()).then(d => { const list = Array.isArray(d) ? d : d.results || []; setExercises(list); setExModule(null); setExIdx(0); setExAnswer(""); setExFeedback(null); setExDone(false); setExScore({correct:0,total:0}); }).catch(() => toast.error("Error al cargar ejercicios"));
    }
  }, [active]);

  const logout = () => { Cookies.remove("access_token"); Cookies.remove("refresh_token"); router.push("/login"); };

  // ── Submit assessment ─────────────────────────────────
  const handleSubmitAssessment = async () => {
    const payload = questions.map(q => ({ question_id: q.id, answer: answers[q.id] || "" }));
    const res = await apiFetch("/assessment/initial/submit/", { method: "POST", body: JSON.stringify({ answers: payload }) });
    const data = await res.json();
    if (res.ok) {
      setQuizResult(data); setQuizDone(true);
      toast.success(`¡Nivel asignado: ${data.assigned_level_display}! Cargando tus lecciones IA... 🤖`);
      // Auto-redirigir a lecciones personalizadas con IA después de 2.5s
      setTimeout(() => setActive("ai-lessons"), 2500);
    }
    else { toast.error(data.detail || "Error al enviar evaluación"); }
  };

  // ── Select instrument ─────────────────────────────────
  const handleSelectInstrument = async (id: number) => {
    setSelectedInstrument(id);
    const res = await apiFetch("/auth/me/instrument/", { method: "PATCH", body: JSON.stringify({ instrument: id }) });
    if (res.ok) {
      toast.success("¡Instrumento guardado! Ahora completa tu evaluación inicial 🎯");
      // Reset assessment state so it reloads with instrument-specific questions
      setQuestions([]);
      setAnswers({});
      setQuizIdx(0);
      setQuizDone(false);
      setQuizResult(null);
      setTimeout(() => setActive("assessment"), 800);
    } else {
      toast.error("No se pudo guardar el instrumento");
    }
  };

  // ── Complete challenge ────────────────────────────────
  const handleCompleteChallenge = async (id: number) => {
    const res = await apiFetch(`/challenges/${id}/complete/`, { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      toast.success(data.message || "¡Reto avanzado!");
      apiFetch("/challenges/").then(r => r.json()).then(d => setChallenges(Array.isArray(d) ? d : []));
    }
  };

  // ── Complete lesson ───────────────────────────────────
  const handleCompleteLesson = async (id: number) => {
    const res = await apiFetch(`/lessons/${id}/complete/`, { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      toast.success(data.message || `¡Lección completada! +${data.xp_earned} XP`);
      setLessons(ls => ls.map(l => l.id===id ? {...l, completed:true} : l));
      apiFetch("/progress/stats/").then(r=>r.json()).then(setStats);
    } else { toast.error(data.detail || "Error"); }
  };

  // ── Submit exercise ───────────────────────────────────
  const handleSubmitExercise = async (ex: any) => {
    if (!exAnswer) { toast.error("Selecciona una respuesta"); return; }
    const res = await apiFetch(`/exercises/${ex.id}/submit/`, { method:"POST", body: JSON.stringify({answer: exAnswer}) });
    const data = await res.json();
    if (res.ok) {
      setExFeedback(data);
      setExScore(s => ({correct: s.correct+(data.is_correct?1:0), total: s.total+1}));
      if (data.is_correct) toast.success(`¡Correcto! +${data.xp_earned} XP 🎉`);
      else toast.error("Respuesta incorrecta 😕");
    }
  };

  const handleNextExercise = (total: number) => {
    if (exIdx >= total-1) { setExDone(true); return; }
    setExIdx(i => i+1);
    setExAnswer("");
    setExFeedback(null);
  };

  // ── Fetch AI Lessons ─────────────────────────────────
  const fetchAiLessons = () => {
    setAiLessonsLoading(true);
    setAiLessons(null);
    setAiLessonsError(false);
    const recent = lastShownLessonIdsRef.current.join(",");
    const url = recent ? `/ai/personalized-lessons/?recent=${recent}` : "/ai/personalized-lessons/";
    apiFetch(url)
      .then(r => r.json())
      .then(d => {
        setAiLessons(d);
        setAiLessonsLoading(false);
        lastShownLessonIdsRef.current = (d?.lecciones || []).map((l: any) => l.id);
      })
      .catch(() => { setAiLessonsLoading(false); setAiLessonsError(true); });
  };

  const sendLessonFeedback = async (lessonId: number, feedbackType: "not_interested" | "already_know") => {
    setFeedbackLessonIds(prev => new Set(prev).add(lessonId));
    setAiLessons(prev => prev ? { ...prev, lecciones: prev.lecciones.filter((l: any) => l.id !== lessonId) } : prev);
    try {
      await apiFetch("/ai/lesson-feedback/", { method: "POST", body: JSON.stringify({ lesson: lessonId, feedback_type: feedbackType }) });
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
  const Overview = () => {
    const instrName  = (user?.instrument_name  as string | null) || instruments.find((i:any) => i.id === selectedInstrument)?.name  || null;
    const instrEmoji = (user?.instrument_emoji as string | null) || instruments.find((i:any) => i.id === selectedInstrument)?.emoji || "";
    const levelColor = stats?.initial_level === "advanced" ? "var(--red)" : stats?.initial_level === "intermediate" ? "#f59e0b" : "var(--green)";
    const levelLabel = stats?.initial_level === "beginner" ? "Principiante" : stats?.initial_level === "intermediate" ? "Intermedio" : stats?.initial_level === "advanced" ? "Avanzado" : null;

    // Steps of the demo flow
    const FLOW = [
      { id:"instrument",  icon:"graphic-eq", label:"Instrumento",  done: !!selectedInstrument },
      { id:"assessment",  icon:"clipboard", label:"Evaluación",   done: !!stats?.initial_level },
      { id:"ai-lessons",  icon:"ai",        label:"Lecciones IA", done: !!stats?.initial_level },
      { id:"melody-eval", icon:"mic",       label:"Melodías",     done: (stats?.completed_lessons || 0) > 0 },
      { id:"practice",    icon:"music-note", label:"Práctica",     done: false },
    ];
    const currentStep = FLOW.findIndex(s => !s.done);

    return (
    <div className="fade-in">
      <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"6px"}}>
        ¡Hola, <span className="gradient-text">{user?.name || "Músico"}</span>! <GiMusicalNotes style={{display:"inline",verticalAlign:"middle",color:"var(--accent-light)"}}/>
      </h2>
      <p className="text-secondary mb-4">Continúa tu camino musical. {stats?.streak ? <><FiZap style={{display:"inline",verticalAlign:"middle",color:"#f97316"}} size={13}/> Racha de {stats.streak} días.</> : ""}</p>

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
              Desbloquea lecciones exclusivas y el análisis avanzado de tu progreso en la sección "Mi progreso".
            </p>
          </div>
          <button className="btn btn-sm" style={{background:"linear-gradient(135deg,#f59e0b,#d97706)",color:"#fff",border:"none"}}
            onClick={()=>router.push("/premium")}>
            Ver planes
          </button>
        </div>
      )}

      {/* ── Demo flow banner ─────────────────────────── */}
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

      {/* ── Instrument + Level badges ─────────────────── */}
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
            <div key={i} onClick={()=>setActive(s.id)} style={{display:"flex",alignItems:"center",gap:"12px",padding:"10px",borderRadius:"var(--radius-xs)",cursor:"pointer",opacity:1}} onMouseEnter={e=>(e.currentTarget.style.background="var(--bg-card-hover)")} onMouseLeave={e=>(e.currentTarget.style.background="")}>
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
              <FiMusic size={14}/>Evaluar melodía 🎙
            </button>
            <button className="btn btn-secondary btn-sm" style={{justifyContent:"flex-start",gap:"8px"}} onClick={()=>setActive("challenges")}>
              <FiZap size={14}/>Ver retos del día
            </button>
            <button className="btn btn-secondary btn-sm" style={{justifyContent:"flex-start",gap:"8px"}} onClick={()=>setActive("community")}>
              <FiUsers size={14}/>Ver ranking y comunidad
            </button>
          </div>
        </div>
      </div>

      {/* Practice Calendar — GitHub contributions style */}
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
                  background: practiced
                    ? `rgba(16,185,129,${intensity})`
                    : "rgba(255,255,255,0.04)",
                  border: isToday ? "2px solid #10b981" : "1px solid rgba(255,255,255,0.06)",
                }}/>
              );
            })}
          </div>
          <p className="text-xs text-muted mt-2">Últimos 28 días · Racha actual: {stats.streak} días</p>
        </div>
      )}

      {/* Instrument Progress Bar */}
      {stats && lessons.length > 0 && (
        <div className="card fade-in-up delay-6" style={{marginTop:"16px"}}>
          <h3 className="section-title mb-3" style={{display:"flex",alignItems:"center",gap:"8px"}}>
            <FiBook size={15}/>Progreso por nivel
          </h3>
          {["beginner","intermediate","advanced"].map(level => {
            const levelLessons = lessons.filter((l:any) => l.level === level);
            const completed = levelLessons.filter((l:any) => l.completed).length;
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
  };


  const Assessment = () => {
    // Ya completada
    if (assessmentAlreadyDone && !quizDone) return (
      <div>
        <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"8px",display:"flex",alignItems:"center",gap:"10px"}}><FiClipboard size={22}/>Evaluación Inicial</h2>
        <div className="card" style={{maxWidth:"500px",textAlign:"center",padding:"40px"}}>
          <div style={{fontSize:"3rem",marginBottom:"12px"}}>✅</div>
          <div style={{fontFamily:"var(--font-display)",fontSize:"1.3rem",fontWeight:700,marginBottom:"8px"}}>Ya completaste tu evaluación</div>
          <p className="text-secondary mb-4">Tu nivel fue asignado. Puedes ver tus lecciones personalizadas.</p>
          <div style={{display:"flex",gap:"10px",justifyContent:"center",flexWrap:"wrap"}}>
            <button className="btn btn-primary" onClick={()=>setActive("lessons")}>Ver lecciones →</button>
            <button className="btn btn-secondary" onClick={()=>setActive("ai-lessons")}>Lecciones con IA ✨</button>
          </div>
        </div>
      </div>
    );

    // Resultado recién enviado
    if (quizDone && quizResult) return (
      <div>
        <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"8px",display:"flex",alignItems:"center",gap:"10px"}}><FiClipboard size={22}/>Resultado de Evaluación</h2>
        <div className="card" style={{maxWidth:"500px",textAlign:"center",padding:"40px"}}>
          <div style={{fontSize:"4rem",marginBottom:"16px",display:"flex",justifyContent:"center"}}><FiTarget size={64} color="var(--accent-light)"/></div>
          <div style={{fontFamily:"var(--font-display)",fontSize:"2rem",fontWeight:900,marginBottom:"8px"}} className="gradient-text">{quizResult.score}%</div>
          <div style={{fontSize:"1.1rem",fontWeight:600,marginBottom:"8px"}}>Nivel asignado:</div>
          <div className="badge badge-accent" style={{fontSize:"1rem",padding:"8px 20px",marginBottom:"16px"}}>{quizResult.assigned_level_display}</div>
          <p className="text-secondary mb-4">{quizResult.message}</p>

          {quizResult.category_scores && Object.keys(quizResult.category_scores).length > 0 && (() => {
            const CATEGORY_LABELS: Record<string,string> = { theory:"Teoría musical", rhythm:"Ritmo", notes:"Notas", instruments:"Instrumentos", technique:"Técnica" };
            const weak = new Set(quizResult.weak_categories || []);
            const strong = new Set(quizResult.strong_categories || []);
            return (
              <div style={{textAlign:"left",margin:"4px 0 20px"}}>
                <div style={{fontSize:"0.85rem",fontWeight:700,marginBottom:"10px",color:"var(--text-secondary)"}}>Tu desempeño por área:</div>
                {Object.entries(quizResult.category_scores as Record<string, number>).map(([cat, pct]) => {
                  const color = weak.has(cat) ? "var(--red)" : strong.has(cat) ? "var(--green)" : "#f59e0b";
                  return (
                    <div key={cat} style={{marginBottom:"8px"}}>
                      <div style={{display:"flex",justifyContent:"space-between",fontSize:"0.78rem",marginBottom:"3px"}}>
                        <span>{CATEGORY_LABELS[cat] || cat}</span>
                        <span style={{fontWeight:700,color}}>{pct}%</span>
                      </div>
                      <div style={{height:"6px",borderRadius:"4px",background:"rgba(255,255,255,0.08)",overflow:"hidden"}}>
                        <div style={{height:"100%",width:`${pct}%`,background:color,borderRadius:"4px"}}/>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}

          <div style={{display:"flex",gap:"10px",justifyContent:"center",flexWrap:"wrap"}}>
            <button className="btn btn-primary" onClick={()=>setActive("lessons")}>Ver mis lecciones →</button>
            <button className="btn btn-secondary" onClick={()=>setActive("ai-lessons")}>Lecciones con IA ✨</button>
          </div>
        </div>
      </div>
    );

    // Sin instrumento → redirigir primero a selección
    if (!assessmentInstrument && questions.length === 0) return (
      <div>
        <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"8px",display:"flex",alignItems:"center",gap:"10px"}}><FiClipboard size={22}/>Evaluación Inicial</h2>
        <div className="card" style={{maxWidth:"500px",textAlign:"center",padding:"40px"}}>
          <div style={{fontSize:"3rem",marginBottom:"12px"}}><GiGuitarHead size={48} color="var(--accent-light)"/></div>
          <div style={{fontFamily:"var(--font-display)",fontSize:"1.2rem",fontWeight:700,marginBottom:"8px"}}>Primero elige tu instrumento</div>
          <p className="text-secondary mb-4">La evaluación incluirá preguntas específicas del instrumento que selecciones.</p>
          <button className="btn btn-primary" onClick={()=>setActive("instrument")}>Elegir instrumento →</button>
        </div>
      </div>
    );

    if (questions.length === 0) return (
      <div>
        <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"8px",display:"flex",alignItems:"center",gap:"10px"}}><FiClipboard size={22}/>Evaluación Inicial</h2>
        <div className="card"><p className="text-secondary">Cargando preguntas...</p></div>
      </div>
    );

    const q = questions[quizIdx];
    const progress = Math.round(((quizIdx + 1) / questions.length) * 100);

    return (
      <div>
        <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"8px",display:"flex",alignItems:"center",gap:"10px"}}><FiClipboard size={22}/>Evaluación Inicial</h2>
        {assessmentInstrument && (
          <div className="badge badge-accent mb-4" style={{display:"inline-flex",alignItems:"center",gap:"6px",fontSize:"0.85rem"}}>
            <GiMusicalNotes size={14}/> Evaluación para: {assessmentInstrument}
          </div>
        )}
        <p className="text-secondary mb-4">Pregunta {quizIdx+1} de {questions.length}</p>
        <div className="progress-bar mb-6" style={{maxWidth:"600px"}}><div className="progress-fill" style={{width:`${progress}%`}} /></div>
        <div className="card" style={{maxWidth:"600px"}}>
          <div className="badge badge-cyan mb-4">{q.category}</div>
          <h3 style={{fontSize:"1.1rem",fontWeight:700,marginBottom:"20px"}}>{q.question}</h3>
          <div style={{display:"flex",flexDirection:"column",gap:"10px",marginBottom:"24px"}}>
            {q.options.map((opt,i)=>(
              <button key={i} onClick={()=>setAnswers(a=>({...a,[q.id]:opt}))}
                style={{padding:"13px 18px",borderRadius:"var(--radius-sm)",border:`2px solid ${answers[q.id]===opt?"var(--accent)":"var(--border)"}`,background:answers[q.id]===opt?"var(--accent-glow)":"var(--bg-secondary)",color:answers[q.id]===opt?"var(--accent-light)":"var(--text-primary)",cursor:"pointer",textAlign:"left",fontFamily:"var(--font-sans)",fontSize:"0.9rem",transition:"var(--transition)"}}>
                {opt}
              </button>
            ))}
          </div>
          <div style={{display:"flex",justifyContent:"space-between"}}>
            {quizIdx > 0 && <button className="btn btn-secondary btn-sm" onClick={()=>setQuizIdx(i=>i-1)}>← Anterior</button>}
            {quizIdx < questions.length-1
              ? <button className="btn btn-primary btn-sm" style={{marginLeft:"auto"}} onClick={()=>setQuizIdx(i=>i+1)} disabled={!answers[q.id]}>Siguiente →</button>
              : <button className="btn btn-primary btn-sm" style={{marginLeft:"auto"}} onClick={handleSubmitAssessment} disabled={Object.keys(answers).length < questions.length}>Finalizar evaluación ✓</button>
            }
          </div>
        </div>
      </div>
    );
  };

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
    overview:    <Overview />,
    assessment:  <Assessment />,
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
    practice:    <FreePracticeSection pitch={pitch} user={user} instruments={instruments} selectedInstrument={selectedInstrument} HandPoseCard={HandPoseCard} />,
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
          {sections[active]}
        </main>
      </div>
    </div>
  );
}
