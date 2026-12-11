import { getAssetUrl, hasAsset } from '@/utils/asset.util';
import { DECORATION_ASSETS, resolveAnimalSoundUrl, resolveAnimalVoiceUrl } from './animals.data';
import { WordMatchItem } from './types';

/**
 * Safe Web Audio API, HTMLAudioElement asset playback, and Web Speech API helper
 * for Picture Word Match. Prevents overlapping voices or stale animal sounds.
 */

let sharedAudioCtx: AudioContext | null = null;
let musicIntervalId: number | null = null;
let musicStepIndex = 0;
let bgmAudioEl: HTMLAudioElement | null = null;
let currentAnimalAudio: HTMLAudioElement | null = null;
let currentVoiceAudio: HTMLAudioElement | null = null;
let animalPlayToken = 0;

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
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    // Crisp underwater bubble-pop tap consistent with TIRTANUSA kindergarten games
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(1120, now + 0.065);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  } catch {
    // Ignore audio restrictions
  }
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
  if (currentVoiceAudio) {
    try {
      currentVoiceAudio.pause();
      currentVoiceAudio.currentTime = 0;
    } catch {
      // Ignore audio element stop errors
    }
    currentVoiceAudio = null;
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors
  }
}

export function unlockAudioPlayback(): void {
  getAudioContext();
}

export function stopAnimalSound(): void {
  animalPlayToken += 1;
  if (!currentAnimalAudio) return;
  try {
    currentAnimalAudio.pause();
    currentAnimalAudio.currentTime = 0;
  } catch {
    // Ignore audio element stop errors
  }
  currentAnimalAudio = null;
}

export function stopAllAudio(): void {
  stopAnimalSound();
  stopSpeech();
}

export function speakText(text: string, lang: 'id-ID' | 'en-US', enabled: boolean): void {
  if (!enabled) return;
  stopSpeech();
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = lang === 'en-US' ? 0.85 : 0.96;
    utterance.pitch = 1.06;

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

/**
 * Pronounces an animal option or word in clear English.
 * Prefers local recorded voice files when present, otherwise uses browser English TTS.
 */
export function speakAnimalWord(word: string, enabled: boolean): void {
  if (!enabled) return;
  stopSpeech();

  const recordedUrl = resolveAnimalVoiceUrl(word);
  if (recordedUrl && typeof Audio !== 'undefined') {
    try {
      const audio = new Audio(recordedUrl);
      audio.volume = 0.95;
      currentVoiceAudio = audio;
      audio.addEventListener('ended', () => {
        if (currentVoiceAudio === audio) {
          currentVoiceAudio = null;
        }
      });
      audio.play().catch(() => {
        speakText(word, 'en-US', enabled);
      });
      return;
    } catch {
      // Fall back to English TTS below
    }
  }

  speakText(word, 'en-US', enabled);
}

export type AnimalSoundPlaybackState = 'playing' | 'ended' | 'blocked' | 'error' | 'unavailable';

/**
 * Plays a real local animal sound clip and stops any previous animal sound cleanly.
 * Never fakes animal sounds using TTS words (e.g. speaking "meow") or external URLs,
 * and surfaces autoplay/playback errors instead of ignoring them silently.
 */
export function playAnimalSound(
  animal: WordMatchItem,
  enabled: boolean,
  onStatusChange?: (state: AnimalSoundPlaybackState) => void,
): boolean {
  stopAnimalSound();
  if (!enabled) return false;

  const assetUrl = resolveAnimalSoundUrl(animal);
  if (!assetUrl || typeof Audio === 'undefined') {
    onStatusChange?.('unavailable');
    return false;
  }

  const token = animalPlayToken;

  try {
    const audio = new Audio(assetUrl);
    audio.volume = 0.78;
    audio.preload = 'auto';
    currentAnimalAudio = audio;

    audio.addEventListener('ended', () => {
      if (currentAnimalAudio === audio) {
        currentAnimalAudio = null;
      }
      if (token === animalPlayToken) {
        onStatusChange?.('ended');
      }
    });

    audio.addEventListener('error', () => {
      if (currentAnimalAudio === audio) {
        currentAnimalAudio = null;
      }
      if (token === animalPlayToken) {
        console.warn(`[PictureWordMatch] Failed loading animal audio for ${animal.word}: ${assetUrl}`);
        onStatusChange?.('error');
      }
    });

    const playPromise = audio.play();
    onStatusChange?.('playing');
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err: unknown) => {
        if (currentAnimalAudio === audio) {
          currentAnimalAudio = null;
        }
        if (token !== animalPlayToken) {
          return;
        }
        const errName =
          err && typeof err === 'object' && 'name' in err ? String((err as { name: string }).name) : '';
        if (errName === 'AbortError') {
          onStatusChange?.('ended');
          return;
        }
        console.warn(`[PictureWordMatch] Animal audio playback blocked/failed for ${animal.word}:`, err);
        onStatusChange?.(errName === 'NotAllowedError' ? 'blocked' : 'error');
      });
    }
    return true;
  } catch (err) {
    console.warn(`[PictureWordMatch] Exception starting animal audio for ${animal.word}:`, err);
    onStatusChange?.('error');
    return false;
  }
}

const GENTLE_MELODY_HZ = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.0];

export function setBackgroundMusicEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;

  if (!enabled) {
    if (bgmAudioEl) {
      try {
        bgmAudioEl.pause();
      } catch {
        // Ignore pause errors
      }
    }
    if (musicIntervalId !== null) {
      window.clearInterval(musicIntervalId);
      musicIntervalId = null;
    }
    return;
  }

  // Prefer the real project background theme song added to `src/assets/audio/background-music/`
  if (hasAsset(DECORATION_ASSETS.bgmTheme) && typeof Audio !== 'undefined') {
    const themeUrl = getAssetUrl(DECORATION_ASSETS.bgmTheme);
    if (themeUrl) {
      try {
        if (!bgmAudioEl) {
          bgmAudioEl = new Audio(themeUrl);
          bgmAudioEl.loop = true;
        }
        bgmAudioEl.volume = 0.24;
        bgmAudioEl.play().catch((err: unknown) => {
          console.warn('[PictureWordMatch] Theme music playback blocked/failed:', err);
        });
        return;
      } catch {
        // Fall back to gentle Web Audio melody below if needed
      }
    }
  }

  if (musicIntervalId !== null) return;
  musicStepIndex = 0;
  playTone(GENTLE_MELODY_HZ[0], 0.35, 'sine', 0.035);
  musicIntervalId = window.setInterval(() => {
    musicStepIndex = (musicStepIndex + 1) % GENTLE_MELODY_HZ.length;
    playTone(GENTLE_MELODY_HZ[musicStepIndex], 0.38, 'sine', 0.035);
  }, 680);
}
