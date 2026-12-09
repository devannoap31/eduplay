'use strict';
// audio.js — BGM + SFX via Web Audio API (tanpa file audio eksternal)

const Audio = {
  ctx: null,
  muted: false,
  _bgmTimeout: null,
  _masterGain: null,
  _bgmGain: null,
  _sfxGain: null,
  _bgmNodes: [],
  musicVolume: 0.75,
  sfxVolume: 0.85,

  // Frekuensi nada (Hz)
  N: {
    C3:130,D3:146,E3:164,F3:174,G3:196,A3:220,B3:246,
    C4:261,D4:293,E4:329,F4:349,G4:392,A4:440,B4:493,
    C5:523,D5:587,E5:659,F5:698,G5:784,A5:880,
  },

  // Inisialisasi lazy (harus setelah user interaction)
  _init() {
    if (this.ctx) return true;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this._masterGain = this.ctx.createGain();
      this._masterGain.gain.value = 0.4;
      this._bgmGain = this.ctx.createGain();
      this._bgmGain.gain.value = this.musicVolume;
      this._bgmGain.connect(this._masterGain);
      this._sfxGain = this.ctx.createGain();
      this._sfxGain.gain.value = this.sfxVolume;
      this._sfxGain.connect(this._masterGain);
      this._masterGain.connect(this.ctx.destination);
      return true;
    } catch(e) { return false; }
  },

  _resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  // Mainkan satu nada
  _tone(freq, startTime, dur, type = 'square', vol = 0.1, bus = this._sfxGain) {
    if (this.muted || !this.ctx || !freq) return;
    const osc  = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(bus || this._masterGain);
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
    return osc;
  },

  // ===================== BGM =====================
  playBGM(theme) {
    this.stopBGM();
    if (this.muted || !this._init()) return;
    this._resume();
    const map = {
      title:   this._bgmTitle.bind(this),
      battle:  this._bgmBattle.bind(this),
      camp:    this._bgmCamp.bind(this),
      map:     this._bgmMap.bind(this),
    };
    if (map[theme]) map[theme]();
  },

  stopBGM() {
    if (this._bgmTimeout) { clearTimeout(this._bgmTimeout); this._bgmTimeout = null; }
    this._bgmNodes.forEach(node => {
      try { node.stop(); } catch (e) { if (e.name !== 'InvalidStateError') throw e; }
    });
    this._bgmNodes = [];
  },

  setVolume(channel, value) {
    const volume = Math.max(0, Math.min(1, Number(value) / 100));
    if (!Number.isFinite(volume) || !['music', 'sfx'].includes(channel)) return;
    const property = channel === 'music' ? 'musicVolume' : 'sfxVolume';
    const gain = channel === 'music' ? this._bgmGain : this._sfxGain;
    this[property] = volume;
    if (gain) gain.gain.value = volume;
  },

  _schedule(melody, type, vol, startOffset = 0) {
    // Returns total duration
    let t = (this.ctx ? this.ctx.currentTime : 0) + startOffset;
    for (const [f, d] of melody) {
      const node = this._tone(f, t, d * 0.88, type, vol, this._bgmGain);
      if (node) {
        this._bgmNodes.push(node);
        node.onended = () => {
          this._bgmNodes = this._bgmNodes.filter(activeNode => activeNode !== node);
        };
      }
      t += d;
    }
    return t - this.ctx.currentTime;
  },

  _bgmTitle() {
    if (!this.ctx) return;
    const { N } = this;
    const b = 0.32;
    const melody = [
      [N.C4,b],[N.E4,b],[N.G4,b],[N.C5,b*2],
      [N.B4,b],[N.A4,b],[N.G4,b*2],
      [N.F4,b],[N.A4,b],[N.C5,b],[N.A4,b*2],
      [N.G4,b],[N.E4,b],[N.D4,b],[N.C4,b*3],
      [N.G4,b],[N.B4,b],[N.D5,b*2],[N.C5,b*2],
      [N.A4,b],[N.C5,b],[N.B4,b],[N.G4,b*2],
      [N.E4,b],[N.G4,b],[N.A4,b],[N.B4,b*2],
      [N.C5,b*4],
    ];
    const bass = [
      [N.C3,b*2],[N.G3,b*2],[N.A3,b*2],[N.G3,b*2],
      [N.F3,b*2],[N.C3,b*2],[N.G3,b*2],[N.E3,b*2],
      [N.C3,b*2],[N.G3,b*2],[N.A3,b*2],[N.B3,b*2],
      [N.C3,b*8],
    ];
    this._schedule(melody, 'triangle', 0.13);
    const dur = this._schedule(bass, 'square', 0.07);
    this._bgmTimeout = setTimeout(() => this._bgmTitle(), dur * 1000 + 150);
  },

  _bgmBattle() {
    if (!this.ctx) return;
    const { N } = this;
    const b = 0.18;
    const melody = [
      [N.E4,b],[N.E4,b],[N.F4,b],[N.G4,b],
      [N.G4,b],[N.F4,b],[N.E4,b],[N.D4,b],
      [N.C4,b],[N.C4,b],[N.D4,b],[N.E4,b],
      [N.E4,b*1.5],[N.D4,b*0.5],[N.D4,b*2],
      [N.E4,b],[N.G4,b],[N.A4,b],[N.B4,b],
      [N.C5,b*2],[N.B4,b],[N.A4,b],
      [N.G4,b],[N.F4,b],[N.E4,b],[N.D4,b],
      [N.C4,b*4],
    ];
    const bass = [
      [N.C3,b*4],[N.G3,b*4],
      [N.A3,b*4],[N.E3,b*4],
      [N.F3,b*4],[N.C3,b*4],
      [N.G3,b*4],[N.C3,b*4],
    ];
    this._schedule(melody, 'square', 0.1);
    const dur = this._schedule(bass, 'sawtooth', 0.06);
    this._bgmTimeout = setTimeout(() => this._bgmBattle(), dur * 1000 + 80);
  },

  _bgmCamp() {
    if (!this.ctx) return;
    const { N } = this;
    const b = 0.42;
    const melody = [
      [N.C4,b*2],[N.E4,b],[N.G4,b],
      [N.A4,b*2],[N.G4,b*2],
      [N.F4,b],[N.E4,b],[N.D4,b],[N.C4,b],
      [N.G4,b*4],
      [N.E4,b*2],[N.G4,b],[N.C5,b],
      [N.B4,b*2],[N.A4,b*2],
      [N.G4,b],[N.A4,b],[N.G4,b],[N.E4,b],
      [N.C4,b*4],
    ];
    this._schedule(melody, 'sine', 0.12);
    const dur = melody.reduce((s,[,d])=>s+d, 0);
    this._bgmTimeout = setTimeout(() => this._bgmCamp(), dur * 1000 + 150);
  },

  _bgmMap() {
    if (!this.ctx) return;
    const { N } = this;
    const b = 0.28;
    const melody = [
      [N.G4,b],[N.A4,b],[N.B4,b],[N.C5,b*2],
      [N.B4,b],[N.A4,b],[N.G4,b*2],
      [N.E4,b],[N.G4,b],[N.A4,b*2],
      [N.G4,b*4],
    ];
    this._schedule(melody, 'triangle', 0.11);
    const dur = melody.reduce((s,[,d])=>s+d, 0);
    this._bgmTimeout = setTimeout(() => this._bgmMap(), dur * 1000 + 100);
  },

  // ===================== SFX =====================
  sfx: {
    _p() { return Audio; },
    _t(f,t,d,type,v) { Audio._tone(f,t,d,type,v); },
    _now() { return Audio.ctx ? Audio.ctx.currentTime : 0; },
    _ok() { return !Audio.muted && Audio._init() && (Audio._resume(), true); },

    buttonClick() {
      if (!this._ok()) return;
      this._t(600, this._now(), 0.06, 'sine', 0.08);
    },

    correct() {
      if (!this._ok()) return;
      const t = this._now();
      [523,659,784].forEach((f,i) => this._t(f, t+i*0.1, 0.12, 'sine', 0.15));
    },

    wrong() {
      if (!this._ok()) return;
      const t = this._now();
      this._t(220, t,    0.12, 'sawtooth', 0.14);
      this._t(165, t+0.13, 0.18, 'sawtooth', 0.11);
    },

    timeout() {
      if (!this._ok()) return;
      const t = this._now();
      this._t(220, t,    0.15, 'sawtooth', 0.14);
      this._t(165, t+0.15, 0.2, 'sawtooth', 0.11);
    },

    attack() {
      if (!this._ok()) return;
      const t = this._now();
      this._t(300, t,     0.08, 'sawtooth', 0.12);
      this._t(450, t+0.06,0.1,  'sawtooth', 0.10);
    },

    enemyAttack() {
      if (!this._ok()) return;
      const t = this._now();
      this._t(180, t,    0.1, 'sawtooth', 0.13);
      this._t(130, t+0.08,0.15,'sawtooth', 0.10);
    },

    hit() {
      if (!this._ok()) return;
      const osc  = Audio.ctx.createOscillator();
      const gain = Audio.ctx.createGain();
      osc.connect(gain); gain.connect(Audio._sfxGain || Audio._masterGain);
      osc.type = 'sawtooth';
      const t = Audio.ctx.currentTime;
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(60, t+0.18);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t+0.18);
      osc.start(t); osc.stop(t+0.2);
    },

    critHit() {
      if (!this._ok()) return;
      const t = this._now();
      [523,659,784,1046].forEach((f,i) => this._t(f, t+i*0.06, 0.1, 'square', 0.12));
    },

    levelUp() {
      if (!this._ok()) return;
      const t = this._now();
      [261,329,392,523,659].forEach((f,i) => this._t(f, t+i*0.1, 0.18, 'triangle', 0.14));
    },

    victory() {
      if (!this._ok()) return;
      const t = this._now();
      const mel = [[392,0.15],[523,0.15],[659,0.15],[784,0.3],[659,0.1],[784,0.5]];
      let ct = t;
      for (const [f,d] of mel) { this._t(f, ct, d*0.9, 'triangle', 0.15); ct+=d; }
    },

    gameOver() {
      if (!this._ok()) return;
      const t = this._now();
      [392,349,293,261].forEach((f,i) => this._t(f, t+i*0.28, 0.3, 'sawtooth', 0.12));
    },

    heal() {
      if (!this._ok()) return;
      const t = this._now();
      [523,659,784].forEach((f,i) => this._t(f, t+i*0.08, 0.1, 'sine', 0.1));
    },
  },

  // Toggle mute (dipanggil dari tombol di HTML)
  toggle() {
    this._init();
    this.muted = !this.muted;
    if (this.muted) {
      this.stopBGM();
    } else {
      // Resume BGM sesuai screen aktif
      const screen = document.querySelector('.screen.active');
      if (screen) {
        const id = screen.id.replace('screen-','');
        if (id === 'pvp-setup') this.playBGM('title');
        else if (id === 'pvp-battle') this.playBGM('battle');
        else if (['title','map','camp','battle'].includes(id)) this.playBGM(id === 'map' ? 'map' : id);
      }
    }
    const btn = document.getElementById('mute-btn');
    if (btn) btn.textContent = this.muted ? '🔇' : '🔊';
    return this.muted;
  },
};
