/**
 * Lightweight Web Audio API sound effects for touch interactions.
 * Fails silently if browser audio context is unavailable or muted.
 */

let audioCtx: AudioContext | null = null;
let masterVolume = 0.7;

export function setNumberRushVolume(volume: number): void {
  masterVolume = Math.max(0, Math.min(1, volume));
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  endFrequency?: number,
): void {
  if (masterVolume <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const scaledPeak = Math.max(0.002, gainPeak * masterVolume);
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (endFrequency !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, endFrequency),
        now + durationSec,
      );
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(scaledPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ignore audio hardware restrictions
  }
}

export const numberRushAudio = {
  countdown(enabled: boolean, isGo = false): void {
    if (!enabled) return;
    playTone(isGo ? 880 : 520, isGo ? 0.24 : 0.14, 'sine', 0.14, isGo ? 1046 : 440);
  },
  shoot(enabled: boolean): void {
    if (!enabled) return;
    playTone(540, 0.14, 'triangle', 0.12, 220);
  },
  pop(enabled: boolean): void {
    if (!enabled) return;
    playTone(460, 0.09, 'sine', 0.15, 880);
  },
  wrong(enabled: boolean): void {
    if (!enabled) return;
    playTone(210, 0.18, 'sawtooth', 0.08, 130);
  },
  waveUp(enabled: boolean): void {
    if (!enabled) return;
    playTone(523, 0.12, 'sine', 0.12, 659);
    setTimeout(() => playTone(659, 0.18, 'sine', 0.12, 784), 100);
  },
  finish(enabled: boolean): void {
    if (!enabled) return;
    playTone(523, 0.14, 'triangle', 0.12, 659);
    setTimeout(() => playTone(659, 0.14, 'triangle', 0.12, 784), 120);
    setTimeout(() => playTone(784, 0.25, 'triangle', 0.14, 1046), 240);
  },
};
