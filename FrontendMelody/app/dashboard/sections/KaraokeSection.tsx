"use client";
/**
 * KaraokeSection — Karaoke con detección de pitch en tiempo real.
 *
 * Extraído de dashboard/page.tsx. Debe vivir FUERA de DashboardPage
 * para que el estado del timer/karaoke no dependa del árbol de renders
 * del dashboard padre.
 */
import React from "react";
import { FiMusic, FiCheckCircle } from "react-icons/fi";
import { apiFetch } from "../../../lib/api";
import type { PitchState } from "../../../hooks/usePitchDetector";

// ── Fallback songs ───────────────────────────────────────────────
interface KaraokeLine { time: number; text: string; notes: string[]; }
interface KaraokeSongData {
  id?: number;
  title: string;
  artist: string;
  bpm: number;
  difficulty: string;
  lines: KaraokeLine[];
}

const FALLBACK_SONGS: KaraokeSongData[] = [
  {
    title: "Feliz Cumpleaños", artist: "Tradicional", bpm: 100, difficulty: "Principiante",
    lines: [
      { time: 0,  text: "Feliz cumpleaños a ti",         notes: ["Sol","Sol","La","Sol","Do","Si"] },
      { time: 4,  text: "Feliz cumpleaños a ti",         notes: ["Sol","Sol","La","Sol","Re","Do"] },
      { time: 8,  text: "Feliz cumpleaños querido amigo", notes: ["Sol","Sol","Sol","Mi","Do","Si","La"] },
      { time: 12, text: "Feliz cumpleaños a ti",         notes: ["Fa","Fa","Mi","Do","Re","Do"] },
    ],
  },
  {
    title: "Estrellita ¿Dónde Estás?", artist: "Tradicional", bpm: 90, difficulty: "Principiante",
    lines: [
      { time: 0,  text: "Estrellita, ¿dónde estás?", notes: ["Do","Do","Sol","Sol","La","La","Sol"] },
      { time: 5,  text: "Me pregunto lo que eres",   notes: ["Fa","Fa","Mi","Mi","Re","Re","Do"] },
      { time: 10, text: "En el cielo o en el mar",   notes: ["Sol","Sol","Fa","Fa","Mi","Mi","Re"] },
      { time: 20, text: "Estrellita, ¿dónde estás?", notes: ["Do","Do","Sol","Sol","La","La","Sol"] },
      { time: 25, text: "Me pregunto lo que eres",   notes: ["Fa","Fa","Mi","Mi","Re","Re","Do"] },
    ],
  },
];

export function KaraokeSection({ pitch }: { pitch: PitchState }) {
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

      {/* Song selector */}
      {karLoading && (
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:"10px",marginBottom:"16px"}}>
          {[0,1,2].map(i => <div key={i} className="card"><Sk /></div>)}
        </div>
      )}

      {!karLoading && karaokeSongs.length === 0 && (
        <div className="card" style={{marginBottom:"16px"}}>
          <p className="text-secondary">No hay canciones disponibles.</p>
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
              <p style={{fontSize:"0.9rem",color:"var(--text-muted)"}}>
                Presiona <strong>&quot;Cantar&quot;</strong> arriba para empezar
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
              <p style={{fontSize:"1.4rem",fontWeight:800,fontFamily:"var(--font-display)",color:"#fff",marginBottom:"8px",textShadow:"0 0 20px rgba(124,58,237,0.6)"}}>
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
