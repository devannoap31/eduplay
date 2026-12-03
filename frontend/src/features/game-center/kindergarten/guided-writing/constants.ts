import { NumberLayoutConfig } from './types';

export const STAGE_WIDTH = 1920;
export const STAGE_HEIGHT = 1080;

/**
 * Konfigurasi TracingBoard (semua ukuran berbasis koordinat logika kanvas 700x700).
 * Mudah disetel untuk kalibrasi sentuhan jari anak TK di IFP.
 */
export const TRACING_CONFIG = {
  /** Ukuran sisi tampilan kerang di stage 1080p (~64% tinggi layar = 690px). */
  BOARD_SIZE_PX: 690,
  /** Maksimal Device Pixel Ratio untuk kanvas agar tetap 60fps di IFP Android. */
  MAX_CANVAS_DPR: 2,
  /** Nilai minimum channel alpha (0..255) agar piksel di N.webp dianggap bagian angka. */
  ALPHA_THRESHOLD: 40,
  /** Jarak antar titik sampel (px dalam koordinat kanvas logika) untuk menghitung coverage. */
  SAMPLE_GRID_STEP_PX: 10,
  /** Radius kuas pengungkapan (px dalam koordinat kanvas logika). */
  BRUSH_RADIUS_PX: 34,
  /** Toleransi jarak sentuh dari piksel buram angka agar jari anak tetap terasa responsif. */
  TOUCH_TOLERANCE_PX: 28,
  /** Ambang penyelesaian jejak (92% titik sampel tercakup dalam radius kuas). */
  COMPLETION_COVERAGE_THRESHOLD: 0.92,
  /** Jarak langkah interpolasi pointer agar tidak ada celah saat menarik jari cepat. */
  INTERPOLATION_STEP_PX: 6,
  /** Batas maksimum area kontak pointer (px) untuk menolak sentuhan telapak tangan. */
  PALM_REJECTION_MAX_CONTACT_PX: 110,
  /** Jeda antara penekanan selesai dan transisi ke overlay hadiah (ms). */
  FINAL_POP_DURATION_MS: 850,
  /** Batas jumlah kilau/glow sentuhan aktif di DOM agar tidak membebani render. */
  MAX_ACTIVE_SPARKLES: 10,
} as const;

export const REWARD_CONFIG = {
  STAR_COUNT: 5,
  STAR_STAGGER_MS: 320,
  NEXT_BUTTON_DELAY_AFTER_STARS_MS: 360,
  /** Gunakan backdrop blur ringan; bisa dimatikan jika perangkat lambat (cadangan gelap tetap aktif). */
  USE_BACKDROP_BLUR: true,
  BACKDROP_BLUR_CLASS: 'backdrop-blur-sm',
  BACKDROP_DIM_CLASS: 'bg-slate-950/65',
} as const;

export const STORAGE_KEYS = {
  SESSION_STATE: 'eduplay_guided_writing_session_v1',
  SETTINGS: 'eduplay_guided_writing_settings_v1',
} as const;

/**
 * Kalibrasi posisi gambar angka jadi (N-*.webp) di atas kerang berjejak (N-garis.webp).
 * Semua angka memiliki dimensi asli 2048x2048, dengan penyesuaian halus x/y/w relatif terhadap kotak kerang.
 */
export const NUMBER_LAYOUT: Record<number, NumberLayoutConfig> = {
  1: { x: 0.0478, y: 0.0322, w: 0.92 },
  2: { x: 0.02, y: 0.02, w: 0.96 },
  3: { x: 0, y: 0, w: 1 },
  4: { x: 0, y: 0, w: 1 },
  5: { x: 0, y: 0, w: 1 },
  6: { x: 0.04, y: 0.04, w: 0.92 },
  7: { x: 0, y: 0, w: 1 },
  8: { x: 0, y: 0, w: 1 },
  9: { x: 0, y: 0, w: 1 },
  10: { x: 0.0791, y: 0.0009, w: 0.92 },
};
