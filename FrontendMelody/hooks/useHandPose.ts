import { useCallback, useEffect, useRef, useState } from "react";
import type { HandLandmarker, HandLandmarkerResult } from "@mediapipe/tasks-vision";

export type HandPostureStatus = "none" | "good" | "warning" | "bad";
export type FingerStatus = "good" | "warn" | "bad";

export interface FingerFeedback {
  name: string;
  status: FingerStatus;
  message: string;
}

export interface PostureResult {
  overall: HandPostureStatus;
  message: string;
  fingers: FingerFeedback[];
  wristOk: boolean;
}

export interface HandPoseState {
  isActive: boolean;
  isLoading: boolean;
  error: string | null;
  handsDetected: number;
  posture: PostureResult;
  instrument: string;
}

const WASM_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm";
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

// ── MediaPipe Singleton ───────────────────────────────────────
// El modelo HandLandmarker ocupa ~8MB. Guardándolo en un singleton
// a nivel de módulo evitamos recargarlo cada vez que el componente
// de cámara se monta/desmonta al cambiar de pestaña en el dashboard.
let _sharedLandmarker: HandLandmarker | null = null;
let _loadingPromise: Promise<HandLandmarker> | null = null;

async function getSharedLandmarker(): Promise<HandLandmarker> {
  if (_sharedLandmarker) return _sharedLandmarker;
  if (_loadingPromise) return _loadingPromise;

  _loadingPromise = (async () => {
    const { HandLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
    const fileset = await FilesetResolver.forVisionTasks(WASM_BASE);
    try {
      _sharedLandmarker = await HandLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
        runningMode: "VIDEO",
        numHands: 2,
      });
    } catch {
      _sharedLandmarker = await HandLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: "CPU" },
        runningMode: "VIDEO",
        numHands: 2,
      });
    }
    _loadingPromise = null;
    return _sharedLandmarker;
  })();

  return _loadingPromise;
}

const EMPTY_POSTURE: PostureResult = { overall: "none", message: "", fingers: [], wristOk: true };

// ── Landmark indices (MediaPipe Hands, 21 points) ──────────
const WRIST = 0;
const THUMB_TIP = 4, INDEX_TIP = 8, MIDDLE_TIP = 12, RING_TIP = 16, PINKY_TIP = 20;
const THUMB_MCP = 2, INDEX_MCP = 5, MIDDLE_MCP = 9, RING_MCP = 13, PINKY_MCP = 17;
const INDEX_PIP = 6, MIDDLE_PIP = 10, RING_PIP = 14, PINKY_PIP = 18;

const FINGER_NAMES = ["Pulgar", "Índice", "Medio", "Anular", "Meñique"];
const TIPS = [THUMB_TIP, INDEX_TIP, MIDDLE_TIP, RING_TIP, PINKY_TIP];
const MCPS = [THUMB_MCP, INDEX_MCP, MIDDLE_MCP, RING_MCP, PINKY_MCP];
const PIPS = [THUMB_MCP, INDEX_PIP, MIDDLE_PIP, RING_PIP, PINKY_PIP]; // thumb has no PIP, use MCP

type Lm = { x: number; y: number; z: number };

const STATUS_COLOR: Record<FingerStatus, string> = { good: "#10b981", warn: "#f59e0b", bad: "#ef4444" };

// ── Wrist angle helper ─────────────────────────────────────
function wristAngle(lm: Lm[]): number {
  const dx = lm[MIDDLE_MCP].x - lm[WRIST].x;
  const dy = lm[MIDDLE_MCP].y - lm[WRIST].y;
  return Math.abs((Math.atan2(dx, -dy) * 180) / Math.PI);
}

// ── Finger curl (tip-to-mcp vertical delta, normalized) ────
function fingerCurl(lm: Lm[], tipIdx: number, mcpIdx: number): number {
  return lm[mcpIdx].y - lm[tipIdx].y; // positive = tip above mcp (arched)
}

