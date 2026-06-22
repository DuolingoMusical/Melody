import { useCallback, useEffect, useRef } from "react";

const NOTE_FREQ: Record<string, number> = {
  "Do": 261.63, "Do#": 277.18, "Re": 293.66, "Re#": 311.13,
  "Mi": 329.63, "Fa": 349.23, "Fa#": 369.99, "Sol": 392.00,
  "Sol#": 415.30, "La": 440.00, "La#": 466.16, "Si": 493.88,
};

export function useSoundFx() {
  const ctxRef = useRef<AudioContext | null>(null);
  const seqTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) ctxRef.current = new AudioContext();
    return ctxRef.current;
  }, []);

  const playCorrect = useCallback(() => {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(523, ctx.currentTime);
    osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
    osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.35);
  }, [getCtx]);

  const playWrong = useCallback(() => {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "square";
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.setValueAtTime(150, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.25);
  }, [getCtx]);

  const playLevelUp = useCallback(() => {
    const ctx = getCtx();
    [523, 659, 784, 1047].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.2);
      osc.start(ctx.currentTime + i * 0.12);
      osc.stop(ctx.currentTime + i * 0.12 + 0.2);
    });
  }, [getCtx]);

  const playNote = useCallback((note: string, duration = 0.5, octaveShift = 0) => {
    const ctx = getCtx();
    const freq = NOTE_FREQ[note];
    if (!freq) return;
    const finalFreq = freq * Math.pow(2, octaveShift);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.value = finalFreq;
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.setValueAtTime(0.25, ctx.currentTime + duration * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  }, [getCtx]);

  const playSequence = useCallback((notes: string[], bpm = 120) => {
    seqTimersRef.current.forEach(clearTimeout);
    seqTimersRef.current = [];
    const interval = 60 / bpm;
    notes.forEach((note, i) => {
      const t = setTimeout(() => playNote(note, interval * 0.8), i * interval * 1000);
      seqTimersRef.current.push(t);
    });
  }, [playNote]);

  useEffect(() => {
    return () => {
      seqTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  return { playCorrect, playWrong, playLevelUp, playNote, playSequence };
}
