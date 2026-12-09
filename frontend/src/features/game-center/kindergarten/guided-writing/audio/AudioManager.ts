export type SoundEffectKey =
  | 'tap'
  | 'bubblePop'
  | 'bubblePopSoft'
  | 'traceStep'
  | 'traceWrong'
  | 'star'
  | 'complete'
  | 'next'
  | 'comingSoon';

export interface AudioTrackRegistry {
  bgmUrl: string | null;
  sfx: Record<SoundEffectKey, string | null>;
  voiceLetters?: Partial<Record<number, string>>;
  voiceNumbers?: Partial<Record<number, string>>;
}

interface PopVariationPreset {
  fStart: number;
  fEnd: number;
  sweepSec: number;
  noiseFreq: number;
  chimeStart: number;
  chimeEnd: number;
  gainScale: number;
}

const POP_FULL_VARIATIONS: readonly PopVariationPreset[] = [
  { fStart: 400, fEnd: 1180, sweepSec: 0.082, noiseFreq: 1650, chimeStart: 1320, chimeEnd: 1760, gainScale: 1.0 },
  { fStart: 440, fEnd: 1240, sweepSec: 0.078, noiseFreq: 1850, chimeStart: 1420, chimeEnd: 1880, gainScale: 0.96 },
  { fStart: 380, fEnd: 1120, sweepSec: 0.088, noiseFreq: 1500, chimeStart: 1260, chimeEnd: 1680, gainScale: 1.0 },
  { fStart: 470, fEnd: 1290, sweepSec: 0.074, noiseFreq: 2000, chimeStart: 1480, chimeEnd: 1960, gainScale: 0.92 },
];

const POP_SOFT_VARIATIONS: readonly PopVariationPreset[] = [
  { fStart: 480, fEnd: 1160, sweepSec: 0.058, noiseFreq: 1900, chimeStart: 1380, chimeEnd: 1740, gainScale: 0.68 },
  { fStart: 520, fEnd: 1220, sweepSec: 0.054, noiseFreq: 2100, chimeStart: 1460, chimeEnd: 1840, gainScale: 0.65 },
  { fStart: 450, fEnd: 1100, sweepSec: 0.062, noiseFreq: 1750, chimeStart: 1300, chimeEnd: 1660, gainScale: 0.7 },
];

/**
 * Audio manager untuk GuidedWriting.
 * Mendukung penggantian URL file audio asli di `src/assets/audio/` tanpa mengubah pemanggil,
 * serta menggunakan sintesis Web Audio API untuk efek suara bubble pop yang lucu & ringan.
 */
class GuidedWritingAudioManager {
  private musicEnabled = true;
  private sfxEnabled = true;
  private volume = 0.7;
  private bgmAudio: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private registry: AudioTrackRegistry = {
    // TODO: Isi URL musik latar via getAudioAssetUrl('background-music', '...')
    bgmUrl: null,
    sfx: {
      // TODO: Isi URL efek suara via getAudioAssetUrl('sound-effects', '...')
      tap: null,
      bubblePop: null,
      bubblePopSoft: null,
      traceStep: null,
      traceWrong: null,
      star: null,
      complete: null,
      next: null,
      comingSoon: null,
    },
  };

  public configureTracks(partial: Partial<AudioTrackRegistry>): void {
    this.registry = {
      bgmUrl: partial.bgmUrl !== undefined ? partial.bgmUrl : this.registry.bgmUrl,
      sfx: {
        ...this.registry.sfx,
        ...(partial.sfx ?? {}),
      },
      voiceLetters: {
        ...this.registry.voiceLetters,
        ...(partial.voiceLetters ?? {}),
      },
      voiceNumbers: {
        ...this.registry.voiceNumbers,
        ...(partial.voiceNumbers ?? {}),
      },
    };
    if (this.bgmAudio && this.registry.bgmUrl) {
      this.bgmAudio.src = this.registry.bgmUrl;
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.bgmAudio) {
      this.bgmAudio.volume = this.volume;
    }
  }

  public startMusic(): void {
    if (!this.musicEnabled || !this.registry.bgmUrl) return;
    if (!this.bgmAudio) {
      this.bgmAudio = new Audio(this.registry.bgmUrl);
      this.bgmAudio.loop = true;
    }
    this.bgmAudio.volume = this.volume;
    this.bgmAudio.play().catch(() => {
      // Autoplay may require user interaction on IFP browsers
    });
  }

  public stopMusic(): void {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
  }

