import { useSyncExternalStore } from 'react'

export interface AudioCueSpec {
  id: string
  filename: string
  narration: string
  usage: string
}

export const AUDIO_RECORDING_LIST: AudioCueSpec[] = [
  { id: 'welcome', filename: 'welcome.mp3', narration: 'Hai teman-teman! Yuk main bareng Bimo!', usage: 'Halaman pembuka' },
  { id: 'tutorial', filename: 'tutorial.mp3', narration: 'Sentuh bendanya, lalu masukkan ke keranjang yang pas ya!', usage: 'Halaman aturan main' },
  { id: 'learn-intro', filename: 'learn-intro.mp3', narration: 'Yuk cari yang warna merah!', usage: 'Pengenalan warna interaktif' },
  { id: 'play-intro', filename: 'play-intro.mp3', narration: 'Yuk masukkan benda ke keranjang warnanya!', usage: 'Mulai permainan' },
  { id: 'correct', filename: 'correct.mp3', narration: 'Yeay, pintar! Apelnya warna merah!', usage: 'Jawaban benar' },
  { id: 'retry', filename: 'retry.mp3', narration: 'Ups, coba lihat lagi ya!', usage: 'Jawaban belum tepat' },
  { id: 'completed', filename: 'completed.mp3', narration: 'Hore! Kamu hebat, semua babak sudah selesai!', usage: 'Misi selesai' },
]

class GameAudioService {
  private muted = false
  private unlocked = false
  private listeners = new Set<() => void>()
  private ctx: AudioContext | null = null
  private isContextWarmed = false
  private cachedVoices: SpeechSynthesisVoice[] = []
  private speechTimer: ReturnType<typeof setTimeout> | null = null
  private speechWatchdog: ReturnType<typeof setTimeout> | null = null
  private activeSpeechDone: Promise<void> = Promise.resolve()
  private resolveActiveSpeech: (() => void) | null = null
  private speechSequence = 0

