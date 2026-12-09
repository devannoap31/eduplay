import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const DEFAULT_VOLUME = 0.7;

interface GameAudioSettingsState {
  /** Master volume for in-game sound effects, from 0 to 1. */
  volume: number;
  /** Whether all in-game sound effects are muted. */
  muted: boolean;
  setVolume: (volume: number) => void;
  toggleMuted: () => void;
  setMuted: (muted: boolean) => void;
}

/**
 * Shared audio settings for game pages.
 *
 * The game layout header and each game (starting with Number Rush) read from this
 * single source of truth so the volume button and the in-game volume slider stay
 * in sync instead of fighting over separate local state.
 */
export const useGameAudioSettings = create<GameAudioSettingsState>()(
  persist(
    (set, get) => ({
      volume: DEFAULT_VOLUME,
      muted: false,
      setVolume: (nextVolume) => {
        const clamped = Math.max(0, Math.min(1, nextVolume));
        set({ volume: clamped, muted: clamped <= 0 });
      },
      setMuted: (muted) => {
        if (!muted && get().volume <= 0) {
          set({ volume: DEFAULT_VOLUME, muted: false });
          return;
        }
        set({ muted });
      },
      toggleMuted: () => {
        const { muted, volume } = get();
        if (muted) {
          set({ muted: false, volume: volume > 0 ? volume : DEFAULT_VOLUME });
          return;
        }
        set({ muted: true });
      },
    }),
    { name: 'tirtanusa-game-audio-settings' },
  ),
);

/** True when sound effects should be audible (not muted and volume above zero). */
export function useGameSoundEnabled(): boolean {
  return useGameAudioSettings((state) => !state.muted && state.volume > 0);
}
