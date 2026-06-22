"use client";
/**
 * AssessmentSection — Evaluación diagnóstica inicial.
 *
 * Extraído de dashboard/page.tsx con todas las props necesarias.
 */
import React, { useState } from "react";
import { FiClipboard, FiTarget } from "react-icons/fi";
import { GiGuitarHead, GiMusicalNotes } from "react-icons/gi";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { assessmentAPI } from "../../../lib/api";
import { useAssessmentInitial } from "../../../hooks/useQueries";
import type { Question, QuizResult } from "../types";

interface AssessmentSectionProps {
  setActive: (s: string) => void;
}

export function AssessmentSection({ setActive }: AssessmentSectionProps) {
  const queryClient = useQueryClient();
  const { data: assessmentData } = useAssessmentInitial({ enabled: true });
  
  const questions = assessmentData?.questions ?? [];
  const assessmentInstrument = assessmentData?.instrument ?? null;
  const assessmentAlreadyDone = assessmentData?.already_done ?? false;

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizDone, setQuizDone] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [quizIdx, setQuizIdx] = useState(0);

  const handleSubmitAssessment = async () => {
    const payload = questions.map(q => ({ question_id: q.id, answer: answers[q.id] || "" }));
    try {
      const res = await assessmentAPI.submitInitial(payload);
      const data = res.data;
      setQuizResult(data); 
      setQuizDone(true);
      toast.success(`¡Nivel asignado: ${data.assigned_level_display}! Cargando tus lecciones IA... 🤖`);
      queryClient.invalidateQueries({ queryKey: ["assessment", "initial"] });
      // Auto-redirigir a lecciones personalizadas con IA después de 2.5s
      setTimeout(() => setActive("ai-lessons"), 2500);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Error al enviar evaluación");
    }
  };


  // ── Ya completada ──────────────────────────────────────────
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

  // ── Resultado recién enviado ──────────────────────────────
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
                const color = weak.has(cat) ? "var(--red)" : strong.has(cat) ? "var(--green)" : "var(--gold)";
                return (
                  <div key={cat} style={{marginBottom:"8px"}}>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:"0.78rem",marginBottom:"3px"}}>
                      <span>{CATEGORY_LABELS[cat] || cat}</span>
                      <span style={{fontWeight:700,color}}>{pct}%</span>
                    </div>
                    <div style={{height:"6px",borderRadius:"4px",background:"var(--bg-secondary)",overflow:"hidden"}}>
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

  // ── Sin instrumento seleccionado ──────────────────────────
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

  // ── Cargando preguntas ──────────────────────────────────
  if (questions.length === 0) return (
    <div>
      <h2 style={{fontFamily:"var(--font-display)",fontSize:"1.5rem",marginBottom:"8px",display:"flex",alignItems:"center",gap:"10px"}}><FiClipboard size={22}/>Evaluación Inicial</h2>
      <div className="card"><p className="text-secondary">Cargando preguntas...</p></div>
    </div>
  );

  // ── Quiz en curso ────────────────────────────────────────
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
              style={{
                padding:"13px 18px",borderRadius:"var(--radius-sm)",
                border:`2px solid ${answers[q.id]===opt?"var(--accent)":"var(--bg-elevated)"}`,
                background:answers[q.id]===opt?"var(--accent-glow)":"var(--bg-secondary)",
                color:answers[q.id]===opt?"var(--accent-light)":"var(--text-primary)",
                cursor:"pointer",textAlign:"left",fontFamily:"var(--font-sans)",fontSize:"0.9rem",transition:"var(--transition)"
              }}>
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
}
