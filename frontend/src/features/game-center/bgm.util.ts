/**
 * Singleton background music controller for TIRTANUSA pages (Landing & Game Center).
 * Guarantees at most one active HTMLAudioElement plays at any time, preventing
 * overlapping audio from React StrictMode double-mounts or route transitions.
 */

let activeAudio: HTMLAudioElement | null = null;
let activeCleanup: (() => void) | null = null;

function disposeActiveAudio() {
  if (activeCleanup) {
    const fn = activeCleanup;
    activeCleanup = null;
    fn();
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio.removeAttribute('src');
    activeAudio.load();
    activeAudio = null;
  }
}

export interface ThemeBgmHandle {
  syncSettings: (volume: number, muted: boolean) => void;
  forcePlay: () => void;
  release: () => void;
}

export function acquireThemeBgm(
  src: string,
  initial: { volume: number; muted: boolean },
): ThemeBgmHandle {
  disposeActiveAudio();

  if (!src || typeof window === 'undefined') {
    return {
      syncSettings: () => {},
      forcePlay: () => {},
      release: () => {},
    };
  }

  let disposed = false;
  let started = false;

  const audio = new Audio(src);
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = initial.volume;
  audio.muted = initial.muted || initial.volume <= 0;
  activeAudio = audio;

  const tryPlay = () => {
    if (disposed || started || activeAudio !== audio) return;
    audio
      .play()
      .then(() => {
        if (disposed || activeAudio !== audio) {
          audio.pause();
          return;
        }
        started = true;
      })
      .catch(() => {
        // Autoplay blocked until first pointer/keyboard gesture
      });
  };

  tryPlay();
  window.addEventListener('pointerdown', tryPlay, { once: true });
  window.addEventListener('keydown', tryPlay, { once: true });

  const release = () => {
    if (disposed) return;
    disposed = true;
    window.removeEventListener('pointerdown', tryPlay);
    window.removeEventListener('keydown', tryPlay);
    if (activeAudio === audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute('src');
      audio.load();
      activeAudio = null;
      activeCleanup = null;
    }
  };

  activeCleanup = release;

  return {
    syncSettings: (volume: number, muted: boolean) => {
      if (disposed || activeAudio !== audio) return;
      audio.volume = volume;
      audio.muted = muted || volume <= 0;
    },
    forcePlay: () => {
      if (disposed || activeAudio !== audio) return;
      audio.muted = false;
      void audio.play().catch(() => {});
    },
    release,
  };
}
