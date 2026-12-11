const BUBBLE_BURST_OFFSETS_MS = [
  0, 55, 115, 175, 240, 310, 385, 470, 560, 660, 770, 890, 1020, 1160,
] as const;

function getAudioContextConstructor(): typeof AudioContext | undefined {
  if (typeof window === 'undefined') return undefined;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  );
}

/**
 * Memutar efek suara gelembung air bertebaran keluar saat teks TIRTANUSA mencuat dari pasir.
 * Mengembalikan fungsi cleanup untuk membatalkan timer atau menutup AudioContext saat unmount.
 */
export function scheduleSplashBubbleSfx(
  delayMs: number,
  getVolume: () => { volume: number; muted: boolean },
): () => void {
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return () => {};

  let ctx: AudioContext | null = null;
  let burstTimer: number | null = null;
  let played = false;
  let disposed = false;

  const ensureContext = (): AudioContext | null => {
    if (disposed) return null;
    if (!ctx) {
      try {
        ctx = new Ctor();
      } catch {
        return null;
      }
    }
    return ctx;
  };

  const triggerBurst = () => {
    if (disposed || played) return;
    const { volume, muted } = getVolume();
    if (muted || volume <= 0.01) return;

    const audioCtx = ensureContext();
    if (!audioCtx) return;

    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    if (audioCtx.state !== 'running') return;

    played = true;
    const baseTime = audioCtx.currentTime;
    const masterLevel = Math.min(0.32, Math.max(0.05, volume * 0.28));

    BUBBLE_BURST_OFFSETS_MS.forEach((offsetMs, idx) => {
      const startAt = baseTime + offsetMs / 1000;
      const durSec = 0.065 + (idx % 4) * 0.018;
      const startFreq = 260 + ((idx * 73) % 340);
      const endFreq = startFreq * (1.85 + (idx % 3) * 0.35);

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, startAt);
      osc.frequency.exponentialRampToValueAtTime(endFreq, startAt + durSec);

      const peak = masterLevel * (0.65 + (idx % 3) * 0.16);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(peak, startAt + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + durSec + 0.03);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(startAt);
      osc.stop(startAt + durSec + 0.04);
    });
  };

  const unlockAndMaybePlay = () => {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') {
      audioCtx
        .resume()
        .then(() => {
          triggerBurst();
        })
        .catch(() => {});
    } else {
      triggerBurst();
    }
  };

  burstTimer = window.setTimeout(() => {
    triggerBurst();
  }, delayMs);

  window.addEventListener('pointerdown', unlockAndMaybePlay, { once: true });
  window.addEventListener('keydown', unlockAndMaybePlay, { once: true });

  return () => {
    disposed = true;
    if (burstTimer !== null) {
      window.clearTimeout(burstTimer);
    }
    window.removeEventListener('pointerdown', unlockAndMaybePlay);
    window.removeEventListener('keydown', unlockAndMaybePlay);
    if (ctx && ctx.state !== 'closed') {
      ctx.close().catch(() => {});
    }
    ctx = null;
  };
}
