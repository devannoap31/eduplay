/**
 * Safe Web Audio API + Web Speech API sound helper for Picture Word Match.
 * Provides pleasant kids SFX, optional English/Indonesian speech, and gentle ocean music
 * without relying on missing local audio files.
 */

let sharedAudioCtx: AudioContext | null = null;
let musicIntervalId: number | null = null;
let musicStepIndex = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  volume = 0.14,
  delaySec = 0,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const startAt = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, startAt);

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + durationSec + 0.02);
  } catch {
    // Ignore audio playback errors on restricted environments
  }
}

export function playClickSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(620, 0.07, 'sine', 0.1);
}

export function playCorrectSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.14, 'triangle', 0.14, 0);
  playTone(659.25, 0.14, 'triangle', 0.14, 0.09);
  playTone(783.99, 0.24, 'triangle', 0.16, 0.18);
}

export function playWrongSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(310, 0.15, 'sine', 0.12, 0);
  playTone(250, 0.2, 'sine', 0.12, 0.12);
}

export function playFinishSound(enabled: boolean): void {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.22, 'triangle', 0.15, idx * 0.11);
  });
}

export function stopSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors
  }
}

export function speakText(text: string, lang: 'id-ID' | 'en-US', enabled: boolean): void {
  if (!enabled) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = lang === 'en-US' ? 0.88 : 0.96;
    utterance.pitch = 1.08;

    const voices = synth.getVoices();
    const matched = voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2)));
    if (matched) {
      utterance.voice = matched;
    }

    synth.speak(utterance);
  } catch {
    // Ignore speech synthesis failures on unsupported browsers
  }
}

const GENTLE_MELODY_HZ = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0];

export function setBackgroundMusicEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  if (!enabled) {
    if (musicIntervalId !== null) {
      window.clearInterval(musicIntervalId);
      musicIntervalId = null;
    }
    return;
  }

  if (musicIntervalId !== null) return;
  musicStepIndex = 0;
  playTone(GENTLE_MELODY_HZ[0], 0.35, 'sine', 0.035);
  musicIntervalId = window.setInterval(() => {
    musicStepIndex = (musicStepIndex + 1) % GENTLE_MELODY_HZ.length;
    playTone(GENTLE_MELODY_HZ[musicStepIndex], 0.38, 'sine', 0.035);
  }, 680);
}
