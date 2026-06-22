"use client";
import React from "react";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { FiMusic } from "react-icons/fi";
import { Icon } from "../../../components/Icon";
import { API_URL } from "../../../lib/api";

interface PitchState {
  note: string;
  isListening: boolean;
  cents: number;
  frequency: number;
  volume: number;
  error: string | null;
  start: () => void;
  stop: () => void;
}

interface MelodyEvalSectionProps {
  pitch: PitchState;
  sfx: { playSequence: (notes: string[], bpm: number) => void };
  user: any;
  MELODIES: Record<string, { name: string; notes: string[]; bpm: number }[]>;
}

export const MelodyEvalSection = ({
  pitch,
  sfx,
  user,
  MELODIES,
}: MelodyEvalSectionProps) => {
  const [melLevel, setMelLevel] = React.useState<string>(
    user?.initial_level || "beginner"
  );
  const [melIdx, setMelIdx] = React.useState(0);
  const [melActive, setMelActive] = React.useState(false);
  const [melPos, setMelPos] = React.useState(0);
  const [melResults, setMelResults] = React.useState<
    ("correct" | "wrong" | "pending")[]
  >([]);
  const [melDone, setMelDone] = React.useState(false);
  const [melScore, setMelScore] = React.useState(0);
  const holdRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const melPosRef = React.useRef(0);
  melPosRef.current = melPos;

  // Audio recording -> backend Librosa analysis
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const audioChunksRef = React.useRef<Blob[]>([]);
  const [librasoResult, setLibrosaResult] = React.useState<any>(null);
  const [sendingAudio, setSendingAudio] = React.useState(false);

  const available = MELODIES[melLevel] || MELODIES.beginner;
  const melody = available[melIdx % available.length];

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream, { mimeType: "audio/webm" });
      audioChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      mr.start(500);
      mediaRecorderRef.current = mr;
    } catch {
      /* mic not available */
    }
  };

  const stopRecordingAndSend = async () => {
    const mr = mediaRecorderRef.current;
    if (!mr) return;
    mr.stop();
    mr.stream.getTracks().forEach((t) => t.stop());
    mediaRecorderRef.current = null;
    await new Promise<void>((res) => setTimeout(res, 300));
    const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
    if (blob.size < 1000) return;
    setSendingAudio(true);
    try {
      const fd = new FormData();
      fd.append("audio", blob, "melody_eval.webm");
      fd.append("target_bpm", String(melody.bpm));
      const apiBase = API_URL.replace(/\/$/, "");
      const res = await fetch(`${apiBase}/ai/audio/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${Cookies.get("access_token")}`,
        },
        body: fd,
      });
      if (res.ok) {
        const data = await res.json();
        setLibrosaResult(data);
        toast.success(
          `🎵 Librosa: ${
            data.pitch_accuracy?.toFixed(0) ?? "—"
          }% afinación · +10 XP`
        );
      }
    } catch {
      /* ignore network errors */
    }
    setSendingAudio(false);
  };

  const startMelody = () => {
    setMelActive(true);
    setMelPos(0);
    setMelDone(false);
    setMelScore(0);
    setLibrosaResult(null);
    setMelResults(melody.notes.map(() => "pending"));
    melPosRef.current = 0;
    if (!pitch.isListening) pitch.start();
    startRecording();
  };

  const stopMelody = () => {
    setMelActive(false);
    if (holdRef.current) {
      clearTimeout(holdRef.current);
      holdRef.current = null;
    }
    stopRecordingAndSend();
  };

  React.useEffect(() => {
    if (!melActive || melDone || !pitch.isListening || !pitch.note) return;
    const pos = melPosRef.current;
    if (pos >= melody.notes.length) return;
    const target = melody.notes[pos];
    const base = (n: string) => n.replace("#", "").replace("b", "");
    const match = pitch.note === target || base(pitch.note) === base(target);

    if (match && !holdRef.current) {
      holdRef.current = setTimeout(() => {
        holdRef.current = null;
        setMelResults((prev) => {
          const n = [...prev];
          n[pos] = "correct";
          return n;
        });
        setMelScore((s) => s + 1);
        const next = pos + 1;
        if (next >= melody.notes.length) {
          setMelDone(true);
          setMelActive(false);
          stopRecordingAndSend();
        } else {
          setMelPos(next);
          melPosRef.current = next;
        }
      }, 800);
    } else if (!match && holdRef.current) {
      clearTimeout(holdRef.current);
      holdRef.current = null;
    }
  }, [pitch.note, melActive, melDone, pitch.isListening, melody.notes]);

  const accuracy =
    melody.notes.length > 0
      ? Math.round((melScore / melody.notes.length) * 100)
      : 0;

  return (
    <div className="fade-in">
      <h2
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "1.5rem",
          marginBottom: "6px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <FiMusic size={22} />
        Evaluación de Melodías
        <span
          className="badge badge-accent"
          style={{ fontSize: "0.65rem" }}
        >
          Micrófono
        </span>
      </h2>
      <p className="text-secondary mb-4">
        Toca la secuencia de notas en tu instrumento. El sistema evalúa nota
        por nota en tiempo real.
      </p>

      {/* Level + melody selector */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "16px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        {["beginner", "intermediate", "advanced"].map((lv) => (
          <button
            key={lv}
            className={`btn btn-sm ${
              melLevel === lv ? "btn-primary" : "btn-secondary"
            }`}
            onClick={() => {
              setMelLevel(lv);
              setMelIdx(0);
              stopMelody();
              setMelDone(false);
            }}
          >
            {lv === "beginner"
              ? "Principiante"
              : lv === "intermediate"
              ? "Intermedio"
              : "Avanzado"}
          </button>
        ))}
        <select
          className="btn btn-sm btn-secondary"
          style={{
            padding: "6px 12px",
            fontSize: "0.8rem",
            background: "var(--bg-secondary)",
            color: "var(--text-primary)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-xs)",
          }}
          value={melIdx}
          onChange={(e) => {
            setMelIdx(Number(e.target.value));
            stopMelody();
            setMelDone(false);
          }}
        >
          {available.map((m, i) => (
            <option key={i} value={i}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* Melody display */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "12px",
          }}
        >
          <h3 className="section-title" style={{ margin: 0 }}>
            {melody.name}
          </h3>
          <span
            className="badge badge-muted"
            style={{ fontSize: "0.65rem" }}
          >
            {melody.notes.length} notas · {melody.bpm} BPM
          </span>
        </div>

        {/* Note sequence */}
        <div
          style={{
            display: "flex",
            gap: "6px",
            flexWrap: "wrap",
            marginBottom: "16px",
          }}
        >
          {melody.notes.map((note, i) => {
            const status = melResults[i] || "pending";
            const isCurrent = melActive && i === melPos;
            const bg =
              status === "correct"
                ? "var(--accent)"
                : status === "wrong"
                ? "var(--red)"
                : isCurrent
                ? "var(--cyan)"
                : "var(--bg-card)";
            const color =
              status !== "pending" || isCurrent
                ? "#fff"
                : "var(--text-secondary)";
            return (
              <div
                key={i}
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "var(--radius-xs)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  background: bg,
                  color,
                  border: isCurrent
                    ? "2px solid var(--cyan-light)"
                    : `1px solid ${
                        bg === "var(--bg-card)"
                          ? "var(--border)"
                          : bg
                      }`,
                  transition: "all 0.2s",
                  transform: isCurrent ? "scale(1.15)" : "scale(1)",
                  boxShadow: isCurrent
                    ? "0 0 12px var(--cyan-glow)"
                    : "",
                }}
              >
                {note}
              </div>
            );
          })}
        </div>

        {/* Current target + detected note */}
        {melActive && !melDone && (
          <div
            style={{
              display: "flex",
              gap: "16px",
              alignItems: "center",
              padding: "12px",
              background: "var(--bg-secondary)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            <div style={{ textAlign: "center", flex: 1 }}>
              <div
                style={{
                  fontSize: "0.7rem",
                  color: "var(--text-muted)",
                  marginBottom: "4px",
                }}
              >
                Nota objetivo
              </div>
              <div
                style={{
                  fontSize: "2rem",
                  fontWeight: 900,
                  color: "var(--cyan-light)",
                  fontFamily: "var(--font-display)",
                }}
              >
                {melody.notes[melPos]}
              </div>
            </div>
            <div
              style={{
                width: "2px",
                height: "50px",
                background: "var(--border)",
              }}
            />
            <div style={{ textAlign: "center", flex: 1 }}>
              <div
                style={{
                  fontSize: "0.7rem",
                  color: "var(--text-muted)",
                  marginBottom: "4px",
                }}
              >
                Nota detectada
              </div>
              <div
                style={{
                  fontSize: "2rem",
                  fontWeight: 900,
                  fontFamily: "var(--font-display)",
                  color:
                    pitch.note === melody.notes[melPos]
                      ? "var(--accent)"
                      : pitch.note
                      ? "var(--gold)"
                      : "var(--text-muted)",
                }}
              >
                {pitch.note || "—"}
              </div>
            </div>
          </div>
        )}

        {/* Start/Stop */}
        {!melDone && (
          <div
            style={{
              marginTop: "14px",
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            <button
              className={`btn ${melActive ? "btn-secondary" : "btn-primary"}`}
              onClick={melActive ? stopMelody : startMelody}
            >
              {melActive
                ? <><Icon name="stop" size={14}/> Detener evaluación</>
                : <><Icon name="mic" size={14}/> Iniciar evaluación</>}
            </button>
            {!melActive && !melDone && (
              <button
                className="btn btn-secondary"
                onClick={() =>
                  sfx.playSequence(melody.notes, melody.bpm)
                }
              >
                <Icon name="headphones" size={14}/> Escuchar melodía
              </button>
            )}
          </div>
        )}

        {/* Results */}
        {melDone && (
          <div
            style={{
              marginTop: "14px",
              padding: "16px",
              background:
                accuracy >= 80
                  ? "var(--accent-glow)"
                  : accuracy >= 50
                  ? "rgba(255,176,32,0.1)"
                  : "rgba(255,82,82,0.1)",
              borderRadius: "var(--radius-sm)",
              border: `1px solid ${
                accuracy >= 80
                  ? "var(--accent)"
                  : accuracy >= 50
                  ? "var(--gold)"
                  : "var(--red)"
              }`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                marginBottom: "10px",
              }}
            >
              <div
                style={{
                  fontSize: "2.5rem",
                  fontWeight: 900,
                  fontFamily: "var(--font-display)",
                  color:
                    accuracy >= 80
                      ? "var(--accent)"
                      : accuracy >= 50
                      ? "var(--gold)"
                      : "var(--red)",
                }}
              >
                {accuracy}%
              </div>
              <div>
                <div
                  style={{
                    fontSize: "1rem",
                    fontWeight: 700,
                    color: "var(--text-primary)",
                  }}
                >
                  {accuracy >= 80
                    ? "¡Excelente interpretación!"
                    : accuracy >= 50
                    ? "Buen intento, sigue practicando"
                    : "Necesitas más práctica"}
                </div>
                <div
                  style={{
                    fontSize: "0.8rem",
                    color: "var(--text-muted)",
                  }}
                >
                  {melScore}/{melody.notes.length} notas correctas
                </div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                gap: "8px",
                flexWrap: "wrap",
              }}
            >
              <button
                className="btn btn-primary btn-sm"
                onClick={startMelody}
              >
                Reintentar
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setMelIdx((i) => (i + 1) % available.length);
                  setMelDone(false);
                }}
              >
                Siguiente melodía →
              </button>
            </div>
            {sendingAudio && (
              <p
                style={{
                  fontSize: "0.78rem",
                  color: "var(--accent-light)",
                  marginTop: "10px",
                }}
              >
                <Icon name="refresh" size={14}/> Analizando audio con Librosa...
              </p>
            )}
            {librasoResult && (
              <div
                style={{
                  marginTop: "12px",
                  padding: "10px 14px",
                  background: "var(--bg-secondary)",
                  borderRadius: "var(--radius-xs)",
                  border: "1px solid var(--accent)",
                  fontSize: "0.82rem",
                  lineHeight: 1.7,
                }}
              >
                <p
                  style={{
                    fontWeight: 700,
                    color: "var(--accent-light)",
                    marginBottom: "4px",
                  }}
                >
                  <Icon name="ai" size={16}/> Análisis IA (Librosa)
                </p>
                <p>
                  <Icon name="music-note" size={14}/> Nota dominante:{" "}
                  <strong>
                    {librasoResult.detected_notes?.[0] || "—"}
                  </strong>
                </p>
                <p>
                  <Icon name="target" size={14}/> Afinación:{" "}
                  <strong
                    style={{
                      color:
                        librasoResult.pitch_accuracy >= 70
                          ? "var(--accent)"
                          : "var(--gold)",
                    }}
                  >
                    {librasoResult.pitch_accuracy?.toFixed(1) || "—"}%
                  </strong>
                </p>
                <p>
                  <Icon name="drums" size={14}/> Ritmo:{" "}
                  <strong
                    style={{
                      color:
                        librasoResult.rhythm_accuracy >= 70
                          ? "var(--accent)"
                          : "var(--gold)",
                    }}
                  >
                    {librasoResult.rhythm_accuracy?.toFixed(1) || "—"}%
                  </strong>
                </p>
                <p>
                  <Icon name="bolt" size={14}/> XP ganado:{" "}
                    <strong style={{ color: "var(--gold)" }}>+10 XP</strong>
                </p>
                {librasoResult.detected_instrument && (
                  <div
                    style={{
                      marginTop: "8px",
                      padding: "8px 12px",
                      background: "var(--bg-secondary)",
                      borderRadius: "8px",
                    }}
                  >
                    <p
                      style={{
                        fontWeight: 700,
                        color: "var(--accent-light)",
                        marginBottom: "2px",
                      }}
                    >
                      <Icon name="brain" size={16}/> TensorFlow — Clasificación de instrumento
                    </p>
                    <p>
                      Instrumento detectado:{" "}
                      <strong style={{ textTransform: "capitalize" }}>
                        {librasoResult.detected_instrument}
                      </strong>
                      {librasoResult.instrument_confidence != null && (
                        <span
                          style={{
                            color: "var(--text-muted)",
                            marginLeft: "6px",
                          }}
                        >
                          (
                          {librasoResult.instrument_confidence.toFixed(1)}%
                          confianza)
                        </span>
                      )}
                    </p>
                    {librasoResult.pitch_confidence != null &&
                      librasoResult.pitch_confidence > 0 && (
                        <p>
                          Confianza pitch (CREPE):{" "}
                          <strong>
                            {(
                              librasoResult.pitch_confidence * 100
                            ).toFixed(1)}
                            %
                          </strong>
                        </p>
                      )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