// ── Per-instrument posture evaluators ──────────────────────
function evaluatePiano(lm: Lm[]): PostureResult {
  const angle = wristAngle(lm);
  const wristOk = angle <= 30;
  const fingers: FingerFeedback[] = [];
  let warnings = 0;

  for (let i = 0; i < 5; i++) {
    const curl = fingerCurl(lm, TIPS[i], MCPS[i]);
    const pip = lm[PIPS[i]];
    const tip = lm[TIPS[i]];
    const knuckleAboveTip = pip.y > tip.y;

    if (i === 0) {
      fingers.push({ name: FINGER_NAMES[i], status: curl > -0.02 ? "good" : "warn", message: curl > -0.02 ? "Relajado" : "Demasiado flexionado" });
    } else if (!knuckleAboveTip && curl > 0.02) {
      fingers.push({ name: FINGER_NAMES[i], status: "good", message: "Curvatura correcta" });
    } else if (curl < 0.005) {
      fingers.push({ name: FINGER_NAMES[i], status: "bad", message: "Muy plano — arquea más" });
      warnings++;
    } else {
      fingers.push({ name: FINGER_NAMES[i], status: "warn", message: "Podría arquearse un poco más" });
      warnings++;
    }
  }

  if (!wristOk) warnings++;
  const overall: HandPostureStatus = warnings === 0 ? "good" : warnings <= 2 ? "warning" : "bad";
  const message = !wristOk
    ? `Muñeca angulada (${Math.round(angle)}°) — mantenla recta y relajada sobre las teclas.`
    : warnings === 0
      ? "Excelente postura para piano — dedos curvados y muñeca recta."
      : `${warnings} dedo(s) necesitan ajuste — arquea los dedos como si sostuvieras una pelota.`;

  return { overall, message, fingers, wristOk };
}

function evaluateGuitar(lm: Lm[]): PostureResult {
  const angle = wristAngle(lm);
  const wristOk = angle <= 40;
  const fingers: FingerFeedback[] = [];
  let warnings = 0;

  const thumbTip = lm[THUMB_TIP];
  const indexMcp = lm[INDEX_MCP];
  const thumbBehind = thumbTip.x < indexMcp.x || Math.abs(thumbTip.x - indexMcp.x) < 0.05;

  fingers.push({
    name: "Pulgar",
    status: thumbBehind ? "good" : "warn",
    message: thumbBehind ? "Detrás del mástil — correcto" : "Lleva el pulgar detrás del mástil",
  });
  if (!thumbBehind) warnings++;

  for (let i = 1; i < 5; i++) {
    const curl = fingerCurl(lm, TIPS[i], MCPS[i]);
    if (curl > 0.015) {
      fingers.push({ name: FINGER_NAMES[i], status: "good", message: "Perpendicular al traste" });
    } else {
      fingers.push({ name: FINGER_NAMES[i], status: "warn", message: "Curva más — perpendicular al traste" });
      warnings++;
    }
  }

  if (!wristOk) warnings++;
  const overall: HandPostureStatus = warnings === 0 ? "good" : warnings <= 2 ? "warning" : "bad";
  const message = !wristOk
    ? "Muñeca muy doblada — relájala para alcanzar los trastes cómodamente."
    : warnings === 0
      ? "Buena postura de guitarra — pulgar detrás del mástil y dedos curvados."
      : `${warnings} punto(s) a mejorar — revisa la posición de los dedos marcados.`;

  return { overall, message, fingers, wristOk };
}

function evaluateDrums(lm: Lm[]): PostureResult {
  const fingers: FingerFeedback[] = [];
  let warnings = 0;

  const thumbTip = lm[THUMB_TIP];
  const indexTip = lm[INDEX_TIP];
  const dist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
  const pinchOk = dist < 0.08;

  fingers.push({
    name: "Pulgar",
    status: pinchOk ? "good" : "warn",
    message: pinchOk ? "Agarre correcto con índice" : "Acerca pulgar e índice — agarre de pinza",
  });
  fingers.push({
    name: "Índice",
    status: pinchOk ? "good" : "warn",
    message: pinchOk ? "Agarre correcto con pulgar" : "Acerca al pulgar para sujetar la baqueta",
  });
  if (!pinchOk) warnings += 2;

  for (let i = 2; i < 5; i++) {
    const curl = fingerCurl(lm, TIPS[i], MCPS[i]);
    const relaxed = curl > 0.005 && curl < 0.08;
    fingers.push({
      name: FINGER_NAMES[i],
      status: relaxed ? "good" : "warn",
      message: relaxed ? "Relajado — envuelve la baqueta" : "Relaja este dedo — envuelve la baqueta suavemente",
    });
    if (!relaxed) warnings++;
  }

  const angle = wristAngle(lm);
  const wristOk = angle <= 35;
  if (!wristOk) warnings++;

  const overall: HandPostureStatus = warnings === 0 ? "good" : warnings <= 2 ? "warning" : "bad";
  const message = !wristOk
    ? "Muñeca rígida — usa el rebote natural del golpe, no fuerces desde la muñeca."
    : warnings === 0
      ? "Excelente agarre de baqueta — pinza firme y dedos relajados."
      : `${warnings} punto(s) a mejorar — revisa el agarre de pinza pulgar-índice.`;

  return { overall, message, fingers, wristOk };
}

