/**
 * audio.ts — Pusat layanan suara game Sort It! (Musik Latar, Efek Suara, dan Narasi Bimo).
 * Dipakai oleh SortItGame, useSortGame, BottomQuickMenu, dan hampir seluruh screen.
 * Musik & SFX disintesis real-time lewat Web Audio API; suara Bimo memprioritaskan MP3 (voiceManifest) lalu fallback ke SpeechSynthesis.
 */
import { useSyncExternalStore } from 'react'
import { getVoiceClipUrls } from '../data/voiceManifest'

// Master volume kanal musik latar (BGM) yang dikalikan dengan tiap nada marimba/shaker
const BGM_FIXED_GAIN = 0.85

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
  { id: 'correct', filename: 'correct.mp3', narration: 'Yey, pintar! Apelnya warna merah!', usage: 'Jawaban benar' },
  { id: 'retry', filename: 'retry.mp3', narration: 'Ups, coba lihat lagi ya!', usage: 'Jawaban belum tepat' },
  { id: 'completed', filename: 'completed.mp3', narration: 'Hore! Kamu hebat, semua babak sudah selesai!', usage: 'Misi selesai' },
]

class GameAudioService {
  private muted = false
  private unlocked = false
  private listeners = new Set<() => void>()
  private ctx: AudioContext | null = null
  private isContextWarmed = false
  private isSpeechWarmed = false
  private cachedVoices: SpeechSynthesisVoice[] = []
  private speechTimer: ReturnType<typeof setTimeout> | null = null
  private speechWatchdog: ReturnType<typeof setTimeout> | null = null
  private bgmTimer: ReturnType<typeof setInterval> | null = null
  private bgmStep = 0
  private nextBgmTime = 0
  private bgmGain: GainNode | null = null
  private activeSpeechDone: Promise<void> = Promise.resolve()
  private resolveActiveSpeech: (() => void) | null = null
  private speechSequence = 0
  private activeUtterance: SpeechSynthesisUtterance | null = null
  private voiceBufferCache = new Map<string, AudioBuffer>()
  private inflightVoiceLoads = new Map<string, Promise<AudioBuffer | null>>()
  private activeVoiceSources: AudioBufferSourceNode[] = []
  private coreVoicePreloaded = false
  private preUnlockBound = false
  private readonly handlePreUnlock = (): void => {
    this.unlock()
    if (this.ctx?.state === 'running') {
      this.detachPreUnlockListeners()
    }
  }

