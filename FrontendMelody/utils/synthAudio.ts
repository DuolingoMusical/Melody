/**
 * synthAudio.ts
 * Lightweight Web Audio API synthesizer for gamification feedback.
 * Generates pleasant arpeggios and error tones without any static audio files.
 */

let _ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!_ctx || _ctx.state === "closed") {
    _ctx = new AudioContext();
  }
  return _ctx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  gain: number = 0.3,
  type: OscillatorType = "sine"
): void {
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gainNode.gain.setValueAtTime(gain, startTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration);
}

/** Play a cheerful ascending arpeggio — "Correct!" */
export function playCorrect(): void {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const now = ctx.currentTime;
  // C5 - E5 - G5 - C6 : major arpeggio
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone(ctx, freq, now + i * 0.08, 0.3, 0.28, "triangle");
  });
}

/** Play a dissonant descending tone — "Wrong!" */
export function playWrong(): void {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const now = ctx.currentTime;
  // Descending minor 2nd: sounds "sad/error"
  playTone(ctx, 311.13, now, 0.18, 0.35, "sawtooth");
  playTone(ctx, 233.08, now + 0.18, 0.32, 0.35, "sawtooth");
}

/** Play a gentle pop — button press feedback */
export function playPop(): void {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const now = ctx.currentTime;
  playTone(ctx, 880, now, 0.06, 0.15, "sine");
}
