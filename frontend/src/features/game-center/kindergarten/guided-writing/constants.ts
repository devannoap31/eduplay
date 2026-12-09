import { GuidedWritingScreen, NumberLayoutConfig } from './types';

export const SCREEN_TITLES: Record<GuidedWritingScreen, string> = {
  modeSelect: 'Mode Permainan',
  menu: 'Kategori Menulis',
  classPick: 'Pilih Kelas',
  studentPick: 'Daftar Murid',
  studentList: 'Daftar Murid',
  ready: 'Belajar Menulis',
  question: 'Belajar Menulis',
  reward: 'Belajar Menulis',
  allDone: 'Belajar Menulis',
};

/**
 * Jarak vertikal seragam di bawah navigasi HUD agar konten semua halaman setara dan tidak mepet judul atas.
 */
export const STAGE_SAFE_PADDING_CLASS = 'pt-12 sm:pt-14 lg:pt-16 pb-10 lg:pb-12';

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
  /** Radius maksimal kuas pengungkapan (px dalam kanvas 690x690) — disesuaikan otomatis terhadap lebar garis kanan-kiri. */
  BRUSH_RADIUS_PX: 54,
  /** Toleransi jarak sentuh dari piksel buram angka agar jari anak tetap terasa responsif. */
  TOUCH_TOLERANCE_PX: 32,
  /** Radius sentuh di titik awal/lanjutan garis berurutan (px dalam kanvas 690x690). */
  START_SNAP_RADIUS_PX: 64,
  /** Batas jarak maksimal jari dari garis tengah agar tidak melewati garis pembatas luar. */
  LANE_WALL_RADIUS_PX: 50,
  /** Ambang penyelesaian jejak (90% titik sampel tercakup dalam radius kuas). */
  COMPLETION_COVERAGE_THRESHOLD: 0.9,
  /** Jarak langkah interpolasi pointer agar tidak ada celah saat menarik jari cepat. */
  INTERPOLATION_STEP_PX: 6,
  /** Batas maksimum area kontak pointer (px) untuk menolak sentuhan telapak tangan. */
  PALM_REJECTION_MAX_CONTACT_PX: 110,
  /** Jeda antara penekanan selesai dan transisi ke overlay hadiah (ms) — kerang tetap tampil dengan huruf/angka jadi berkedut ~2.5 detik. */
  FINAL_POP_DURATION_MS: 2450,
  /** Batas jumlah kilau/glow sentuhan aktif di DOM agar tidak membebani render. */
  MAX_ACTIVE_SPARKLES: 10,
} as const;

/**
 * Konfigurasi TracingBoard khusus kategori Huruf Hijaiyah:
 * area navigasi sentuh & kuas diperbesar agar sekali sentuh/tarik langsung terdeteksi nyaman.
 */
export const HIJAIYAH_TRACING_CONFIG = {
  BOARD_SIZE_PX: TRACING_CONFIG.BOARD_SIZE_PX,
  MAX_CANVAS_DPR: TRACING_CONFIG.MAX_CANVAS_DPR,
  ALPHA_THRESHOLD: 56,
  SAMPLE_GRID_STEP_PX: 10,
  BRUSH_RADIUS_PX: 58,
  TOUCH_TOLERANCE_PX: 40,
  START_SNAP_RADIUS_PX: 68,
  LANE_WALL_RADIUS_PX: 54,
  COMPLETION_COVERAGE_THRESHOLD: 0.85,
  INTERPOLATION_STEP_PX: 6,
  PALM_REJECTION_MAX_CONTACT_PX: TRACING_CONFIG.PALM_REJECTION_MAX_CONTACT_PX,
  FINAL_POP_DURATION_MS: TRACING_CONFIG.FINAL_POP_DURATION_MS,
  MAX_ACTIVE_SPARKLES: TRACING_CONFIG.MAX_ACTIVE_SPARKLES,
} as const;

export const REWARD_CONFIG = {
  STAR_COUNT: 5,
  STAR_STAGGER_MS: 165,
  NEXT_BUTTON_DELAY_AFTER_STARS_MS: 220,
  /** Gunakan backdrop blur ringan; bisa dimatikan jika perangkat lambat (cadangan gelap tetap aktif). */
  USE_BACKDROP_BLUR: true,
  BACKDROP_BLUR_CLASS: 'backdrop-blur-sm',
  BACKDROP_DIM_CLASS: 'bg-slate-950/65',
} as const;

