import type { MathMode, WaveConfig } from './types';

export const GAME_DURATION_SECONDS = 60;
export const POINTS_PER_CORRECT = 10;
export const SURFACE_ESCAPE_Y_PCT = 20;
export const BUBBLE_SPAWN_Y_PCT = 88;
export const NUMPAD_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

export const WAVE_CONFIGS: Record<1 | 2 | 3, WaveConfig> = {
  1: {
    wave: 1,
    label: 'Wave 1',
    speedBadge: 'Pelan',
    targetPops: 10,
    riseSpeedPctPerSec: 6.2,
    spawnIntervalMs: 1200,
    maxActiveBubbles: 6,
    swayAmplitudePx: 12,
  },
  2: {
    wave: 2,
    label: 'Wave 2',
    speedBadge: 'Sedang',
    targetPops: 10,
    riseSpeedPctPerSec: 8.8,
    spawnIntervalMs: 950,
    maxActiveBubbles: 7,
    swayAmplitudePx: 16,
  },
  3: {
    wave: 3,
    label: 'Wave 3',
    speedBadge: 'Cepat',
    targetPops: 10,
    riseSpeedPctPerSec: 11.8,
    spawnIntervalMs: 780,
    maxActiveBubbles: 8,
    swayAmplitudePx: 20,
  },
};

export interface MathModeOption {
  id: MathMode;
  title: string;
  subtitle: string;
  example: string;
  accentGradient: string;
}

export const MATH_MODE_OPTIONS: MathModeOption[] = [
  {
    id: 'number-shooting',
    title: 'Number Shooting',
    subtitle: 'Tembak angka 1–10 sesuai perintah',
    example: 'TEMBAK ANGKA 7!',
    accentGradient: 'from-sky-400 to-blue-600',
  },
  {
    id: 'addition',
    title: 'Penjumlahan',
    subtitle: 'Penjumlahan sederhana hasil 1–10',
    example: '3 + 4 = ?',
    accentGradient: 'from-emerald-400 to-teal-600',
  },
  {
    id: 'subtraction',
    title: 'Pengurangan',
    subtitle: 'Pengurangan sederhana tanpa angka negatif',
    example: '9 - 4 = ?',
    accentGradient: 'from-amber-400 to-orange-500',
  },
  {
    id: 'mixed',
    title: 'Campuran',
    subtitle: 'Gabungan tembak angka, tambah, dan kurang',
    example: 'Acak 1–10',
    accentGradient: 'from-violet-400 to-purple-600',
  },
];

export function getWaveConfig(wave: 1 | 2 | 3): WaveConfig {
  return WAVE_CONFIGS[wave];
}
