export type SoundEffectKey =
  | 'tap'
  | 'star'
  | 'complete'
  | 'next'
  | 'comingSoon';

export interface AudioTrackRegistry {
  bgmUrl: string | null;
  sfx: Record<SoundEffectKey, string | null>;
}

/**
 * Simple audio manager prepared for future local audio files in `src/assets/audio/`.
 * Currently ships silent (null URLs) until audio files are provided.
 */
class GuidedWritingAudioManager {
  private musicEnabled = true;
  private sfxEnabled = true;
  private volume = 0.7;
  private bgmAudio: HTMLAudioElement | null = null;
  private registry: AudioTrackRegistry = {
    // TODO: Isi URL musik latar via getAudioAssetUrl('background-music', '...')
    bgmUrl: null,
    sfx: {
      // TODO: Isi URL efek suara via getAudioAssetUrl('sound-effects', '...')
      tap: null,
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

  public playSfx(key: SoundEffectKey): void {
    if (!this.sfxEnabled) return;
    const url = this.registry.sfx[key];
    if (!url) return;
    const audio = new Audio(url);
    audio.volume = this.volume;
    audio.play().catch(() => {});
  }

  public dispose(): void {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio.src = '';
      this.bgmAudio = null;
    }
  }
}

export const audioManager = new GuidedWritingAudioManager();