function evaluateSinging(lm: Lm[]): PostureResult {
  const fingers: FingerFeedback[] = [];
  let allRelaxed = true;

  for (let i = 0; i < 5; i++) {
    const curl = fingerCurl(lm, TIPS[i], MCPS[i]);
    const tense = curl > 0.06 || curl < -0.04;
    fingers.push({
      name: FINGER_NAMES[i],
      status: tense ? "warn" : "good",
      message: tense ? "Muy tenso — relaja la mano" : "Relajado",
    });
    if (tense) allRelaxed = false;
  }

  const angle = wristAngle(lm);
  const wristOk = angle <= 40;
  const overall: HandPostureStatus = allRelaxed && wristOk ? "good" : "warning";
  const message = !wristOk
    ? "Muñeca tensa — relaja brazos y manos para no afectar la respiración."
    : allRelaxed
      ? "Manos relajadas — excelente para cantar sin tensión."
      : "Hay tensión en las manos — esto puede afectar tu diafragma y respiración.";

  return { overall, message, fingers, wristOk };
}

function evaluateGeneric(lm: Lm[]): PostureResult {
  const angle = wristAngle(lm);
  const wristOk = angle <= 35;
  const fingers: FingerFeedback[] = [];
  let warnings = 0;

  for (let i = 0; i < 5; i++) {
    const curl = fingerCurl(lm, TIPS[i], MCPS[i]);
    if (curl > 0.01) {
      fingers.push({ name: FINGER_NAMES[i], status: "good", message: "Posición correcta" });
    } else {
      fingers.push({ name: FINGER_NAMES[i], status: "warn", message: "Arquea un poco más" });
      warnings++;
    }
  }

  if (!wristOk) warnings++;
  const overall: HandPostureStatus = warnings === 0 ? "good" : warnings <= 2 ? "warning" : "bad";
  const message = wristOk && warnings === 0
    ? "Buena postura — muñeca recta y dedos arqueados."
    : `${warnings} punto(s) a mejorar.`;

  return { overall, message, fingers, wristOk };
}

const EVALUATORS: Record<string, (lm: Lm[]) => PostureResult> = {
  Piano: evaluatePiano,
  Guitarra: evaluateGuitar,
  "Batería": evaluateDrums,
  Canto: evaluateSinging,
};

export function evaluatePosture(lm: Lm[], instrument: string): PostureResult {
  return (EVALUATORS[instrument] || evaluateGeneric)(lm);
}

// ── Drawing with per-finger color ─────────────────────────
const FINGER_GROUPS = [
  [0, 1, 2, 3, 4],      // thumb
  [0, 5, 6, 7, 8],      // index
  [0, 9, 10, 11, 12],   // middle
  [0, 13, 14, 15, 16],  // ring
  [0, 17, 18, 19, 20],  // pinky
];

const PALM_CONNECTIONS: [number, number][] = [[5,9],[9,13],[13,17]];