export const FULL_STAR_ARC_LAYOUT = [
  {
    sizeClass: 'h-[112px] w-[112px] lg:h-[144px] lg:w-[144px] xl:h-[168px] xl:w-[168px]',
    translateY: 28,
    rotateDeg: -16,
  },
  {
    sizeClass: 'h-[132px] w-[132px] lg:h-[168px] lg:w-[168px] xl:h-[196px] xl:w-[196px]',
    translateY: 9,
    rotateDeg: -8,
  },
  {
    sizeClass: 'h-[152px] w-[152px] lg:h-[194px] lg:w-[194px] xl:h-[224px] xl:w-[224px]',
    translateY: -4,
    rotateDeg: 0,
  },
  {
    sizeClass: 'h-[132px] w-[132px] lg:h-[168px] lg:w-[168px] xl:h-[196px] xl:w-[196px]',
    translateY: 9,
    rotateDeg: 8,
  },
  {
    sizeClass: 'h-[112px] w-[112px] lg:h-[144px] lg:w-[144px] xl:h-[168px] xl:w-[168px]',
    translateY: 28,
    rotateDeg: 16,
  },
] as const;

export const HALF_STAR_ARC_LAYOUT = [
  {
    sizeClass: 'h-[72px] w-[72px] lg:h-[96px] lg:w-[96px] xl:h-[114px] xl:w-[114px]',
    translateY: 20,
    rotateDeg: -16,
  },
  {
    sizeClass: 'h-[86px] w-[86px] lg:h-[114px] lg:w-[114px] xl:h-[134px] xl:w-[134px]',
    translateY: 6,
    rotateDeg: -8,
  },
  {
    sizeClass: 'h-[100px] w-[100px] lg:h-[132px] lg:w-[132px] xl:h-[156px] xl:w-[156px]',
    translateY: -3,
    rotateDeg: 0,
  },
  {
    sizeClass: 'h-[86px] w-[86px] lg:h-[114px] lg:w-[114px] xl:h-[134px] xl:w-[134px]',
    translateY: 6,
    rotateDeg: 8,
  },
  {
    sizeClass: 'h-[72px] w-[72px] lg:h-[96px] lg:w-[96px] xl:h-[114px] xl:w-[114px]',
    translateY: 20,
    rotateDeg: 16,
  },
] as const;

export const STORAGE_KEYS = {
  SESSION_STATE: 'eduplay_guided_writing_session_v2',
  SETTINGS: 'eduplay_guided_writing_settings_v1',
} as const;

/**
 * Kalibrasi posisi gambar angka jadi (N-*.webp) di atas kerang berjejak terbaru (12.webp–21.webp).
 * Semua gambar berdimensi 2048x2048; angka 1-5 & 7-10 sejajar 1:1, angka 6 disesuaikan presisi terhadap 17.webp.
 */
export const NUMBER_LAYOUT: Record<number, NumberLayoutConfig> = {
  1: { x: 0, y: 0, w: 1 },
  2: { x: 0, y: 0, w: 1 },
  3: { x: 0, y: 0, w: 1 },
  4: { x: 0, y: 0, w: 1 },
  5: { x: 0, y: 0, w: 1 },
  6: { x: 0.03, y: 0.04, w: 0.93 },
  7: { x: 0, y: 0, w: 1 },
  8: { x: 0, y: 0, w: 1 },
  9: { x: 0, y: 0, w: 1 },
  10: { x: 0, y: 0, w: 1 },
};

/**
 * Kalibrasi posisi huruf Hijaiyah jadi (`letters/1..30.webp`) menimpa kerang berjejak (`kerang/1..30.webp`).
 * Huruf 2-30 sejajar 1:1 dengan kerang, sedangkan Alif (#1) dikalibrasi presisi ke jalur jejaknya.
 */
export const HIJAIYAH_LAYOUT: Record<number, NumberLayoutConfig> = {
  1: { x: 0.026, y: 0.083, w: 0.949 },
};