  constructor() {
    if (typeof window === 'undefined') return

    // Hangatkan AudioContext sejak pointerdown/keydown pertama sebelum event click berjalan
    const preUnlock = (): void => {
      this.unlock()
      window.removeEventListener('pointerdown', preUnlock, true)
      window.removeEventListener('touchstart', preUnlock, true)
      window.removeEventListener('keydown', preUnlock, true)
    }
    window.addEventListener('pointerdown', preUnlock, { capture: true, passive: true })
    window.addEventListener('touchstart', preUnlock, { capture: true, passive: true })
    window.addEventListener('keydown', preUnlock, { capture: true, passive: true })

    if ('speechSynthesis' in window) {
      this.refreshVoices()
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        this.refreshVoices()
      })
    }
  }

  public get isMuted(): boolean {
    return this.muted
  }

  public get isUnlocked(): boolean {
    return this.unlocked
  }

  public subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  public getMutedSnapshot = (): boolean => this.muted

  private notifyListeners(): void {
    for (const listener of this.listeners) {
      listener()
    }
  }

  private refreshVoices(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    this.cachedVoices = window.speechSynthesis.getVoices()
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      this.ctx = new AudioCtx({ latencyHint: 'interactive' })
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    if (!this.isContextWarmed && this.ctx.state === 'running') {
      this.warmContextBuffer(this.ctx)
    }
    return this.ctx
  }

  private warmContextBuffer(ctx: AudioContext): void {
    try {
      const buffer = ctx.createBuffer(1, 1, 22050)
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(ctx.destination)
      source.start(0)
      this.isContextWarmed = true
    } catch {
      // Abaikan jika gagal membuat buffer pemanas
    }
  }

  public unlock(): void {
    this.unlocked = true
    const ctx = this.ensureContext()
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (!this.isContextWarmed) {
          this.warmContextBuffer(ctx)
        }
      })
    }
    if (this.cachedVoices.length === 0) {
      this.refreshVoices()
    }
  }

  public toggleMute(): boolean {
    this.unlock()
    this.muted = !this.muted
    if (this.muted) {
      this.stopSpeech()
    }
    this.notifyListeners()
    return this.muted
  }

  private clearSpeechTimers(): void {
    if (this.speechTimer) {
      clearTimeout(this.speechTimer)
      this.speechTimer = null
    }
    if (this.speechWatchdog) {
      clearTimeout(this.speechWatchdog)
      this.speechWatchdog = null
    }
  }

  private resolvePendingSpeech(): void {
    this.clearSpeechTimers()
    if (this.resolveActiveSpeech) {
      const resolve = this.resolveActiveSpeech
      this.resolveActiveSpeech = null
      resolve()
    }
  }

  public stopSpeech(): void {
    this.speechSequence += 1
    this.resolvePendingSpeech()
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel()
      }
    }
  }

  public whenSpeechDone(): Promise<void> {
    return this.activeSpeechDone
  }

  private pickIndonesianVoice(): SpeechSynthesisVoice | undefined {
    if (this.cachedVoices.length === 0) {
      this.refreshVoices()
    }
    const localId =
      this.cachedVoices.find((v) => v.localService && v.lang.toLowerCase() === 'id-id') ??
      this.cachedVoices.find((v) => v.localService && v.lang.toLowerCase().startsWith('id'))
    if (localId) return localId

    return (
      this.cachedVoices.find((v) => v.lang.toLowerCase() === 'id-id') ??
      this.cachedVoices.find((v) => v.lang.toLowerCase().startsWith('id'))
    )
  }

  public speak(text: string): void {
    this.resolvePendingSpeech()

    if (this.muted || !this.unlocked || !text.trim()) {
      this.activeSpeechDone = Promise.resolve()
      return
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.activeSpeechDone = Promise.resolve()
      return
    }

    const currentSeq = ++this.speechSequence
    this.activeSpeechDone = new Promise<void>((resolve) => {
      this.resolveActiveSpeech = resolve
    })

    const finishIfCurrent = (): void => {
      if (currentSeq !== this.speechSequence) return
      this.resolvePendingSpeech()
    }

    try {
      const synth = window.speechSynthesis
      const wasBusy = synth.speaking || synth.pending
      if (wasBusy) {
        synth.cancel()
      }

      this.speechWatchdog = setTimeout(finishIfCurrent, 6500)

      const dispatch = (): void => {
        if (currentSeq !== this.speechSequence || this.muted) {
          finishIfCurrent()
          return
        }
        if (synth.paused) {
          synth.resume()
        }
        const utterance = new SpeechSynthesisUtterance(text)
        utterance.lang = 'id-ID'
        utterance.rate = 1.32
        utterance.pitch = 1.15
        utterance.volume = 1

        const voice = this.pickIndonesianVoice()
        if (voice) {
          utterance.voice = voice
        }

        utterance.onend = finishIfCurrent
        utterance.onerror = finishIfCurrent

        synth.speak(utterance)
      }

      if (wasBusy) {
        this.speechTimer = setTimeout(() => {
          this.speechTimer = null
          dispatch()
        }, 45)
      } else {
        dispatch()
      }
    } catch {
      finishIfCurrent()
    }
  }

  private scheduleOscillator(
    ctx: AudioContext,
    freq: number,
    duration: number,
    type: OscillatorType,
    delay: number,
    gainPeak: number,
    endFreq?: number
  ): void {
    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration)
    }

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + duration + 0.02)
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    delay = 0,
    gainPeak = 0.16,
    endFreq?: number
  ): void {
    if (this.muted || !this.unlocked) return
    const ctx = this.ensureContext()
    if (!ctx) return

    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (!this.muted) {
          this.scheduleOscillator(ctx, freq, duration, type, delay, gainPeak, endFreq)
        }
      })
      return
    }

    this.scheduleOscillator(ctx, freq, duration, type, delay, gainPeak, endFreq)
  }

  public playPop(): void {
    this.unlock()
    this.playTone(480, 0.075, 'sine', 0, 0.14, 740)
  }

  public playSelect(): void {
    this.unlock()
    this.playTone(540, 0.07, 'triangle', 0, 0.14)
    this.playTone(720, 0.09, 'triangle', 0.04, 0.15)
  }

  public playBasketTap(): void {
    this.unlock()
    this.playTone(400, 0.07, 'sine', 0, 0.14, 520)
  }

  public playPaintSplash(): void {
    this.unlock()
    this.playTone(420, 0.08, 'sine', 0, 0.14, 780)
    this.playTone(620, 0.09, 'triangle', 0.045, 0.15)
    this.playTone(880, 0.12, 'sine', 0.09, 0.14)
  }

  public playWhoosh(): void {
    if (this.muted || !this.unlocked) return
    this.playTone(320, 0.12, 'sine', 0, 0.08, 660)
  }

  public playCorrect(streak = 1): void {
    this.unlock()
    const semitoneBoost = Math.min(streak - 1, 4)
    const ratio = Math.pow(1.059463, semitoneBoost)
    this.playTone(523.25 * ratio, 0.075, 'triangle', 0, 0.16)
    this.playTone(659.25 * ratio, 0.075, 'triangle', 0.045, 0.16)
    this.playTone(783.99 * ratio, 0.095, 'triangle', 0.09, 0.18)
    this.playTone(1046.5 * ratio, 0.16, 'sine', 0.135, 0.18)
  }

  public playRetry(): void {
    this.unlock()
    this.playTone(392.0, 0.085, 'sine', 0, 0.12, 329.63)
    this.playTone(329.63, 0.11, 'sine', 0.075, 0.1, 293.66)
  }

  public playCelebrate(): void {
    this.unlock()
    const notes = [
      { f: 523.25, d: 0.085, t: 0 },
      { f: 659.25, d: 0.085, t: 0.06 },
      { f: 783.99, d: 0.085, t: 0.12 },
      { f: 1046.5, d: 0.13, t: 0.18 },
      { f: 880.0, d: 0.085, t: 0.3 },
      { f: 1046.5, d: 0.22, t: 0.38 },
    ]
    for (const n of notes) {
      this.playTone(n.f, n.d, 'triangle', n.t, 0.18)
    }
  }
}

export const gameAudio = new GameAudioService()

export function useAudioMuted(): boolean {
  return useSyncExternalStore(gameAudio.subscribe, gameAudio.getMutedSnapshot)
}