  constructor() {
    if (typeof window === 'undefined') return

    // Hentikan loop audio lama saat hot-reload atau remount agar lagu tidak bertumpuk ganda
    const audioHost = globalThis as { __sortItAudioStopPrevious?: () => void }
    audioHost.__sortItAudioStopPrevious?.()
    audioHost.__sortItAudioStopPrevious = () => {
      this.stopBgmLoop()
      this.stopSpeech()
    }

    // Listener pre-unlock hanya dipasang saat SortItGame aktif (lewat unlock()), bukan saat modul di-import.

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

  // Mengikat listener interaksi pertama untuk membuka blokir autoplay audio browser sampai AudioContext aktif ('running')
  private attachPreUnlockListeners(): void {
    if (typeof window === 'undefined' || this.preUnlockBound) return
    this.preUnlockBound = true
    window.addEventListener('pointerdown', this.handlePreUnlock, { capture: true, passive: true })
    window.addEventListener('touchstart', this.handlePreUnlock, { capture: true, passive: true })
    window.addEventListener('keydown', this.handlePreUnlock, { capture: true, passive: true })
    window.addEventListener('click', this.handlePreUnlock, { capture: true, passive: true })
  }

  private detachPreUnlockListeners(): void {
    if (typeof window === 'undefined' || !this.preUnlockBound) return
    this.preUnlockBound = false
    window.removeEventListener('pointerdown', this.handlePreUnlock, true)
    window.removeEventListener('touchstart', this.handlePreUnlock, true)
    window.removeEventListener('keydown', this.handlePreUnlock, true)
    window.removeEventListener('click', this.handlePreUnlock, true)
  }

  // Membuat / mengaktifkan AudioContext dan kanal GainNode musik latar saat belum tersedia
  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      this.ctx = new AudioCtx({ latencyHint: 'interactive' })
      this.ctx.addEventListener?.('statechange', () => {
        if (!this.ctx || this.ctx.state !== 'running') return
        if (!this.isContextWarmed) {
          this.warmContextBuffer(this.ctx)
        }
        if (!this.bgmGain) {
          this.initBgmChannel(this.ctx)
        }
        this.detachPreUnlockListeners()
      })
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Browser menahan resume sampai ada interaksi pengguna berikutnya
      })
    }
    if (!this.isContextWarmed && this.ctx.state === 'running') {
      this.warmContextBuffer(this.ctx)
    }
    if (!this.bgmGain && this.ctx.state === 'running') {
      this.initBgmChannel(this.ctx)
    }
    return this.ctx
  }

  private initBgmChannel(ctx: AudioContext): void {
    try {
      const g = ctx.createGain()
      g.gain.setValueAtTime(this.muted ? 0 : BGM_FIXED_GAIN, ctx.currentTime)
      g.connect(ctx.destination)
      this.bgmGain = g
    } catch {
      // Abaikan jika gagal membuat kanal BGM
    }
  }

  private duckBgm(_ducked: boolean): void {
    // Jaga volume musik latar tetap konstan (tidak naik-turun selama bermain)
    if (!this.ctx || !this.bgmGain || this.muted) return
    try {
      this.bgmGain.gain.setValueAtTime(BGM_FIXED_GAIN, this.ctx.currentTime)
    } catch {
      // Abaikan
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.03)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.35))
    }
    return buffer
  }

  // Membentuk instrumen marimba (nada utama + harmonik + ketukan awal) untuk musik latar dan SFX
  private playMarimba(
    ctx: AudioContext,
    destination: AudioNode,
    freq: number,
    delay: number,
    gainPeak: number,
    duration = 0.24
  ): void {
    const now = ctx.currentTime + delay
    // Nada utama kayu marimba + harmonik oktaf singkat agar terasa hangat & ceria
    this.scheduleOscillatorTo(ctx, destination, freq, duration, 'sine', delay, gainPeak)
    this.scheduleOscillatorTo(
      ctx,
      destination,
      freq * 2,
      Math.min(0.09, duration * 0.45),
      'triangle',
      delay,
      gainPeak * 0.28
    )
    const click = ctx.createOscillator()
    const clickGain = ctx.createGain()
    click.type = 'sine'
    click.frequency.setValueAtTime(freq * 4, now)
    clickGain.gain.setValueAtTime(0.001, now)
    clickGain.gain.linearRampToValueAtTime(gainPeak * 0.14, now + 0.004)
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025)
    click.connect(clickGain)
    clickGain.connect(destination)
    click.start(now)
    click.stop(now + 0.03)
  }

  // Membentuk efek suara lonceng berkilau (dipakai saat hint, pilih benda, dan selebrasi)
  private playBell(
    ctx: AudioContext,
    destination: AudioNode,
    freq: number,
    delay: number,
    gainPeak: number,
    duration = 0.36
  ): void {
    // Suara lonceng/glockenspiel berkilau ramah anak
    this.scheduleOscillatorTo(ctx, destination, freq, duration, 'sine', delay, gainPeak)
    this.scheduleOscillatorTo(ctx, destination, freq * 2, duration * 0.72, 'sine', delay, gainPeak * 0.32)
    this.scheduleOscillatorTo(ctx, destination, freq * 3, duration * 0.4, 'sine', delay, gainPeak * 0.12)
  }

  // Membentuk suara perkusi shaker dari white noise berfilter bandpass untuk ritme lagu latar
  private playShaker(ctx: AudioContext, destination: AudioNode, delay: number, gainPeak: number): void {
    try {
      const now = ctx.currentTime + delay
      const src = ctx.createBufferSource()
      src.buffer = this.getNoiseBuffer(ctx)
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(5800, now)
      filter.Q.setValueAtTime(1.8, now)
      const g = ctx.createGain()
      g.gain.setValueAtTime(gainPeak, now)
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.028)
      src.connect(filter)
      filter.connect(g)
      g.connect(destination)
      src.start(now)
    } catch {
      // Abaikan jika gagal membuat shaker
    }
  }

  // Memulai loop musik latar marimba 32 langkah menggunakan scheduler look-ahead tiap 60ms agar tempo stabil
  private startBgmLoop(): void {
    if (typeof window === 'undefined' || this.bgmTimer || this.muted) return
    this.nextBgmTime = 0

    // Lagu marimba anak-anak yang riang (~122 BPM, 32 langkah presisi via look-ahead Web Audio)
    const melody = [
      523.25, 659.25, 783.99, 0, 880.0, 783.99, 659.25, 0,
      698.46, 880.0, 783.99, 659.25, 587.33, 659.25, 523.25, 0,
      783.99, 659.25, 1046.5, 0, 880.0, 698.46, 587.33, 0,
      783.99, 880.0, 987.77, 783.99, 1046.5, 0, 783.99, 0,
    ]
    const bass = [
      261.63, 0, 196.0, 0, 220.0, 0, 196.0, 0,
      174.61, 0, 261.63, 0, 196.0, 0, 261.63, 0,
      261.63, 0, 196.0, 0, 174.61, 0, 196.0, 0,
      196.0, 0, 246.94, 0, 261.63, 0, 196.0, 0,
    ]

    const stepDurationSec = 0.245
    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.unlocked || (typeof document !== 'undefined' && document.hidden)) {
        this.nextBgmTime = 0
        return
      }
      const ctx = this.ctx
      if (!ctx || ctx.state !== 'running' || !this.bgmGain) return

      const now = ctx.currentTime
      if (this.nextBgmTime < now - 0.05) {
        this.nextBgmTime = now + 0.04
      }

      while (this.nextBgmTime < now + 0.16) {
        const delay = Math.max(0, this.nextBgmTime - now)
        const step = this.bgmStep % melody.length
        this.bgmStep += 1

        const note = melody[step]
        if (note > 0) {
          this.playMarimba(ctx, this.bgmGain, note, delay, 0.26, 0.22)
        }
        const bassNote = bass[step]
        if (bassNote > 0) {
          this.playMarimba(ctx, this.bgmGain, bassNote, delay, 0.19, 0.26)
        }
        if (step % 2 === 1) {
          this.playShaker(ctx, this.bgmGain, delay, 0.065)
        }

        this.nextBgmTime += stepDurationSec
      }
    }, 60)
  }

  private stopBgmLoop(): void {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer)
      this.bgmTimer = null
    }
    this.nextBgmTime = 0
  }

  // Menghentikan seluruh musik latar & suara bicara sekaligus (dipanggil saat keluar dari SortItGame)
  public stopAll(): void {
    this.detachPreUnlockListeners()
    this.stopBgmLoop()
    this.stopSpeech()
  }

  private warmSpeechEngine(): void {
    if (this.isSpeechWarmed || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return
    }
    this.isSpeechWarmed = true
    try {
      const synth = window.speechSynthesis
      if (synth.speaking || synth.pending) return
      const silent = new SpeechSynthesisUtterance(' ')
      silent.lang = 'id-ID'
      silent.volume = 0
      silent.rate = 2
      const voice = this.pickIndonesianVoice()
      if (voice) silent.voice = voice
      synth.speak(silent)
    } catch {
      // Abaikan jika browser memblokir TTS awal
    }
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

  // Membuka kunci audio browser, mem-preload kalimat suara inti, dan langsung menyalakan musik latar
  public unlock(): void {
    this.unlocked = true
    const ctx = this.ensureContext()
    if (ctx && ctx.state === 'suspended') {
      this.attachPreUnlockListeners()
      void ctx
        .resume()
        .then(() => {
          if (!this.isContextWarmed) {
            this.warmContextBuffer(ctx)
          }
          if (!this.bgmGain) {
            this.initBgmChannel(ctx)
          }
          if (ctx.state === 'running') {
            this.detachPreUnlockListeners()
          }
        })
        .catch(() => {
          // Menunggu interaksi pengguna berikutnya
        })
    } else if (ctx && ctx.state === 'running') {
      this.detachPreUnlockListeners()
    }
    if (this.cachedVoices.length === 0) {
      this.refreshVoices()
    }
    if (ctx?.state === 'running') {
      this.warmSpeechEngine()
    }
    if (!this.coreVoicePreloaded) {
      this.coreVoicePreloaded = true
      this.preloadVoiceTexts([
        'Hai teman-teman! Yuk main dan rapikan benda bareng Bimo!',
        'Sentuh bendanya, lalu masukkan ke keranjang yang pas ya!',
        'Sentuh gambarnya, lalu tempelkan ke bayangan yang pas ya!',
        'Yuk sentuh warna yang diminta Bimo!',
        'Yuk masukkan benda ke keranjang warnanya!',
        'Yuk tempelkan gambar ke bayangan bentuk yang cocok!',
        'Yuk geser gambar ke bayangan yang cocok!',
        'Yuk masukkan benda ke laut, darat, atau udara!',
        'Ups, coba lagi ya!',
        'Yey, pintar!',
        'Hebat!',
        'Pintar!',
        'Keren!',
        'Tebak Warna',
        'Tebak Bentuk',
        'Tebak Bayangan',
        'Tebak Tempat',
        '4 warna!',
        '6 warna!',
      ])
    }
    if (!this.muted) {
      this.startBgmLoop()
    }
  }

  private async loadVoiceBuffer(url: string): Promise<AudioBuffer | null> {
    const cached = this.voiceBufferCache.get(url)
    if (cached) return cached

    const pending = this.inflightVoiceLoads.get(url)
    if (pending) return pending

    const task = (async (): Promise<AudioBuffer | null> => {
      try {
        const ctx = this.ensureContext()
        if (!ctx) return null
        const res = await fetch(url)
        if (!res.ok) return null
        const buf = await res.arrayBuffer()
        const decoded = await ctx.decodeAudioData(buf)
        this.voiceBufferCache.set(url, decoded)
        return decoded
      } catch {
        return null
      } finally {
        this.inflightVoiceLoads.delete(url)
      }
    })()

    this.inflightVoiceLoads.set(url, task)
    return task
  }

  // Mengunduh & men-decode file MP3 suara ke cache memori (voiceBufferCache) agar langsung berbunyi tanpa jeda saat dipanggil
  public preloadVoiceTexts(texts: readonly string[]): void {
    if (typeof window === 'undefined') return
    const ctx = this.ensureContext()
    if (!ctx) return
    for (const raw of texts) {
      const urls = getVoiceClipUrls(raw)
      if (!urls) continue
      for (const url of urls) {
        if (!this.voiceBufferCache.has(url)) {
          void this.loadVoiceBuffer(url)
        }
      }
    }
  }

  private stopVoiceSource(): void {
    if (this.activeVoiceSources.length === 0) return
    for (const src of this.activeVoiceSources) {
      try {
        src.onended = null
        src.stop()
        src.disconnect()
      } catch {
        // Abaikan jika source sudah berhenti
      }
    }
    this.activeVoiceSources = []
  }

  private getTrimmedSpeechRange(buffer: AudioBuffer): { offsetSec: number; durationSec: number } {
    const sampleRate = buffer.sampleRate
    const length = buffer.length
    const channelCount = buffer.numberOfChannels
    if (length === 0 || channelCount === 0) {
      return { offsetSec: 0, durationSec: buffer.duration }
    }

    const threshold = 0.014
    let startSample = 0
    let endSample = length - 1

    outerStart: for (let i = 0; i < length; i += 16) {
      for (let c = 0; c < channelCount; c += 1) {
        if (Math.abs(buffer.getChannelData(c)[i]) > threshold) {
          startSample = Math.max(0, i - Math.floor(sampleRate * 0.02))
          break outerStart
        }
      }
    }

    outerEnd: for (let i = length - 1; i >= startSample; i -= 16) {
      for (let c = 0; c < channelCount; c += 1) {
        if (Math.abs(buffer.getChannelData(c)[i]) > threshold) {
          endSample = Math.min(length - 1, i + Math.floor(sampleRate * 0.03))
          break outerEnd
        }
      }
    }

    const offsetSec = startSample / sampleRate
    const durationSec = Math.max(0.08, (endSample - startSample) / sampleRate)
    return { offsetSec, durationSec }
  }

  // Mengubah status bisu/nyala seluruh suara (dipanggil oleh tombol Matikan/Nyalakan Suara di BottomQuickMenu.tsx)
  public toggleMute(): boolean {
    this.unlock()
    this.muted = !this.muted
    if (this.muted) {
      this.stopSpeech()
      this.stopBgmLoop()
      if (this.ctx && this.bgmGain) {
        this.bgmGain.gain.setValueAtTime(0, this.ctx.currentTime)
      }
    } else {
      if (this.ctx && this.bgmGain) {
        this.bgmGain.gain.setValueAtTime(BGM_FIXED_GAIN, this.ctx.currentTime)
      }
      this.startBgmLoop()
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
    this.stopVoiceSource()
    if (this.activeUtterance) {
      this.activeUtterance.onend = null
      this.activeUtterance.onerror = null
      this.activeUtterance = null
    }
    this.duckBgm(false)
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
    const idVoices = this.cachedVoices.filter((v) => v.lang.toLowerCase().startsWith('id'))
    if (idVoices.length === 0) return undefined

    // Prioritaskan suara lokal agar merespons instan (<50ms) tanpa jeda jaringan
    const localVoice =
      idVoices.find((v) => v.localService && /gadis|damayanti|ardi/i.test(v.name)) ??
      idVoices.find((v) => v.localService && v.lang.toLowerCase() === 'id-id') ??
      idVoices.find((v) => v.localService)
    if (localVoice) return localVoice

    return (
      idVoices.find((v) => /gadis|google/i.test(v.name)) ??
      idVoices.find((v) => v.lang.toLowerCase() === 'id-id') ??
      idVoices[0]
    )
  }

  // Membunyikan suara narasi Bimo: utamakan klip MP3 ter-cache dari voiceManifest, atau fallback ke SpeechSynthesis id-ID
  public speak(text: string): void {
    this.resolvePendingSpeech()

    if (this.muted || !this.unlocked || !text.trim()) {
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

    // Prioritaskan klip suara MP3 ter-decode di Web Audio agar langsung bunyi (0 ms delay!)
    const clipUrls = getVoiceClipUrls(text)
    if (clipUrls && clipUrls.length > 0) {
      const ctx = this.ensureContext()
      if (ctx) {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
            window.speechSynthesis.cancel()
          }
        }

        const playDecodedList = (buffers: AudioBuffer[]): void => {
          if (currentSeq !== this.speechSequence || this.muted || buffers.length === 0) {
            finishIfCurrent()
            return
          }
          const runStart = (): void => {
            if (currentSeq !== this.speechSequence || this.muted) {
              finishIfCurrent()
              return
            }
            this.duckBgm(true)
            const playbackRate = 1.14
            const gapSec = 0.075
            let cursorTime = ctx.currentTime
            let totalDurationSec = 0
            const sources: AudioBufferSourceNode[] = []

            buffers.forEach((buffer, idx) => {
              const trim =
                buffers.length > 1
                  ? this.getTrimmedSpeechRange(buffer)
                  : { offsetSec: 0, durationSec: buffer.duration }
              const source = ctx.createBufferSource()
              const voiceGain = ctx.createGain()
              source.buffer = buffer
              source.playbackRate.value = playbackRate
              voiceGain.gain.setValueAtTime(1.24, cursorTime)
              source.connect(voiceGain)
              voiceGain.connect(ctx.destination)

              const scaledDuration = trim.durationSec / playbackRate
              source.start(cursorTime, trim.offsetSec, trim.durationSec)
              sources.push(source)

              if (idx === buffers.length - 1) {
                source.onended = () => {
                  if (this.activeVoiceSources[this.activeVoiceSources.length - 1] === source) {
                    this.activeVoiceSources = []
                  }
                  finishIfCurrent()
                }
              }

              const advance = scaledDuration + (idx < buffers.length - 1 ? gapSec : 0)
              cursorTime += advance
              totalDurationSec += advance
            })

            this.activeVoiceSources = sources
            this.speechWatchdog = setTimeout(
              finishIfCurrent,
              Math.ceil(totalDurationSec * 1000) + 600
            )
          }

          if (ctx.state === 'suspended') {
            void ctx.resume().then(runStart)
          } else {
            runStart()
          }
        }

        const cachedBuffers = clipUrls.map((url) => this.voiceBufferCache.get(url))
        if (cachedBuffers.every((b): b is AudioBuffer => Boolean(b))) {
          playDecodedList(cachedBuffers)
        } else {
          this.speechWatchdog = setTimeout(finishIfCurrent, 7500)
          void Promise.all(clipUrls.map((url) => this.loadVoiceBuffer(url))).then((loaded) => {
            if (currentSeq !== this.speechSequence || this.muted) {
              finishIfCurrent()
              return
            }
            if (loaded.some((b) => !b)) {
              finishIfCurrent()
              return
            }
            playDecodedList(loaded as AudioBuffer[])
          })
        }
        return
      }
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.activeSpeechDone = Promise.resolve()
      return
    }

    try {
      const synth = window.speechSynthesis
      const wasBusy = synth.speaking || synth.pending
      if (wasBusy) {
        synth.cancel()
      }

      this.duckBgm(true)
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
        utterance.rate = 1.18
        utterance.pitch = 1.28
        utterance.volume = 1

        const voice = this.pickIndonesianVoice()
        if (voice) {
          utterance.voice = voice
        }

        // Simpan referensi utterance di properti kelas agar tidak di-GC browser saat masih berbicara
        this.activeUtterance = utterance
        utterance.onend = finishIfCurrent
        utterance.onerror = finishIfCurrent

        synth.speak(utterance)
      }

      if (wasBusy) {
        this.speechTimer = setTimeout(() => {
          this.speechTimer = null
          dispatch()
        }, 0)
      } else {
        dispatch()
      }
    } catch {
      finishIfCurrent()
    }
  }

  private scheduleOscillatorTo(
    ctx: AudioContext,
    destination: AudioNode,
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
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration)
    }

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

    osc.connect(gain)
    gain.connect(destination)

    osc.start(now)
    osc.stop(now + duration + 0.02)
  }

  private withReadyAudio(fn: (ctx: AudioContext) => void): void {
    if (this.muted || !this.unlocked) return
    const ctx = this.ensureContext()
    if (!ctx) return
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (!this.muted) fn(ctx)
      })
      return
    }
    fn(ctx)
  }

  // Kumpulan metode efek suara (SFX) instan untuk umpan balik sentuh tombol, benar, salah, dan menang
  public playPop(): void {
    this.unlock()
    // Suara gelembung air pecah yang manis + kilau ringan
    this.withReadyAudio((ctx) => {
      this.scheduleOscillatorTo(ctx, ctx.destination, 360, 0.085, 'sine', 0, 0.16, 980)
      this.playBell(ctx, ctx.destination, 1318.51, 0.025, 0.055, 0.12)
    })
  }

  public playSelect(): void {
    this.unlock()
    // Ketukan marimba mainan 2 nada ceria + lonceng halus
    this.withReadyAudio((ctx) => {
      this.playMarimba(ctx, ctx.destination, 783.99, 0, 0.17, 0.14)
      this.playBell(ctx, ctx.destination, 1046.5, 0.045, 0.15, 0.22)
    })
  }

  public playBasketTap(): void {
    this.unlock()
    this.withReadyAudio((ctx) => {
      this.playMarimba(ctx, ctx.destination, 440, 0, 0.15, 0.14)
      this.scheduleOscillatorTo(ctx, ctx.destination, 330, 0.075, 'sine', 0, 0.1, 520)
    })
  }

  public playHint(): void {
    this.unlock()
    // Lonceng ajaib "ting-ting-ting!" saat kata kunci muncul
    this.withReadyAudio((ctx) => {
      this.playBell(ctx, ctx.destination, 987.77, 0, 0.12, 0.22)
      this.playBell(ctx, ctx.destination, 1318.51, 0.06, 0.14, 0.28)
      this.playBell(ctx, ctx.destination, 1567.98, 0.12, 0.12, 0.34)
    })
  }

  public playPaintSplash(): void {
    this.unlock()
    this.withReadyAudio((ctx) => {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51]
      notes.forEach((f, idx) => {
        this.playBell(ctx, ctx.destination, f, idx * 0.032, 0.11, 0.22)
      })
    })
  }

  public playWhoosh(): void {
    this.withReadyAudio((ctx) => {
      this.scheduleOscillatorTo(ctx, ctx.destination, 320, 0.12, 'sine', 0, 0.08, 760)
    })
  }

  public playCorrect(_streak = 1): void {
    this.unlock()
    // Nada dan volume efek kemenangan selalu konsisten (tidak makin tinggi/nyaring saat beruntun)
    this.withReadyAudio((ctx) => {
      this.playMarimba(ctx, ctx.destination, 523.25, 0, 0.16, 0.16)
      this.playMarimba(ctx, ctx.destination, 659.25, 0.05, 0.16, 0.16)
      this.playMarimba(ctx, ctx.destination, 783.99, 0.1, 0.17, 0.18)
      this.playBell(ctx, ctx.destination, 1046.5, 0.14, 0.19, 0.42)
      this.playBell(ctx, ctx.destination, 1318.51, 0.16, 0.12, 0.4)
      this.playBell(ctx, ctx.destination, 1567.98, 0.18, 0.1, 0.38)
      this.playShaker(ctx, ctx.destination, 0.14, 0.05)
    })
  }

  public playRetry(): void {
    this.unlock()
    // Suara kartun "boing!" memantul lucu agar anak tetap semangat
    this.withReadyAudio((ctx) => {
      this.scheduleOscillatorTo(ctx, ctx.destination, 420, 0.11, 'sine', 0, 0.14, 240)
      this.scheduleOscillatorTo(ctx, ctx.destination, 270, 0.13, 'triangle', 0.085, 0.11, 390)
    })
  }

  public playCelebrate(): void {
    this.unlock()
    this.withReadyAudio((ctx) => {
      const fanfare = [
        { f: 523.25, t: 0, d: 0.16 },
        { f: 659.25, t: 0.075, d: 0.16 },
        { f: 783.99, t: 0.15, d: 0.16 },
        { f: 1046.5, t: 0.225, d: 0.26 },
        { f: 880.0, t: 0.36, d: 0.16 },
        { f: 1046.5, t: 0.45, d: 0.46 },
      ]
      for (const n of fanfare) {
        this.playMarimba(ctx, ctx.destination, n.f, n.t, 0.16, n.d)
      }
      // Akord akhir berkilau ala game TK
      this.playBell(ctx, ctx.destination, 1046.5, 0.45, 0.16, 0.55)
      this.playBell(ctx, ctx.destination, 1318.51, 0.48, 0.12, 0.55)
      this.playBell(ctx, ctx.destination, 1567.98, 0.51, 0.1, 0.55)
      this.playShaker(ctx, ctx.destination, 0.225, 0.05)
      this.playShaker(ctx, ctx.destination, 0.45, 0.06)
    })
  }
}

/** Singleton layanan audio yang dipakai bersama di seluruh komponen Sort It!. */
export const gameAudio = new GameAudioService()

/** Hook React untuk berlangganan status mute agar ikon suara di BottomQuickMenu ikut berubah otomatis. */
export function useAudioMuted(): boolean {
  return useSyncExternalStore(gameAudio.subscribe, gameAudio.getMutedSnapshot)
}