function drawHandWithColors(
  ctx: CanvasRenderingContext2D,
  lm: Lm[],
  w: number,
  h: number,
  fingers: FingerFeedback[],
) {
  // Palm connections (neutral color)
  ctx.strokeStyle = "#a855f7";
  ctx.lineWidth = 2;
  for (const [a, b] of PALM_CONNECTIONS) {
    ctx.beginPath();
    ctx.moveTo(lm[a].x * w, lm[a].y * h);
    ctx.lineTo(lm[b].x * w, lm[b].y * h);
    ctx.stroke();
  }

  // Per-finger bone chains with color
  for (let fi = 0; fi < FINGER_GROUPS.length; fi++) {
    const chain = FINGER_GROUPS[fi];
    const color = fingers[fi] ? STATUS_COLOR[fingers[fi].status] : "#a855f7";

    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    for (let j = 0; j < chain.length - 1; j++) {
      ctx.beginPath();
      ctx.moveTo(lm[chain[j]].x * w, lm[chain[j]].y * h);
      ctx.lineTo(lm[chain[j + 1]].x * w, lm[chain[j + 1]].y * h);
      ctx.stroke();
    }

    // Dots on joints with glow on fingertip
    for (let j = 0; j < chain.length; j++) {
      const pt = lm[chain[j]];
      const isTip = j === chain.length - 1;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, isTip ? 5 : 3, 0, 2 * Math.PI);
      ctx.fill();

      if (isTip) {
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(pt.x * w, pt.y * h, 10, 0, 2 * Math.PI);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // Wrist dot
  ctx.fillStyle = "#a855f7";
  ctx.beginPath();
  ctx.arc(lm[WRIST].x * w, lm[WRIST].y * h, 4, 0, 2 * Math.PI);
  ctx.fill();
}

// ── Hook ──────────────────────────────────────────────────
export function useHandPose(instrument: string = "") {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const instrumentRef = useRef(instrument);
  instrumentRef.current = instrument;

  const [state, setState] = useState<HandPoseState>({
    isActive: false,
    isLoading: false,
    error: null,
    handsDetected: 0,
    posture: EMPTY_POSTURE,
    instrument: "",
  });

  const drawResults = useCallback((result: HandLandmarkerResult, posture: PostureResult) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < result.landmarks.length; i++) {
      drawHandWithColors(ctx, result.landmarks[i], canvas.width, canvas.height, posture.fingers);
    }
  }, []);

  const loop = useCallback(() => {
    const video = videoRef.current;
    const landmarker = landmarkerRef.current;
    if (!video || !landmarker || video.readyState < 2) {
      rafRef.current = requestAnimationFrame(loop);
      return;
    }

    const result = landmarker.detectForVideo(video, performance.now());

    if (result.landmarks.length > 0) {
      const posture = evaluatePosture(result.landmarks[0], instrumentRef.current);
      drawResults(result, posture);
      setState((s) => ({ ...s, handsDetected: result.landmarks.length, posture, instrument: instrumentRef.current }));
    } else {
      // Still clear canvas when no hands
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      setState((s) => ({ ...s, handsDetected: 0, posture: EMPTY_POSTURE }));
    }

    rafRef.current = requestAnimationFrame(loop);
  }, [drawResults]);

  const startingRef = useRef(false);

  const start = useCallback(async () => {
    if (startingRef.current || streamRef.current) return;
    startingRef.current = true;
    setState((s) => ({ ...s, isLoading: true, error: null }));
    try {
      // Usa el singleton compartido — no recarga el modelo si ya está en memoria
      landmarkerRef.current = await getSharedLandmarker();

      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setState((s) => ({ ...s, isActive: true, isLoading: false }));
      rafRef.current = requestAnimationFrame(loop);
    } catch (err: any) {
      setState((s) => ({
        ...s,
        isLoading: false,
        error: err?.name === "NotAllowedError"
          ? "Permiso de cámara denegado. Actívalo en la configuración del navegador."
          : "No se pudo iniciar la cámara o el modelo de detección.",
      }));
    } finally {
      startingRef.current = false;
    }
  }, [loop]);

  const stop = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    startingRef.current = false;
    setState((s) => ({ ...s, isActive: false, handsDetected: 0, posture: EMPTY_POSTURE }));
  }, []);

  useEffect(() => {
    return () => {
      // Al desmontar: solo detener el stream y el rAF.
      // NO cerramos el landmarker (es el singleton compartido).
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      // landmarkerRef.current?.close(); // ← NO hacer esto con el singleton
    };
  }, []);

  return { videoRef, canvasRef, ...state, start, stop };
}