  private getOrCreateContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume().catch(() => {});
      }
      return this.audioCtx;
    } catch {
      return null;
    }
  }

  private getOrCreateNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const frameCount = Math.max(1, Math.floor(ctx.sampleRate * 0.08));
    const buffer = ctx.createBuffer(1, frameCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (frameCount * 0.35));
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private playSynthBubblePop(soft: boolean): void {
    if (this.volume <= 0.01) return;
    const ctx = this.getOrCreateContext();
    if (!ctx) return;

    try {
      const pool = soft ? POP_SOFT_VARIATIONS : POP_FULL_VARIATIONS;
      const preset = pool[Math.floor(Math.random() * pool.length)];
      const now = ctx.currentTime;

      // Peak diperkuat agar letupan balon air terdengar jelas namun tetap bebas clipping
      const masterLevel = Math.min(0.54, Math.max(0.06, this.volume * 0.5 * preset.gainScale));

      // 1) Nada sinus meluncur cepat naik (~400 -> 1250 Hz dalam ~80ms)
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(preset.fStart, now);
      osc.frequency.exponentialRampToValueAtTime(preset.fEnd, now + preset.sweepSec);

      oscGain.gain.setValueAtTime(0.0001, now);
      oscGain.gain.linearRampToValueAtTime(masterLevel, now + 0.01);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + preset.sweepSec + 0.045);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + preset.sweepSec + 0.055);

      // 2) Semburan percikan air tersaring (band-pass) khas efek "pyar" balon air meletus
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = this.getOrCreateNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(preset.noiseFreq, now + 0.012);
      filter.frequency.exponentialRampToValueAtTime(Math.max(900, preset.noiseFreq * 0.55), now + 0.115);
      filter.Q.setValueAtTime(1.8, now + 0.012);

      const noiseGain = ctx.createGain();
      const noisePeak = masterLevel * (soft ? 0.36 : 0.62);
      noiseGain.gain.setValueAtTime(0.0001, now + 0.01);
      noiseGain.gain.linearRampToValueAtTime(noisePeak, now + 0.022);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + (soft ? 0.09 : 0.125));

      noiseSource.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseSource.start(now + 0.01);
      noiseSource.stop(now + 0.135);

      // 3) Dua pantulan tetesan air imut di akhir (total durasi < 0.36 dtk)
      const dropStart = now + preset.sweepSec * 0.58;
      const dropOsc = ctx.createOscillator();
      const dropGain = ctx.createGain();
      dropOsc.type = 'sine';
      dropOsc.frequency.setValueAtTime(preset.chimeStart, dropStart);
      dropOsc.frequency.exponentialRampToValueAtTime(preset.chimeEnd, dropStart + 0.085);

      dropGain.gain.setValueAtTime(0.0001, dropStart);
      dropGain.gain.linearRampToValueAtTime(masterLevel * (soft ? 0.3 : 0.44), dropStart + 0.01);
      dropGain.gain.exponentialRampToValueAtTime(0.0001, dropStart + 0.13);

      dropOsc.connect(dropGain);
      dropGain.connect(ctx.destination);
      dropOsc.start(dropStart);
      dropOsc.stop(dropStart + 0.14);

      if (!soft) {
        const plipStart = dropStart + 0.055;
        const plipOsc = ctx.createOscillator();
        const plipGain = ctx.createGain();
        plipOsc.type = 'sine';
        plipOsc.frequency.setValueAtTime(preset.chimeEnd * 0.85, plipStart);
        plipOsc.frequency.exponentialRampToValueAtTime(preset.chimeEnd * 1.18, plipStart + 0.065);

        plipGain.gain.setValueAtTime(0.0001, plipStart);
        plipGain.gain.linearRampToValueAtTime(masterLevel * 0.24, plipStart + 0.008);
        plipGain.gain.exponentialRampToValueAtTime(0.0001, plipStart + 0.095);

        plipOsc.connect(plipGain);
        plipGain.connect(ctx.destination);
        plipOsc.start(plipStart);
        plipOsc.stop(plipStart + 0.11);
      }
    } catch {
      // Abaikan aman bila AudioContext tidak tersedia
    }
  }

  private playSynthTraceStep(): void {
    if (this.volume <= 0.01) return;
    const ctx = this.getOrCreateContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const level = Math.min(0.28, Math.max(0.05, this.volume * 0.3));
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(990, now + 0.09);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } catch {
      // Abaikan aman
    }
  }

  private playSynthTraceWrong(): void {
    if (this.volume <= 0.01) return;
    const ctx = this.getOrCreateContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const level = Math.min(0.16, Math.max(0.03, this.volume * 0.18));
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(185, now + 0.09);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // Abaikan aman
    }
  }

  /**
   * Efek suara halus bernada naik saat jari anak menggeser/menulis mengikuti jalur.
   */
  public playTraceGlide(progress = 0.5): void {
    if (!this.sfxEnabled || this.volume <= 0.01) return;
    const ctx = this.getOrCreateContext();
    if (!ctx) return;

    try {
      const clamped = Math.max(0, Math.min(1, progress));
      const now = ctx.currentTime;
      const level = Math.min(0.18, Math.max(0.03, this.volume * 0.2));
      const baseFreq = 460 + clamped * 380;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.045);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(level, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.075);

      // Sedikit tekstur sapuan air lembut agar terasa seperti mengusap jelly
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = this.getOrCreateNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400 + clamped * 600, now);
      filter.Q.setValueAtTime(2.6, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(level * 0.42, now + 0.006);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      noiseSource.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noiseSource.start(now);
      noiseSource.stop(now + 0.055);
    } catch {
      // Abaikan aman
    }
  }

  public playSfx(key: SoundEffectKey): void {
    if (!this.sfxEnabled) return;
    const url = this.registry.sfx[key];
    if (!url) {
      if (key === 'bubblePop') {
        this.playSynthBubblePop(false);
      } else if (key === 'bubblePopSoft' || key === 'tap') {
        this.playSynthBubblePop(true);
      } else if (key === 'traceStep') {
        this.playSynthTraceStep();
      } else if (key === 'traceWrong') {
        this.playSynthTraceWrong();
      }
      return;
    }
    const audio = new Audio(url);
    audio.volume = this.volume;
    audio.play().catch(() => {});
  }

  private speakSpokenText(spokenText: string, customUrl?: string): void {
    if (!this.sfxEnabled) return;

    if (customUrl) {
      const audio = new Audio(customUrl);
      audio.volume = this.volume;
      audio.play().catch(() => {});
      return;
    }

    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      return;
    }

    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(spokenText);
      const voices = synth.getVoices();
      const idVoice = voices.find((v) => v.lang.toLowerCase().startsWith('id'));
      if (idVoice) {
        utterance.voice = idVoice;
      }
      utterance.lang = 'id-ID';
      utterance.rate = 0.86;
      utterance.pitch = 1.08;
      utterance.volume = Math.min(1, Math.max(0.2, this.volume));
      synth.speak(utterance);
    } catch {
      // Abaikan aman bila SpeechSynthesis tidak didukung pada browser/IFP
    }
  }

  public speakHijaiyah(letterId: number, spokenText: string): void {
    this.speakSpokenText(spokenText, this.registry.voiceLetters?.[letterId]);
  }

  public speakNumber(numberId: number, spokenText: string): void {
    this.speakSpokenText(spokenText, this.registry.voiceNumbers?.[numberId]);
  }

  /**
   * Musik kemenangan meriah tanpa suara narasi saat seluruh murid menyelesaikan latihan (finish).
   */
  public playVictoryMusic(): void {
    if ((!this.musicEnabled && !this.sfxEnabled) || this.volume <= 0.01) return;
    const ctx = this.getOrCreateContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime + 0.04;
      const masterLevel = Math.min(0.28, Math.max(0.06, this.volume * 0.28));

      // Melodi arpeggio kemenangan ceria (C5 - E5 - G5 - C6 -> G5 - C6 -> akor penutup C mayor hangat)
      const melodyNotes: Array<{ freq: number; offset: number; dur: number; type?: OscillatorType }> = [
        { freq: 523.25, offset: 0.0, dur: 0.16, type: 'triangle' }, // C5
        { freq: 659.25, offset: 0.13, dur: 0.16, type: 'triangle' }, // E5
        { freq: 783.99, offset: 0.26, dur: 0.16, type: 'triangle' }, // G5
        { freq: 1046.5, offset: 0.39, dur: 0.28, type: 'triangle' }, // C6
        { freq: 783.99, offset: 0.68, dur: 0.15, type: 'triangle' }, // G5
        { freq: 880.0, offset: 0.83, dur: 0.15, type: 'triangle' }, // A5
        { freq: 987.77, offset: 0.98, dur: 0.15, type: 'triangle' }, // B5
        { freq: 1046.5, offset: 1.15, dur: 0.72, type: 'triangle' }, // C6 puncak
        // Harmoni akor penutup hangat
        { freq: 523.25, offset: 1.15, dur: 0.72, type: 'sine' },
        { freq: 659.25, offset: 1.15, dur: 0.72, type: 'sine' },
        { freq: 783.99, offset: 1.15, dur: 0.72, type: 'sine' },
        { freq: 1318.51, offset: 1.24, dur: 0.55, type: 'sine' }, // E6 kilau akhir
      ];

      melodyNotes.forEach((n) => {
        const t0 = now + n.offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = n.type ?? 'triangle';
        osc.frequency.setValueAtTime(n.freq, t0);

        const noteGain = n.type === 'sine' ? masterLevel * 0.48 : masterLevel;
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(noteGain, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.dur);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + n.dur + 0.03);
      });
    } catch {
      // Abaikan aman bila AudioContext tidak tersedia
    }
  }

  public dispose(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors on unmount
      }
    }
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio.src = '';
      this.bgmAudio = null;
    }
    if (this.audioCtx) {
      void this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
    this.noiseBuffer = null;
  }
}

export const audioManager = new GuidedWritingAudioManager();
