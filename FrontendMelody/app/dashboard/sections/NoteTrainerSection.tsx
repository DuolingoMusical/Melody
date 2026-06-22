"use client";
/**
 * NoteTrainerSection — Identificación de notas con teclado visual y micrófono.
 *
 * Extraído de dashboard/page.tsx. Debe vivir FUERA de DashboardPage
 * para que activar el micrófono no dispare un re-render del padre
 * que resetee el estado de `micMode` a false.
 */
import React from "react";
import { GiPianoKeys } from "react-icons/gi";
import { FiSliders, FiRefreshCw, FiTarget, FiCheckCircle } from "react-icons/fi";
import Icon from "../../../components/Icon";
import type { PitchState } from "../../../hooks/usePitchDetector";

const NOTES = ["Do","Re","Mi","Fa","Sol","La","Si"];

interface SfxProps {
  playCorrect: () => void;
  playWrong: () => void;
  playNote: (note: string, duration?: number, octaveShift?: number) => void;
}

export function NoteTrainerSection({ pitch, sfx }: { pitch: PitchState; sfx: SfxProps }) {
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

  React.useEffect(() => { pickNote(); }, [pickNote]);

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

  const needlePos = Math.max(0, Math.min(100, 50 + (pitch.cents ?? 0)));
  const centsState = Math.abs(pitch.cents) < 10 ? "ok" : Math.abs(pitch.cents) < 25 ? "warn" : "err";
  const centsColor = centsState === "ok" ? "var(--accent)" : centsState === "warn" ? "var(--gold)" : "var(--red)";
  const centsGlow  = centsState === "ok" ? "var(--accent-glow-strong)" : centsState === "warn" ? "var(--gold-glow)" : "var(--red-glow)";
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
          <div className="stat-icon"><FiCheckCircle size={18} color="var(--accent)"/></div>
          <div className="stat-value">{noteScore.correct}</div>
          <div className="stat-label">Correctas</div>
        </div>
        <div className="stat-card fade-in-up delay-2" style={{minWidth:"110px",textAlign:"center"}}>
          <div className="stat-icon"><FiTarget size={18} color="var(--cyan-light)"/></div>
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

        {/* Mic Tuner Panel */}
        {micMode && (
          <div className="card fade-in-up" style={{flex:"1",minWidth:"260px",maxWidth:"320px",textAlign:"center",padding:"24px"}}>
            <p className="text-xs text-muted mb-3" style={{letterSpacing:"1px",textTransform:"uppercase"}}>
              {pitch.isListening ? "Escuchando..." : "Iniciando..."}
            </p>
            <div style={{
              fontFamily:"var(--font-display)",fontSize:"4rem",fontWeight:900,
              color: pitch.note ? (pitchMatchesTarget ? "var(--accent)" : "var(--text-primary)") : "var(--text-muted)",
              transition:"color 0.3s",marginBottom:"4px",lineHeight:1,
            }}>
              {pitch.note || "—"}
            </div>
            <div style={{fontSize:"0.8rem",color:"var(--text-muted)",marginBottom:"16px",fontFamily:"monospace"}}>
              {pitch.frequency > 0 ? `${pitch.frequency} Hz` : "—"}
            </div>
            {/* Tuner rail */}
            <div style={{marginBottom:"14px"}}>
              <div style={{position:"relative",height:"6px",background:"var(--border)",borderRadius:"99px",marginBottom:"4px"}}>
                <div style={{position:"absolute",left:"50%",top:"-2px",width:"2px",height:"10px",background:"var(--border-light)",borderRadius:"1px"}}/>
                <div style={{
                  position:"absolute",top:"-4px",left:`${needlePos}%`,
                  width:"14px",height:"14px",background:centsColor,
                  borderRadius:"50%",transform:"translateX(-50%)",
                  transition:"left 0.1s,background 0.2s",
                  boxShadow:`0 0 8px ${centsGlow}`,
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
                <div style={{width:`${Math.min(100,pitch.volume/2.55)}%`,height:"100%",background:"var(--accent)",transition:"width 0.05s",borderRadius:"99px"}}/>
              </div>
            </div>
            {pitch.note && currentNote && (
              <div style={{
                padding:"8px 14px",borderRadius:"var(--radius-sm)",
                background: pitchMatchesTarget ? "var(--accent-glow)" : "var(--bg-secondary)",
                border:`1px solid ${pitchMatchesTarget ? "var(--accent)" : "var(--border)"}`,
                fontSize:"0.8rem",fontWeight:600,
                color: pitchMatchesTarget ? "var(--accent)" : "var(--text-secondary)",
              }}>
                {pitchMatchesTarget ? `✓ ¡${pitch.note} detectada! Espera...` : `Buscando: ${currentNote}`}
              </div>
            )}
          </div>
        )}

        {/* Quiz card */}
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
          <div style={{position:"relative",display:"flex",justifyContent:"center",marginBottom:"20px",padding:"0 4px"}}>
            <div style={{position:"relative",display:"flex",gap:"3px",paddingTop:"0"}}>
              {WHITE_KEYS.map((note,i) => {
                const isAnswer  = noteAnswer === note;
                const isCorrect = noteFeedback==="correct" && isAnswer;
                const isWrong   = noteFeedback==="wrong"   && isAnswer;
                const isTarget  = noteFeedback==="wrong"   && note === currentNote;
                const isMicHit  = micMode && pitch.note === note && pitch.isListening;
                let bg = "#F8F9FA";
                if (isCorrect || isTarget) bg = "var(--accent)";
                else if (isWrong) bg = "var(--red)";
                else if (isMicHit) bg = "var(--cyan-light)";
                const isLastKey = i === WHITE_KEYS.length - 1;
                return (
                  <button key={note} onClick={() => handleNoteAnswer(note)}
                    onTouchStart={(e) => { e.preventDefault(); handleNoteAnswer(note); }}
                    style={{width:"52px",height:"160px",background:bg,border:"1px solid var(--border-light)",borderRight: isLastKey ? "1px solid var(--border-light)" : "none",borderRadius:"0 0 6px 6px",cursor:noteFeedback?"default":"pointer",color:"#222",fontSize:"0.7rem",fontWeight:700,display:"flex",alignItems:"flex-end",justifyContent:"center",paddingBottom:"8px",position:"relative",zIndex:1,transition:"all 0.15s",boxShadow: isCorrect || isTarget ? "0 0 12px var(--accent-glow-strong)" : isMicHit ? "0 0 12px var(--cyan-glow)" : "none"}}>
                    {note}
                    {/* Black keys */}
                    {i < WHITE_KEYS.length && BLACK_KEYS[i] && (
                      <div
                        onClick={(e) => { e.stopPropagation(); handleNoteAnswer(BLACK_KEYS[i]); }}
                        onTouchStart={(e) => { e.preventDefault(); e.stopPropagation(); handleNoteAnswer(BLACK_KEYS[i]); }}
                        style={{
                          position:"absolute",top:"0",left:"calc(100% - 18px)",
                          width:"30px",height:"100px",
                          background: (micMode && pitch.note === BLACK_KEYS[i] && pitch.isListening) ? "var(--cyan)" : "#0a0a12",
                          border:"1px solid var(--border)",
                          borderRadius:"0 0 4px 4px",cursor:noteFeedback?"default":"pointer",
                          color:"#fff",fontSize:"0.6rem",fontWeight:700,zIndex:2,
                          display:"flex",alignItems:"flex-end",justifyContent:"center",paddingBottom:"6px",
                          transition:"all 0.15s",
                          boxShadow: (micMode && pitch.note === BLACK_KEYS[i] && pitch.isListening) ? "0 0 8px var(--cyan-glow)" : "0 2px 4px rgba(0,0,0,0.4)",
                        }}
                      >
                        {BLACK_KEYS[i]}
                      </div>
                    )}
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
