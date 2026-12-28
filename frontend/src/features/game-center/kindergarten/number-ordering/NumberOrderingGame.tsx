import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  fetchKioskStudents,
  getStoredGameAccessContext,
  getStoredGameCode,
  submitKioskGameResult,
  type KioskGameResultParams,
  type KioskStudentDto,
} from '../../../../services/kiosk.service';
import {
  fetchNumberOrderingContent,
  type NumberOrderingMissingLevelConfig,
  type NumberOrderingSortLevelConfig,
} from '../../../../services/gameContent.service';

/* =========================================================================
   KONFIGURASI ASET SERAGAM (SELARAS DENGAN assets.ts & AudioManager.ts)
   ========================================================================= */
export interface SharedGameAssetsConfig {
  background: string;
  icons: {
    home: string;
    back: string;
    soundOn: string;
    soundOff: string;
    settings: string;
    studentList: string;
    close: string;
    btnMusic: string;
    btnPlay: string;
  };
  avatars: {
    male: readonly string[];
    female: readonly string[];
  };
  audio: {
    bgmLoop: string | null;
    numberCard: (num: number) => string;
  };
}

const ASSET_PATHS = {
  numberCard: (num: number) => `/src/assets/games/kindergarten/number-ordering/angka/card-${num}.svg`,
  logoSusunAngka: '/src/assets/games/kindergarten/number-ordering/logo-susun-angka.png',
  logoAngkaHilang: '/src/assets/games/kindergarten/number-ordering/logo-angka-hilang.png',
  iconHome: '/src/assets/icons/btn-home.svg',
  iconBack: '/src/assets/icons/btn-back.svg',
  iconSoundOn: '/src/assets/icons/btn-sound-on.svg',
  iconSoundOff: '/src/assets/icons/btn-sound-off.svg',
  iconSettings: '/src/assets/icons/btn-settings.svg',
  iconPerson: '/src/assets/icons/daftar-murid.svg',
  iconClose: '/src/assets/icons/btn-close.svg',
  iconMusic: '/src/assets/icons/btn-music.svg',
  iconPlay: '/src/assets/icons/btn-play.svg',
  avatarJilbab: '/src/assets/characters/people/anak-jilbab.svg',
  avatarRambutPanjang: '/src/assets/characters/people/anak-rambut-panjang.svg',
  avatarRambutPendek: '/src/assets/characters/people/anak-rambut-pendek.svg',
  bgOcean: '/src/assets/backgrounds/games/bg-1.webp',
};

export const UNIFIED_GAME_ASSETS: SharedGameAssetsConfig = {
  background: ASSET_PATHS.bgOcean,
  icons: {
    home: ASSET_PATHS.iconHome,
    back: ASSET_PATHS.iconBack,
    soundOn: ASSET_PATHS.iconSoundOn,
    soundOff: ASSET_PATHS.iconSoundOff,
    settings: ASSET_PATHS.iconSettings,
    studentList: ASSET_PATHS.iconPerson,
    close: ASSET_PATHS.iconClose,
    btnMusic: ASSET_PATHS.iconMusic,
    btnPlay: ASSET_PATHS.iconPlay,
  },
  avatars: {
    male: [ASSET_PATHS.avatarRambutPendek],
    female: [ASSET_PATHS.avatarJilbab, ASSET_PATHS.avatarRambutPanjang],
  },
  audio: {
    bgmLoop: null,
    numberCard: ASSET_PATHS.numberCard,
  },
};

const CARD_COLOR_THEMES = [
  { bg: 'from-[#b39ddb] to-[#9575cd]', border: 'border-[#d1c4e9]', shadow: 'shadow-[0_6px_0_#673ab7]', digit: '#ff6ea8', digitShadow: '#c2185b' },
  { bg: 'from-[#ffd54f] to-[#ffb300]', border: 'border-[#ffe082]', shadow: 'shadow-[0_6px_0_#ef6c00]', digit: '#ffca28', digitShadow: '#e65100' },
  { bg: 'from-[#ffb74d] to-[#fb8c00]', border: 'border-[#ffcc80]', shadow: 'shadow-[0_6px_0_#e65100]', digit: '#ab47bc', digitShadow: '#6a1b9a' },
  { bg: 'from-[#81c784] to-[#4caf50]', border: 'border-[#a5d6a7]', shadow: 'shadow-[0_6px_0_#2e7d32]', digit: '#76ff03', digitShadow: '#2e7d32' },
  { bg: 'from-[#64b5f6] to-[#2196f3]', border: 'border-[#90caf9]', shadow: 'shadow-[0_6px_0_#1565c0]', digit: '#4fc3f7', digitShadow: '#0277bd' },
];

/* =========================================================================
   TIPE DATA & KONFIGURASI LEVEL & DAFTAR KELAS / MURID
   ========================================================================= */
type GameType = 'sort' | 'missing';
type SortOrder = 'asc' | 'desc';
type SortModeOption = 'asc' | 'desc' | 'mixed';
type PlayMode = 'individual' | 'multiplayer';
type ScreenView = 'playmode' | 'modes' | 'classPick' | 'students' | 'levels' | 'gameplay';
type StudentAvatarType = 'jilbab' | 'rambut-panjang' | 'rambut-pendek';

interface ClassRoomProfile {
  id: string;
  name: string;
  description: string;
  isCombined?: boolean;
}

interface StudentProfile {
  id: string;
  name: string;
  gender: 'L' | 'P';
  classId: string;
  avatarType: StudentAvatarType;
  isBackendStudent?: boolean;
}

type SortLevelConfig = NumberOrderingSortLevelConfig;
type MissingLevelConfig = NumberOrderingMissingLevelConfig;

interface CardItem {
  id: string;
  value: number;
  themeIndex: number;
  isPreset: boolean;
}

interface PlayerBoardState {
  questionIndex: 1 | 2;
  expectedSequence: number[];
  slots: (string | null)[];
  lockedSlots: boolean[];
  presetSlots: boolean[];
  wrongSlots: boolean[];
  cards: CardItem[];
  selectedCardId: string | null;
  attempts: number;
  totalAttempts: number;
  hintTargetSlot: number | null;
  hintTargetCardId: string | null;
  isHintActive: boolean;
  turtleText: string;
  shakeKey: number;
  finished: boolean;
  earnedStars: number;
  startTimeMs: number;
  elapsedSeconds: number;
}

interface ProgressEventPayload {
  eventId: string;
  gameId: string;
  studentId: string;
  studentName: string;
  playMode: PlayMode;
  level: number;
  stars: number;
  timestamp: string;
}

interface PersistedState {
  unlockedLevelByMode: Record<GameType, number>;
  starsByMode: Record<GameType, Record<number, number>>;
  soundEnabled: boolean;
  volumePercent: number;
  demoMode: boolean;
  sortMode: SortModeOption;
  pendingSyncQueue: ProgressEventPayload[];
}

const MULTIPLAYER_QUESTIONS_PER_TURN = 2;

const MOCK_CLASSES: ClassRoomProfile[] = [
  { id: 'tk-a', name: 'Kelas A', description: 'Kelompok A' },
  { id: 'tk-b', name: 'Kelas B', description: 'Kelompok B' },
  { id: 'paud', name: 'PAUD', description: 'Kelompok Bermain' },
  { id: 'gabungan', name: 'Gabungan', description: 'Semua Kelas', isCombined: true },
];

const MOCK_STUDENTS_BY_CLASS: Record<string, StudentProfile[]> = {
  'tk-a': [
    { id: 'tka-01', name: 'Aisyah', gender: 'P', classId: 'tk-a', avatarType: 'jilbab' },
    { id: 'tka-02', name: 'Faiz', gender: 'L', classId: 'tk-a', avatarType: 'rambut-pendek' },
    { id: 'tka-03', name: 'Zahra', gender: 'P', classId: 'tk-a', avatarType: 'jilbab' },
    { id: 'tka-04', name: 'Rayyan', gender: 'L', classId: 'tk-a', avatarType: 'rambut-pendek' },
    { id: 'tka-05', name: 'Nadia', gender: 'P', classId: 'tk-a', avatarType: 'rambut-panjang' },
    { id: 'tka-06', name: 'Hafiz', gender: 'L', classId: 'tk-a', avatarType: 'rambut-pendek' },
    { id: 'tka-07', name: 'Khadijah', gender: 'P', classId: 'tk-a', avatarType: 'jilbab' },
    { id: 'tka-08', name: 'Arkan', gender: 'L', classId: 'tk-a', avatarType: 'rambut-pendek' },
    { id: 'tka-09', name: 'Salma', gender: 'P', classId: 'tk-a', avatarType: 'jilbab' },
    { id: 'tka-10', name: 'Zayd', gender: 'L', classId: 'tk-a', avatarType: 'rambut-pendek' },
    { id: 'tka-11', name: 'Maryam', gender: 'P', classId: 'tk-a', avatarType: 'jilbab' },
    { id: 'tka-12', name: 'Danish', gender: 'L', classId: 'tk-a', avatarType: 'rambut-pendek' },
  ],
  'tk-b': [
    { id: 'tkb-01', name: 'Alika', gender: 'P', classId: 'tk-b', avatarType: 'rambut-panjang' },
    { id: 'tkb-02', name: 'Bilal', gender: 'L', classId: 'tk-b', avatarType: 'rambut-pendek' },
    { id: 'tkb-03', name: 'Hana', gender: 'P', classId: 'tk-b', avatarType: 'jilbab' },
    { id: 'tkb-04', name: 'Rafa', gender: 'L', classId: 'tk-b', avatarType: 'rambut-pendek' },
    { id: 'tkb-05', name: 'Syifa', gender: 'P', classId: 'tk-b', avatarType: 'jilbab' },
    { id: 'tkb-06', name: 'Fathan', gender: 'L', classId: 'tk-b', avatarType: 'rambut-pendek' },
    { id: 'tkb-07', name: 'Naila', gender: 'P', classId: 'tk-b', avatarType: 'rambut-panjang' },
    { id: 'tkb-08', name: 'Ibrahim', gender: 'L', classId: 'tk-b', avatarType: 'rambut-pendek' },
    { id: 'tkb-09', name: 'Yasmin', gender: 'P', classId: 'tk-b', avatarType: 'jilbab' },
    { id: 'tkb-10', name: 'Gibran', gender: 'L', classId: 'tk-b', avatarType: 'rambut-pendek' },
  ],
  paud: [
    { id: 'paud-01', name: 'Kiana', gender: 'P', classId: 'paud', avatarType: 'rambut-panjang' },
    { id: 'paud-02', name: 'Zaki', gender: 'L', classId: 'paud', avatarType: 'rambut-pendek' },
    { id: 'paud-03', name: 'Rania', gender: 'P', classId: 'paud', avatarType: 'jilbab' },
    { id: 'paud-04', name: 'Azka', gender: 'L', classId: 'paud', avatarType: 'rambut-pendek' },
    { id: 'paud-05', name: 'Dina', gender: 'P', classId: 'paud', avatarType: 'rambut-panjang' },
    { id: 'paud-06', name: 'Malik', gender: 'L', classId: 'paud', avatarType: 'rambut-pendek' },
    { id: 'paud-07', name: 'Safiya', gender: 'P', classId: 'paud', avatarType: 'jilbab' },
    { id: 'paud-08', name: 'Kaysan', gender: 'L', classId: 'paud', avatarType: 'rambut-pendek' },
    { id: 'paud-09', name: 'Humaira', gender: 'P', classId: 'paud', avatarType: 'jilbab' },
  ],
};

function getStudentsByClassId(classId: string): StudentProfile[] {
  if (classId === 'gabungan') {
    return [
      ...MOCK_STUDENTS_BY_CLASS['tk-a'],
      ...MOCK_STUDENTS_BY_CLASS['tk-b'],
      ...MOCK_STUDENTS_BY_CLASS['paud'],
    ];
  }
  return MOCK_STUDENTS_BY_CLASS[classId] ?? MOCK_STUDENTS_BY_CLASS['tk-a'];
}

function resolveClassIdFromBackend(cls?: { id: string; name: string; level: string } | null, fallback = 'tk-a'): string {
  const token = `${cls?.level ?? ''} ${cls?.name ?? ''}`.toLowerCase();
  if (token.includes('tk b') || token.includes('tkb') || token.includes('kelompok b') || token.includes('kelas b')) {
    return 'tk-b';
  }
  if (token.includes('paud') || token.includes('kb') || token.includes('bermain')) {
    return 'paud';
  }
  if (token.includes('tk a') || token.includes('tka') || token.includes('kelompok a') || token.includes('kelas a')) {
    return 'tk-a';
  }
  return fallback;
}

function mapKioskStudentsToProfiles(list: KioskStudentDto[], fallbackClassId = 'tk-a'): StudentProfile[] {
  return list.map((item, idx) => ({
    id: item.id,
    name: item.nickname || item.fullName || `Siswa ${idx + 1}`,
    gender: idx % 2 === 0 ? 'P' : 'L',
    classId: resolveClassIdFromBackend(item.class, fallbackClassId),
    avatarType: idx % 2 === 0 ? 'jilbab' : 'rambut-pendek',
    isBackendStudent: true,
  }));
}

function filterStudentsForClass(allBackendStudents: StudentProfile[], classId: string): StudentProfile[] {
  if (allBackendStudents.length === 0) {
    return getStudentsByClassId(classId);
  }
  if (classId === 'gabungan') {
    return allBackendStudents;
  }
  const matched = allBackendStudents.filter((s) => s.classId === classId);
  return matched.length > 0 ? matched : getStudentsByClassId(classId);
}

const KIOSK_SYNC_QUEUE_KEY = 'tirtanusa_number_ordering_sync_queue_v1';
const MAX_SYNC_QUEUE_SIZE = 100;

interface KioskSyncQueueItem {
  queueId: string;
  payload: KioskGameResultParams;
  createdAt: string;
  retryCount: number;
}

function readKioskSyncQueue(): KioskSyncQueueItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KIOSK_SYNC_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as KioskSyncQueueItem[]) : [];
  } catch {
    return [];
  }
}

function writeKioskSyncQueue(items: KioskSyncQueueItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed = items.slice(-MAX_SYNC_QUEUE_SIZE);
    if (trimmed.length === 0) {
      localStorage.removeItem(KIOSK_SYNC_QUEUE_KEY);
    } else {
      localStorage.setItem(KIOSK_SYNC_QUEUE_KEY, JSON.stringify(trimmed));
    }
  } catch {
    // Abaikan jika localStorage penuh
  }
}

function enqueueKioskSyncItem(item: KioskSyncQueueItem): void {
  const existing = readKioskSyncQueue();
  if (existing.some((entry) => entry.queueId === item.queueId)) return;
  writeKioskSyncQueue([...existing, item]);
}

const SORT_LEVELS: SortLevelConfig[] = [
  { level: 1, label: 'LEVEL 01', slotCount: 3, defaultOrder: 'asc', pools: [[1, 2, 3], [2, 3, 4], [3, 4, 5], [1, 3, 5]] },
  { level: 2, label: 'LEVEL 02', slotCount: 3, defaultOrder: 'desc', pools: [[4, 5, 6], [5, 6, 7], [2, 4, 6], [7, 8, 9]] },
  { level: 3, label: 'LEVEL 03', slotCount: 4, defaultOrder: 'asc', pools: [[1, 2, 3, 4], [2, 3, 4, 5], [4, 5, 6, 7], [6, 7, 8, 9]] },
  { level: 4, label: 'LEVEL 04', slotCount: 4, defaultOrder: 'desc', pools: [[2, 4, 6, 8], [1, 3, 5, 7], [3, 5, 7, 9], [5, 6, 7, 8]] },
  { level: 5, label: 'LEVEL 05', slotCount: 4, defaultOrder: 'asc', pools: [[3, 6, 8, 10], [7, 8, 9, 10], [2, 5, 8, 10], [4, 6, 9, 10]] },
  { level: 6, label: 'LEVEL 06', slotCount: 5, defaultOrder: 'asc', pools: [[1, 2, 3, 4, 5], [3, 4, 5, 6, 7], [6, 7, 8, 9, 10], [2, 4, 6, 8, 10]] },
  { level: 7, label: 'LEVEL 07', slotCount: 5, defaultOrder: 'desc', pools: [[1, 3, 5, 7, 9], [4, 5, 6, 7, 8], [8, 9, 10, 11, 12], [10, 11, 12, 13, 14]] },
  { level: 8, label: 'LEVEL 08', slotCount: 5, defaultOrder: 'asc', pools: [[11, 12, 13, 14, 15], [10, 12, 14, 16, 18], [15, 16, 17, 18, 19], [12, 14, 16, 18, 20]] },
];

const MISSING_LEVELS: MissingLevelConfig[] = [
  { level: 1, label: 'LEVEL 01', slotCount: 3, missingCount: 1, sequences: [[1, 2, 3], [2, 3, 4], [3, 4, 5]], distractors: [6, 7, 8] },
  { level: 2, label: 'LEVEL 02', slotCount: 3, missingCount: 1, sequences: [[4, 5, 6], [5, 6, 7], [7, 8, 9]], distractors: [2, 3, 10] },
  { level: 3, label: 'LEVEL 03', slotCount: 4, missingCount: 2, sequences: [[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6]], distractors: [8, 9, 10] },
  { level: 4, label: 'LEVEL 04', slotCount: 4, missingCount: 2, sequences: [[5, 6, 7, 8], [6, 7, 8, 9], [7, 8, 9, 10]], distractors: [1, 2, 4] },
  { level: 5, label: 'LEVEL 05', slotCount: 4, missingCount: 2, sequences: [[2, 4, 6, 8], [1, 3, 5, 7], [4, 6, 8, 10]], distractors: [3, 5, 9] },
  { level: 6, label: 'LEVEL 06', slotCount: 5, missingCount: 2, sequences: [[1, 2, 3, 4, 5], [4, 5, 6, 7, 8], [6, 7, 8, 9, 10]], distractors: [11, 12, 3] },
  { level: 7, label: 'LEVEL 07', slotCount: 5, missingCount: 3, sequences: [[8, 9, 10, 11, 12], [10, 11, 12, 13, 14], [11, 12, 13, 14, 15]], distractors: [5, 7, 17] },
  { level: 8, label: 'LEVEL 08', slotCount: 5, missingCount: 3, sequences: [[12, 14, 16, 18, 20], [15, 16, 17, 18, 19], [16, 17, 18, 19, 20]], distractors: [10, 11, 13] },
];

const NUMBER_WORDS_ID: Record<number, string> = {
  1: 'satu',
  2: 'dua',
  3: 'tiga',
  4: 'empat',
  5: 'lima',
  6: 'enam',
  7: 'tujuh',
  8: 'delapan',
  9: 'sembilan',
  10: 'sepuluh',
  11: 'sebelas',
  12: 'dua belas',
  13: 'tiga belas',
  14: 'empat belas',
  15: 'lima belas',
  16: 'enam belas',
  17: 'tujuh belas',
  18: 'delapan belas',
  19: 'sembilan belas',
  20: 'dua puluh',
};

const STORAGE_KEY = 'eduplay_number_ordering_v3';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function ordinalSlotName(index: number): string {
  const names = ['pertama', 'kedua', 'ketiga', 'keempat', 'kelima'];
  return names[index] || `ke-${index + 1}`;
}

/* =========================================================================
   KOMPONEN TOMBOL GELEMBUNG GLOSSY BESAR (MUDAH DIJANGKAU DI PAPAN IFP)
   ========================================================================= */
const BubbleAssetButton: React.FC<{
  assetSrc: string;
  alt: string;
  title: string;
  onClick: () => void;
  fallbackSvg: React.ReactNode;
  badgeText?: string;
}> = ({ assetSrc, alt, title, onClick, fallbackSvg, badgeText }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    aria-label={title}
    className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-[68px] md:h-[68px] rounded-full flex items-center justify-center transition-transform hover:scale-105 active:translate-y-1 cursor-pointer select-none shrink-0"
  >
    <img
      src={assetSrc}
      alt={alt}
      draggable={false}
      onError={(e) => {
        e.currentTarget.style.display = 'none';
        const fb = e.currentTarget.nextElementSibling as HTMLElement | null;
        if (fb) fb.style.display = 'block';
      }}
      className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(3,22,40,0.38)]"
    />
    <div style={{ display: 'none' }} className="w-full h-full">
      {fallbackSvg}
    </div>
    {badgeText && (
      <span className="absolute -bottom-1 -right-1 bg-[#facc15] border-2 border-white text-[#0f2942] font-extrabold text-xs px-2 py-0.5 rounded-full shadow">
        {badgeText}
      </span>
    )}
  </button>
);

/* =========================================================================
   KOMPONEN GELEMBUNG LAUT BESAR DENGAN ANIMASI MELETUS (POP) SAAT DIKLIK
   ========================================================================= */
const OceanPopBubbleButton: React.FC<{
  label: string;
  icon: React.ReactNode;
  accentGradient: string;
  onClick: () => void;
  floatDelay?: string;
}> = ({ label, icon, accentGradient, onClick, floatDelay = '0s' }) => {
  const [popping, setPopping] = useState(false);

  const handlePress = () => {
    if (popping) return;
    setPopping(true);
    window.setTimeout(() => {
      onClick();
    }, 240);
  };

  return (
    <button
      type="button"
      onClick={handlePress}
      style={{ animationDelay: floatDelay }}
      className={`group relative w-40 h-40 sm:w-48 sm:h-48 md:w-52 md:h-52 rounded-full flex flex-col items-center justify-center cursor-pointer select-none transition-transform duration-200 ${popping ? 'no-bubble-pop' : 'no-bubble-float hover:scale-105 active:scale-95'
        }`}
    >
      {/* Lapisan Gelembung Kaca Laut */}
      <div
        className="absolute inset-0 rounded-full border-[3.5px] border-white/85 shadow-[inset_0_-14px_26px_rgba(2,132,199,0.55),inset_0_12px_22px_rgba(255,255,255,0.65),0_14px_30px_rgba(3,22,40,0.4)] backdrop-blur-[2px]"
        style={{
          background:
            'radial-gradient(circle at 32% 26%, rgba(255,255,255,0.72) 0%, rgba(186,230,253,0.42) 38%, rgba(14,165,233,0.48) 78%, rgba(3,105,161,0.75) 100%)',
        }}
      />

      {/* Kilau Cahaya Gelembung */}
      <div className="pointer-events-none absolute top-4 left-7 w-12 h-6 sm:w-14 sm:h-7 rounded-full bg-white/75 -rotate-[32deg] blur-[0.5px]" />
      <div className="pointer-events-none absolute bottom-5 right-7 w-4 h-4 rounded-full bg-white/55" />

      {/* Percikan Air Saat Gelembung Meletus */}
      {popping && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="absolute -top-3 left-6 w-3.5 h-3.5 rounded-full bg-[#e0f2fe] animate-ping" />
          <span className="absolute -top-2 right-7 w-3 h-3 rounded-full bg-[#7dd3fc] animate-ping" />
          <span className="absolute -bottom-3 left-8 w-3 h-3 rounded-full bg-[#bae6fd] animate-ping" />
          <span className="absolute -bottom-2 right-6 w-3.5 h-3.5 rounded-full bg-white animate-ping" />
        </div>
      )}

      {/* Ikon Tengah & Label */}
      <div className="relative z-10 flex flex-col items-center justify-center px-3">
        <div
          className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full ${accentGradient} border-2 border-white/90 shadow-[0_6px_14px_rgba(3,22,40,0.3)] flex items-center justify-center text-white mb-2.5 group-hover:scale-105 transition-transform`}
        >
          {icon}
        </div>
        <span
          style={{
            textShadow: '0 2px 6px rgba(3, 28, 52, 0.85)',
          }}
          className="font-edu-display font-bold text-lg sm:text-xl md:text-2xl text-white tracking-wide leading-tight"
        >
          {label}
        </span>
      </div>
    </button>
  );
};

/* =========================================================================
   KOMPONEN AVATAR ANAK (MENGGUNAKAN ASET characters/people/*.svg + FALLBACK)
   ========================================================================= */
const StudentAvatarSVG: React.FC<{ avatarType: StudentAvatarType; dimmed?: boolean; compact?: boolean }> = ({
  avatarType,
  dimmed = false,
  compact = false,
}) => {
  const assetSrc =
    avatarType === 'jilbab'
      ? ASSET_PATHS.avatarJilbab
      : avatarType === 'rambut-panjang'
        ? ASSET_PATHS.avatarRambutPanjang
        : ASSET_PATHS.avatarRambutPendek;

  return (
    <div
      className={`${compact ? 'w-10 h-10 sm:w-11 sm:h-11' : 'w-14 h-14 sm:w-16 sm:h-16'
        } flex items-center justify-center transition ${dimmed ? 'opacity-65 grayscale-[20%]' : ''
        }`}
    >
      <img
        src={assetSrc}
        alt="Avatar Murid"
        draggable={false}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
          const fb = e.currentTarget.nextElementSibling as HTMLElement | null;
          if (fb) fb.style.display = 'block';
        }}
        className="w-full h-full object-contain pointer-events-none select-none"
      />
      <svg style={{ display: 'none' }} viewBox="0 0 80 80" className="w-full h-full">
        {avatarType === 'jilbab' && (
          <>
            <path d="M22 36 C22 18, 58 18, 58 36 L62 56 L18 56 Z" fill="#7c3aed" />
            <circle cx="40" cy="36" r="14" fill="#ddd6fe" />
            <circle cx="35" cy="34" r="2" fill="#4c1d95" />
            <circle cx="45" cy="34" r="2" fill="#4c1d95" />
            <path d="M35 41 Q40 46 45 41" stroke="#4c1d95" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M24 58 C24 52, 56 52, 56 58 L58 68 L22 68 Z" fill="#6d28d9" />
          </>
        )}
        {avatarType === 'rambut-panjang' && (
          <>
            <path d="M23 32 C23 18, 57 18, 57 32 L60 58 L20 58 Z" fill="#6d28d9" />
            <circle cx="40" cy="36" r="14" fill="#e0e7ff" />
            <path d="M26 32 Q40 22 54 32" fill="#7c3aed" />
            <circle cx="35" cy="35" r="2" fill="#312e81" />
            <circle cx="45" cy="35" r="2" fill="#312e81" />
            <path d="M35 42 Q40 47 45 42" stroke="#312e81" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M25 58 C25 52, 55 52, 55 58 L57 68 L23 68 Z" fill="#6366f1" />
          </>
        )}
        {avatarType === 'rambut-pendek' && (
          <>
            <circle cx="40" cy="36" r="15" fill="#e0e7ff" />
            <path d="M25 33 C25 18, 55 18, 55 33 C50 26, 30 26, 25 33 Z" fill="#7c3aed" />
            <circle cx="35" cy="35" r="2" fill="#312e81" />
            <circle cx="45" cy="35" r="2" fill="#312e81" />
            <path d="M35 42 Q40 47 45 42" stroke="#312e81" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M24 58 C24 52, 56 52, 56 58 L58 68 L22 68 Z" fill="#6366f1" />
          </>
        )}
      </svg>
    </div>
  );
};

/* =========================================================================
   KOMPONEN SVG MASKOT PENYU & BINTANG
   ========================================================================= */
const TurtleMascotSVG: React.FC<{ celebrating?: boolean }> = ({ celebrating = false }) => (
  <svg className="w-full h-full drop-shadow-[0_6px_10px_rgba(1,57,107,0.32)]" viewBox="0 0 160 150">
    <ellipse cx="44" cy="118" rx="16" ry="10" transform="rotate(-25 44 118)" fill="#66bb6a" stroke="#2e7d32" strokeWidth="3" />
    <ellipse cx="116" cy="118" rx="16" ry="10" transform="rotate(25 116 118)" fill="#66bb6a" stroke="#2e7d32" strokeWidth="3" />
    {celebrating ? (
      <>
        <path d="M40 84 C16 64, 10 42, 24 36 C36 31, 48 54, 54 74 Z" fill="#81c784" stroke="#2e7d32" strokeWidth="3" strokeLinejoin="round" />
        <path d="M120 84 C144 64, 150 42, 136 36 C124 31, 112 54, 106 74 Z" fill="#81c784" stroke="#2e7d32" strokeWidth="3" strokeLinejoin="round" />
      </>
    ) : (
      <>
        <path d="M40 90 C18 96, 14 116, 28 122 C40 126, 50 108, 54 96 Z" fill="#81c784" stroke="#2e7d32" strokeWidth="3" strokeLinejoin="round" />
        <path d="M120 90 C142 96, 146 116, 132 122 C120 126, 110 108, 106 96 Z" fill="#81c784" stroke="#2e7d32" strokeWidth="3" strokeLinejoin="round" />
      </>
    )}
    <path d="M36 102 C36 66, 124 66, 124 102 C124 122, 36 122, 36 102 Z" fill="#a1622f" stroke="#5d3616" strokeWidth="3.5" />
    <path d="M44 102 C44 74, 116 74, 116 102" stroke="#d48c46" strokeWidth="3" fill="none" />
    <polygon points="80,78 96,88 90,106 70,106 64,88" fill="#c27838" stroke="#6d3e19" strokeWidth="2.5" />
    <path d="M48 112 Q80 128 112 112 Q80 120 48 112 Z" fill="#fff3c4" />
    <ellipse cx="80" cy="56" rx="31" ry="27" fill="#81c784" stroke="#2e7d32" strokeWidth="3.5" />
    <ellipse cx="67" cy="52" rx="7.5" ry="9" fill="#1e293b" />
    <ellipse cx="93" cy="52" rx="7.5" ry="9" fill="#1e293b" />
    <circle cx="64.5" cy="49" r="3" fill="#ffffff" />
    <circle cx="90.5" cy="49" r="3" fill="#ffffff" />
    <ellipse cx="56" cy="61" rx="5.5" ry="3.5" fill="#ff9eb5" opacity="0.75" />
    <ellipse cx="104" cy="61" rx="5.5" ry="3.5" fill="#ff9eb5" opacity="0.75" />
    <path d="M71 63 Q80 71 89 63" stroke="#2e7d32" strokeWidth="3" strokeLinecap="round" fill="none" />
  </svg>
);

const StarBadgeSVG: React.FC<{ earned: boolean; className?: string }> = ({
  earned,
  className = 'w-14 h-14 sm:w-16 sm:h-16',
}) => (
  <svg className={`${className} ${earned ? 'drop-shadow-[0_5px_0_#e65100]' : ''}`} viewBox="0 0 64 64">
    {earned && (
      <defs>
        <linearGradient id="goldStarReact" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff176" />
          <stop offset="55%" stopColor="#ffca28" />
          <stop offset="100%" stopColor="#ffa000" />
        </linearGradient>
      </defs>
    )}
    <path
      d="M32 5 L39.8 21.2 L57.6 23.6 L44.6 36 L47.8 53.7 L32 45.2 L16.2 53.7 L19.4 36 L6.4 23.6 L24.2 21.2 Z"
      fill={earned ? 'url(#goldStarReact)' : '#cbd5e1'}
      stroke="#ffffff"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  </svg>
);

/* =========================================================================
   KOMPONEN UTAMA: NumberOrderingGame
   ========================================================================= */
export interface NumberOrderingGameProps {
  onProgressSync?: (payload: ProgressEventPayload) => Promise<void> | void;
  onExitToGameCenter?: () => void;
  sharedAssets?: Partial<SharedGameAssetsConfig>;
}

export const NumberOrderingGame: React.FC<NumberOrderingGameProps> = ({
  onProgressSync,
  onExitToGameCenter,
  sharedAssets,
}) => {
  const mergedAssets: SharedGameAssetsConfig = {
    background: sharedAssets?.background ?? UNIFIED_GAME_ASSETS.background,
    icons: { ...UNIFIED_GAME_ASSETS.icons, ...(sharedAssets?.icons ?? {}) },
    avatars: {
      male: sharedAssets?.avatars?.male ?? UNIFIED_GAME_ASSETS.avatars.male,
      female: sharedAssets?.avatars?.female ?? UNIFIED_GAME_ASSETS.avatars.female,
    },
    audio: {
      bgmLoop: sharedAssets?.audio?.bgmLoop !== undefined ? sharedAssets.audio.bgmLoop : UNIFIED_GAME_ASSETS.audio.bgmLoop,
      numberCard: sharedAssets?.audio?.numberCard ?? UNIFIED_GAME_ASSETS.audio.numberCard,
    },
  };

  const [persisted, setPersisted] = useState<PersistedState>(() => {
    const defaults: PersistedState = {
      unlockedLevelByMode: { sort: 1, missing: 1 },
      starsByMode: { sort: {}, missing: {} },
      soundEnabled: true,
      volumePercent: 70,
      demoMode: false,
      sortMode: 'mixed',
      pendingSyncQueue: [],
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        ...defaults,
        ...parsed,
        volumePercent: typeof parsed.volumePercent === 'number' ? parsed.volumePercent : 70,
        unlockedLevelByMode: { ...defaults.unlockedLevelByMode, ...(parsed.unlockedLevelByMode || {}) },
        starsByMode: {
          sort: { ...(parsed.starsByMode?.sort || {}) },
          missing: { ...(parsed.starsByMode?.missing || {}) },
        },
        pendingSyncQueue: Array.isArray(parsed.pendingSyncQueue) ? parsed.pendingSyncQueue : [],
      };
    } catch {
      return defaults;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Abaikan jika storage penuh
    }
  }, [persisted]);

  // Konfigurasi level dinamis (dimuat dari backend dengan fallback lokal)
  const [sortLevels, setSortLevels] = useState<SortLevelConfig[]>(SORT_LEVELS);
  const [missingLevels, setMissingLevels] = useState<MissingLevelConfig[]>(MISSING_LEVELS);

  // Alur Layar & Manajemen Daftar Kelas / Murid
  const [screen, setScreen] = useState<ScreenView>('playmode');
  const [gameType, setGameType] = useState<GameType>('sort');
  const [playMode, setPlayMode] = useState<PlayMode>('individual');
  const [selectedClass, setSelectedClass] = useState<ClassRoomProfile>(MOCK_CLASSES[0]);
  const [kioskStudents, setKioskStudents] = useState<StudentProfile[]>(() => {
    const ctx = getStoredGameAccessContext();
    return ctx?.students && ctx.students.length > 0
      ? mapKioskStudentsToProfiles(ctx.students, MOCK_CLASSES[0].id)
      : [];
  });
  const [students, setStudents] = useState<StudentProfile[]>(() => {
    const ctx = getStoredGameAccessContext();
    const initialBackend =
      ctx?.students && ctx.students.length > 0
        ? mapKioskStudentsToProfiles(ctx.students, MOCK_CLASSES[0].id)
        : [];
    return filterStudentsForClass(initialBackend, MOCK_CLASSES[0].id);
  });
  const [playedByClass, setPlayedByClass] = useState<Record<string, string[]>>({});
  const [activePlayerIds, setActivePlayerIds] = useState<[string, string]>(() => {
    const ctx = getStoredGameAccessContext();
    const initialBackend =
      ctx?.students && ctx.students.length > 0
        ? mapKioskStudentsToProfiles(ctx.students, MOCK_CLASSES[0].id)
        : [];
    const initialList = filterStudentsForClass(initialBackend, MOCK_CLASSES[0].id);
    const p1 = initialList[0]?.id ?? 'tka-01';
    const p2 = initialList[1]?.id ?? p1;
    return [p1, p2];
  });
  const [multiPickingSlot, setMultiPickingSlot] = useState<1 | 2>(1);

  const selectedClassIdRef = useRef<string>(selectedClass.id);
  const roundStartTimeRef = useRef<number>(0);
  const isFlushingQueueRef = useRef<boolean>(false);

  useEffect(() => {
    selectedClassIdRef.current = selectedClass.id;
  }, [selectedClass.id]);

  const flushKioskSyncQueue = useCallback(async () => {
    if (isFlushingQueueRef.current) return;
    if (!getStoredGameCode()) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

    const snapshot = readKioskSyncQueue();
    if (snapshot.length === 0) return;

    isFlushingQueueRef.current = true;
    const succeededIds = new Set<string>();
    const retryMap = new Map<string, number>();

    try {
      for (const item of snapshot) {
        const ok = await submitKioskGameResult(item.payload);
        if (ok) {
          succeededIds.add(item.queueId);
        } else {
          retryMap.set(item.queueId, item.retryCount + 1);
        }
      }

      const latest = readKioskSyncQueue();
      const remaining = latest
        .filter((item) => !succeededIds.has(item.queueId))
        .map((item) =>
          retryMap.has(item.queueId)
            ? { ...item, retryCount: retryMap.get(item.queueId) ?? item.retryCount }
            : item,
        );
      writeKioskSyncQueue(remaining);
    } finally {
      isFlushingQueueRef.current = false;
    }
  }, []);

  const dispatchKioskResult = useCallback(
    (student: StudentProfile, payload: KioskGameResultParams) => {
      // Hanya kirim ke backend untuk siswa asli dari sesi kiosk/sekolah
      if (!student.isBackendStudent) return;

      const queueItem: KioskSyncQueueItem = {
        queueId: `no_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        payload,
        createdAt: new Date().toISOString(),
        retryCount: 0,
      };

      const hasCode = Boolean(getStoredGameCode());
      const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;

      if (!hasCode || !isOnline) {
        enqueueKioskSyncItem(queueItem);
        return;
      }

      void submitKioskGameResult(payload).then((ok) => {
        if (!ok) {
          enqueueKioskSyncItem(queueItem);
        } else {
          void flushKioskSyncQueue();
        }
      });
    },
    [flushKioskSyncQueue],
  );

  // Muat konfigurasi soal dinamis dari backend (fallback lokal agar layar tidak pernah kosong)
  useEffect(() => {
    let active = true;
    void fetchNumberOrderingContent({
      sortLevels: SORT_LEVELS,
      missingLevels: MISSING_LEVELS,
    }).then((result) => {
      if (!active) return;
      setSortLevels(result.sortLevels);
      setMissingLevels(result.missingLevels);
    });
    return () => {
      active = false;
    };
  }, []);

  // Muat & segarkan daftar siswa asli dari backend menggunakan x-game-code
  useEffect(() => {
    let active = true;
    void fetchKioskStudents().then((kioskList) => {
      if (!active || !kioskList || kioskList.length === 0) return;
      const mapped = mapKioskStudentsToProfiles(kioskList, selectedClassIdRef.current);
      setKioskStudents(mapped);
      const classPool = filterStudentsForClass(mapped, selectedClassIdRef.current);
      setStudents(classPool);
      setActivePlayerIds((prev) => {
        const hasP1 = classPool.some((s) => s.id === prev[0]);
        const hasP2 = classPool.some((s) => s.id === prev[1]);
        if (hasP1 && hasP2) return prev;
        const p1 = hasP1 ? prev[0] : classPool[0].id;
        const p2 = hasP2
          ? prev[1]
          : (classPool.find((s) => s.id !== p1) ?? classPool[0]).id;
        return [p1, p2];
      });
      void flushKioskSyncQueue();
    });
    return () => {
      active = false;
    };
  }, [flushKioskSyncQueue]);

  // Coba kirim ulang antrean lokal saat komponen dibuka atau koneksi kembali online
  useEffect(() => {
    void flushKioskSyncQueue();
    const handleOnline = () => {
      void flushKioskSyncQueue();
    };
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, [flushKioskSyncQueue]);
  const [activePlayerTurn, setActivePlayerTurn] = useState<1 | 2>(1);
  const [playerScores, setPlayerScores] = useState<{ p1: number; p2: number }>({ p1: 0, p2: 0 });
  const [showRosterModal, setShowRosterModal] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState<boolean>(false);
  const [nextStudentAnnouncement, setNextStudentAnnouncement] = useState<{
    student: StudentProfile;
    partner?: StudentProfile;
    turnNumber: 1 | 2;
  } | null>(null);

  const handleExitToMenuUtama = useCallback(() => {
    if (onExitToGameCenter) {
      onExitToGameCenter();
    } else if (typeof window !== 'undefined' && window.location.pathname.includes('/game-center')) {
      window.location.assign('/game-center');
    } else {
      setShowExitConfirmModal(false);
      setScreen('playmode');
    }
  }, [onExitToGameCenter]);

  const playedStudentIds = playedByClass[selectedClass.id] ?? [];

  // State Gameplay Individu
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [slotCount, setSlotCount] = useState<number>(3);
  const [activeOrder, setActiveOrder] = useState<SortOrder>('asc');
  const [expectedSequence, setExpectedSequence] = useState<number[]>([1, 2, 3]);
  const [slots, setSlots] = useState<(string | null)[]>([null, null, null]);
  const [lockedSlots, setLockedSlots] = useState<boolean[]>([false, false, false]);
  const [presetSlots, setPresetSlots] = useState<boolean[]>([false, false, false]);
  const [wrongSlots, setWrongSlots] = useState<boolean[]>([false, false, false]);
  const [cards, setCards] = useState<CardItem[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<number>(0);
  const [hintTargetSlot, setHintTargetSlot] = useState<number | null>(null);
  const [hintTargetCardId, setHintTargetCardId] = useState<string | null>(null);
  const [isHintActive, setIsHintActive] = useState<boolean>(false);
  const [turtleText, setTurtleText] = useState<string>('');
  const [showPauseModal, setShowPauseModal] = useState<boolean>(false);
  const [completeStars, setCompleteStars] = useState<number | null>(null);
  const [boardShakeKey, setBoardShakeKey] = useState<number>(0);

  // State Khusus Multiplayer Split-Screen
  const [multiBoards, setMultiBoards] = useState<{ p1: PlayerBoardState; p2: PlayerBoardState } | null>(null);
  const [showMultiVsStaging, setShowMultiVsStaging] = useState<boolean>(false);
  const [pendingMultiStart, setPendingMultiStart] = useState<{ level: number; gameType: GameType } | null>(null);
  const [multiRoundDoneModal, setMultiRoundDoneModal] = useState<{
    p1Stars: number;
    p2Stars: number;
    p1Seconds: number;
    p2Seconds: number;
  } | null>(null);

  const multiSlotRefs = useRef<{ p1: (HTMLDivElement | null)[]; p2: (HTMLDivElement | null)[] }>({
    p1: [],
    p2: [],
  });
  const multiDragMetaRef = useRef<{
    side: 'p1' | 'p2';
    card: CardItem;
    pointerId: number;
    startX: number;
    startY: number;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
    hasMoved: boolean;
  } | null>(null);
  const [multiDragging, setMultiDragging] = useState<{
    side: 'p1' | 'p2';
    card: CardItem;
    x: number;
    y: number;
    w: number;
    h: number;
    hoverSlot: number | null;
  } | null>(null);

  // Pointer Drag State Individu
  const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
  const [dragGhostPos, setDragGhostPos] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dragMetaRef = useRef<{
    card: CardItem;
    pointerId: number;
    startX: number;
    startY: number;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
    hasMoved: boolean;
  } | null>(null);

  // Web Audio & Speech Synthesis Refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
  const preferredVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const speakTimerRef = useRef<number | null>(null);

  const resolveIndonesianVoice = useCallback((): SpeechSynthesisVoice | null => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const chosen =
      voices.find((v) => (v.lang || '').toLowerCase().startsWith('id')) || null;

    preferredVoiceRef.current = chosen;
    return chosen;
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    resolveIndonesianVoice();
    const handleVoicesChanged = () => {
      resolveIndonesianVoice();
    };
    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);
    };
  }, [resolveIndonesianVoice]);

  useEffect(() => {
    if (typeof window === 'undefined' || !mergedAssets.audio.bgmLoop) return;
    const bgm = new Audio(mergedAssets.audio.bgmLoop);
    bgm.loop = true;
    bgmAudioRef.current = bgm;

    const unlockAndPlayBgm = () => {
      if (bgmAudioRef.current && persisted.soundEnabled && persisted.volumePercent > 0) {
        bgmAudioRef.current.volume = Math.max(0, Math.min(1, persisted.volumePercent / 100));
        bgmAudioRef.current.play().catch(() => { });
      }
    };

    window.addEventListener('pointerdown', unlockAndPlayBgm, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAndPlayBgm);
      bgm.pause();
      bgmAudioRef.current = null;
    };
  }, [mergedAssets.audio.bgmLoop]);

  useEffect(() => {
    const bgm = bgmAudioRef.current;
    if (!bgm) return;
    if (persisted.soundEnabled && persisted.volumePercent > 0) {
      bgm.volume = Math.max(0, Math.min(1, persisted.volumePercent / 100));
      bgm.play().catch(() => { });
    } else {
      bgm.pause();
    }
  }, [persisted.soundEnabled, persisted.volumePercent]);

  const volumeRatio = persisted.soundEnabled ? Math.max(0, Math.min(1, persisted.volumePercent / 100)) : 0;

  const ensureAudioCtx = useCallback(() => {
    if (!audioCtxRef.current && typeof window !== 'undefined') {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) audioCtxRef.current = new Ctx();
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => { });
    }
  }, []);

  const playBubblePop = useCallback(
    (baseFreq = 440) => {
      if (volumeRatio <= 0.01) return;
      ensureAudioCtx();
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      try {
        const now = ctx.currentTime;
        const masterLevel = Math.min(0.48, Math.max(0.06, volumeRatio * 0.45));

        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.6, now + 0.082);

        oscGain.gain.setValueAtTime(0.0001, now);
        oscGain.gain.linearRampToValueAtTime(masterLevel, now + 0.01);
        oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.125);

        osc.connect(oscGain);
        oscGain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.135);

        if (!noiseBufferRef.current || noiseBufferRef.current.sampleRate !== ctx.sampleRate) {
          const frameCount = Math.max(1, Math.floor(ctx.sampleRate * 0.08));
          const buf = ctx.createBuffer(1, frameCount, ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < frameCount; i++) {
            ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (frameCount * 0.35));
          }
          noiseBufferRef.current = buf;
        }

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBufferRef.current;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1750, now + 0.012);
        filter.frequency.exponentialRampToValueAtTime(960, now + 0.115);
        filter.Q.setValueAtTime(1.8, now + 0.012);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.0001, now + 0.01);
        noiseGain.gain.linearRampToValueAtTime(masterLevel * 0.55, now + 0.022);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

        noiseSource.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noiseSource.start(now + 0.01);
        noiseSource.stop(now + 0.13);

        const dropStart = now + 0.048;
        const dropOsc = ctx.createOscillator();
        const dropGain = ctx.createGain();
        dropOsc.type = 'sine';
        dropOsc.frequency.setValueAtTime(1380, dropStart);
        dropOsc.frequency.exponentialRampToValueAtTime(1820, dropStart + 0.085);

        dropGain.gain.setValueAtTime(0.0001, dropStart);
        dropGain.gain.linearRampToValueAtTime(masterLevel * 0.4, dropStart + 0.01);
        dropGain.gain.exponentialRampToValueAtTime(0.0001, dropStart + 0.13);

        dropOsc.connect(dropGain);
        dropGain.connect(ctx.destination);
        dropOsc.start(dropStart);
        dropOsc.stop(dropStart + 0.14);
      } catch {
        // Abaikan bila AudioContext dibatasi
      }
    },
    [volumeRatio, ensureAudioCtx]
  );

  const playWhooshDrop = useCallback(() => {
    if (volumeRatio <= 0.01) return;
    ensureAudioCtx();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24 * volumeRatio, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }, [volumeRatio, ensureAudioCtx]);

  const playSoftGentleWrong = useCallback(() => {
    if (volumeRatio <= 0.01) return;
    ensureAudioCtx();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    [392, 330].forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.13;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24 * volumeRatio, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    });
  }, [volumeRatio, ensureAudioCtx]);

  const playSuccessFanfare = useCallback(() => {
    if (volumeRatio <= 0.01) return;
    ensureAudioCtx();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.1;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.3 * volumeRatio, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    });
  }, [volumeRatio, ensureAudioCtx]);

  const stopSpeech = useCallback(() => {
    if (speakTimerRef.current) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakText = useCallback(
    (text: string, isShortNumber = false) => {
      if (volumeRatio <= 0.01 || !text) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

      if (speakTimerRef.current) {
        window.clearTimeout(speakTimerRef.current);
      }

      const synth = window.speechSynthesis;
      synth.cancel();

      const chosenVoice = preferredVoiceRef.current || resolveIndonesianVoice();

      speakTimerRef.current = window.setTimeout(() => {
        try {
          const utter = new SpeechSynthesisUtterance(text);
          if (chosenVoice) {
            utter.voice = chosenVoice;
          }
          utter.lang = 'id-ID';
          utter.rate = isShortNumber ? 0.88 : 0.86;
          utter.pitch = 1.08;
          utter.volume = Math.min(1, Math.max(0.2, volumeRatio));
          synth.speak(utter);
        } catch {
          // Abaikan aman bila SpeechSynthesis tidak didukung
        }
      }, 40);
    },
    [volumeRatio, resolveIndonesianVoice]
  );

  const speakNumber = useCallback(
    (num: number) => {
      const word = NUMBER_WORDS_ID[num] || `${num}`;
      speakText(word, true);
    },
    [speakText]
  );

  const pickRandomNextStudent = useCallback(
    (excludeIds: string[], rosterPool: StudentProfile[] = students): StudentProfile => {
      const filteredNoSelf = rosterPool.filter((s) => !excludeIds.includes(s.id));
      if (filteredNoSelf.length > 0) {
        return filteredNoSelf[Math.floor(Math.random() * filteredNoSelf.length)];
      }
      const fallbackOther = rosterPool.filter((s) => s.id !== excludeIds[excludeIds.length - 1]);
      const pool = fallbackOther.length > 0 ? fallbackOther : rosterPool;
      return pool[Math.floor(Math.random() * pool.length)];
    },
    [students]
  );

  const handleSelectClassRoom = (cls: ClassRoomProfile) => {
    playBubblePop(580);
    const classStudents = filterStudentsForClass(kioskStudents, cls.id);
    setSelectedClass(cls);
    setStudents(classStudents);
    setMultiPickingSlot(1);

    const p1Default = classStudents[0]?.id ?? 'tka-01';
    const p2Default = classStudents[1]?.id ?? classStudents[0]?.id ?? 'tka-02';
    setActivePlayerIds([p1Default, p2Default]);
    setActivePlayerTurn(1);
    setPlayerScores({ p1: 0, p2: 0 });
    setScreen('students');
  };

  const handleManualPickStudent = (student: StudentProfile) => {
    playBubblePop(600);
    if (playMode === 'multiplayer') {
      if (multiPickingSlot === 1) {
        const otherId =
          activePlayerIds[1] !== student.id
            ? activePlayerIds[1]
            : students.find((s) => s.id !== student.id)?.id ?? student.id;
        setActivePlayerIds([student.id, otherId]);
        setMultiPickingSlot(2);
        speakText(`Pemain 1 dipilih: ${student.name}. Sekarang pilih Pemain 2!`, false);
      } else {
        const firstId =
          activePlayerIds[0] !== student.id
            ? activePlayerIds[0]
            : students.find((s) => s.id !== student.id)?.id ?? student.id;
        setActivePlayerIds([firstId, student.id]);
        setMultiPickingSlot(1);
        speakText(`Pemain 2 dipilih: ${student.name}. Siap bermain!`, false);
      }
      return;
    }

    setActivePlayerIds([student.id, activePlayerIds[1]]);
    setPlayedByClass((prev) => {
      const curr = prev[selectedClass.id] ?? [];
      return {
        ...prev,
        [selectedClass.id]: curr.includes(student.id) ? curr : [...curr, student.id],
      };
    });
    setActivePlayerTurn(1);
    setPlayerScores({ p1: 0, p2: 0 });
    speakText(`Pemain pertama dipilih: ${student.name}!`, false);
    setScreen('levels');
  };

  const handleShuffleFirstPlayer = () => {
    playBubblePop(640);
    const firstRandom = pickRandomNextStudent([], students);
    const secondRandom = pickRandomNextStudent([firstRandom.id], students);
    setActivePlayerIds([firstRandom.id, secondRandom.id]);
    setActivePlayerTurn(1);

    if (playMode === 'multiplayer') {
      speakText(`Pemain pertama diacak menjadi ${firstRandom.name} dan lawan ${secondRandom.name}!`, false);
    } else {
      speakText(`Pemain pertama diacak menjadi ${firstRandom.name}!`, false);
    }
  };

  const handleShuffleMultiplayerPair = () => {
    playBubblePop(660);
    const p1Rand = pickRandomNextStudent([], students);
    const p2Rand = pickRandomNextStudent([p1Rand.id], students);
    setActivePlayerIds([p1Rand.id, p2Rand.id]);
    setActivePlayerTurn(1);
    speakText(`Pemain 1 diacak menjadi ${p1Rand.name} dan Pemain 2 menjadi ${p2Rand.name}!`, false);
  };

  const handleResetStudents = () => {
    playBubblePop(480);
    setPlayedByClass((prev) => ({
      ...prev,
      [selectedClass.id]: [],
    }));
    setMultiPickingSlot(1);
    setActivePlayerTurn(1);
    setPlayerScores({ p1: 0, p2: 0 });
    speakText('Daftar murid berhasil direset!', false);
  };

  const currentStudent =
    students.find((s) => s.id === (activePlayerTurn === 1 ? activePlayerIds[0] : activePlayerIds[1])) ||
    students[0];
  const player1Obj = students.find((s) => s.id === activePlayerIds[0]) || students[0];
  const player2Obj =
    students.find((s) => s.id === activePlayerIds[1] && s.id !== player1Obj?.id) ||
    students.find((s) => s.id !== player1Obj?.id) ||
    students[1] ||
    students[0];

  const buildSingleSideQuestionBoard = useCallback(
    (
      sidePrefix: 'p1' | 'p2',
      playerName: string,
      levelNum: number,
      targetGameType: GameType,
      questionIndex: 1 | 2,
      carryStars: number,
      carryStartTimeMs: number,
      carryTotalAttempts = 0
    ): PlayerBoardState => {
      if (targetGameType === 'missing') {
        const cfg = missingLevels.find((l) => l.level === levelNum) || missingLevels[0] || MISSING_LEVELS[0];
        const seq = cfg.sequences[Math.floor(Math.random() * cfg.sequences.length)];
        const expected = [...seq];
        const allIndices = Array.from({ length: cfg.slotCount }, (_, i) => i);
        const missingIndices = new Set(shuffleArray(allIndices).slice(0, cfg.missingCount));

        const missingVals: number[] = [];
        missingIndices.forEach((idx) => missingVals.push(expected[idx]));

        const validDistractors = cfg.distractors.filter((d) => !expected.includes(d));
        const extraCount = cfg.missingCount === 1 ? 2 : 1;
        const chosenExtras = shuffleArray(validDistractors).slice(0, extraCount);
        const trayNumbers = shuffleArray([...missingVals, ...chosenExtras]);

        const nextSlots: (string | null)[] = Array(cfg.slotCount).fill(null);
        const nextLocked: boolean[] = Array(cfg.slotCount).fill(false);
        const nextPreset: boolean[] = Array(cfg.slotCount).fill(false);
        const builtCards: CardItem[] = [];

        for (let i = 0; i < cfg.slotCount; i++) {
          if (!missingIndices.has(i)) {
            const cid = `${sidePrefix}-q${questionIndex}-lvl${levelNum}-pre${i}-${expected[i]}`;
            builtCards.push({ id: cid, value: expected[i], themeIndex: i % 5, isPreset: true });
            nextSlots[i] = cid;
            nextLocked[i] = true;
            nextPreset[i] = true;
          }
        }

        trayNumbers.forEach((val, idx) => {
          builtCards.push({
            id: `${sidePrefix}-q${questionIndex}-lvl${levelNum}-tray${idx}-${val}-${Math.random().toString(36).slice(2, 5)}`,
            value: val,
            themeIndex: (idx + 1) % 5,
            isPreset: false,
          });
        });

        return {
          questionIndex,
          expectedSequence: expected,
          slots: nextSlots,
          lockedSlots: nextLocked,
          presetSlots: nextPreset,
          wrongSlots: Array(cfg.slotCount).fill(false),
          cards: builtCards,
          selectedCardId: null,
          attempts: 0,
          totalAttempts: carryTotalAttempts,
          hintTargetSlot: null,
          hintTargetCardId: null,
          isHintActive: false,
          turtleText: `${playerName}, lengkapi angkanya (Soal ${questionIndex}/${MULTIPLAYER_QUESTIONS_PER_TURN})!`,
          shakeKey: 0,
          finished: false,
          earnedStars: carryStars,
          startTimeMs: carryStartTimeMs,
          elapsedSeconds: 0,
        };
      }

      const cfg = sortLevels.find((l) => l.level === levelNum) || sortLevels[0] || SORT_LEVELS[0];
      const order: SortOrder = persisted.sortMode === 'mixed' ? cfg.defaultOrder : persisted.sortMode;
      const pool = cfg.pools[Math.floor(Math.random() * cfg.pools.length)];
      const sorted = [...pool].sort((a, b) => a - b);
      const expected = order === 'desc' ? [...sorted].reverse() : sorted;

      let s = [...pool];
      let guard = 0;
      do {
        s = shuffleArray(s);
        guard++;
      } while (guard < 15 && s.every((val, idx) => val === expected[idx]));

      return {
        questionIndex,
        expectedSequence: expected,
        slots: Array(cfg.slotCount).fill(null),
        lockedSlots: Array(cfg.slotCount).fill(false),
        presetSlots: Array(cfg.slotCount).fill(false),
        wrongSlots: Array(cfg.slotCount).fill(false),
        cards: s.map((value, idx) => ({
          id: `${sidePrefix}-q${questionIndex}-lvl${levelNum}-c${idx}-${value}-${Math.random().toString(36).slice(2, 5)}`,
          value,
          themeIndex: idx % 5,
          isPreset: false,
        })),
        selectedCardId: null,
        attempts: 0,
        totalAttempts: carryTotalAttempts,
        hintTargetSlot: null,
        hintTargetCardId: null,
        isHintActive: false,
        turtleText:
          order === 'asc'
            ? `${playerName}, urutkan dari terkecil (Soal ${questionIndex}/${MULTIPLAYER_QUESTIONS_PER_TURN})!`
            : `${playerName}, urutkan dari terbesar (Soal ${questionIndex}/${MULTIPLAYER_QUESTIONS_PER_TURN})!`,
        shakeKey: 0,
        finished: false,
        earnedStars: carryStars,
        startTimeMs: carryStartTimeMs,
        elapsedSeconds: 0,
      };
    },
    [persisted.sortMode, missingLevels, sortLevels]
  );

  const startLevel = useCallback(
    (
      levelNum: number,
      targetGameType: GameType = gameType,
      overrideStudent?: StudentProfile,
      options?: { bypassVsStaging?: boolean }
    ) => {
      setShowPauseModal(false);
      setCompleteStars(null);
      setMultiRoundDoneModal(null);
      setSelectedCardId(null);
      setAttempts(0);
      setHintTargetSlot(null);
      setHintTargetCardId(null);
      setIsHintActive(false);

      if (playMode === 'multiplayer' && !options?.bypassVsStaging) {
        setPendingMultiStart({ level: levelNum, gameType: targetGameType });
        setShowMultiVsStaging(true);
        setScreen('gameplay');
        speakText(
          `Pasangan siap bertanding: Pemain 1 ${player1Obj.name} dan Pemain 2 ${player2Obj.name}, masing-masing 2 soal. Tekan Mulai!`,
          false
        );
        return;
      }

      setShowMultiVsStaging(false);
      const speakerPlayer = overrideStudent || currentStudent;
      const nowMs = Date.now();
      roundStartTimeRef.current = nowMs;

      if (targetGameType === 'missing') {
        const cfg = missingLevels.find((l) => l.level === levelNum) || missingLevels[0] || MISSING_LEVELS[0];
        const seq = cfg.sequences[Math.floor(Math.random() * cfg.sequences.length)];
        const expected = [...seq];
        const allIndices = Array.from({ length: cfg.slotCount }, (_, i) => i);
        const missingIndices = new Set(shuffleArray(allIndices).slice(0, cfg.missingCount));

        const missingVals: number[] = [];
        missingIndices.forEach((idx) => missingVals.push(expected[idx]));

        const validDistractors = cfg.distractors.filter((d) => !expected.includes(d));
        const extraCount = cfg.missingCount === 1 ? 2 : 1;
        const chosenExtras = shuffleArray(validDistractors).slice(0, extraCount);
        const trayNumbers = shuffleArray([...missingVals, ...chosenExtras]);

        const nextSlots: (string | null)[] = Array(cfg.slotCount).fill(null);
        const nextLocked: boolean[] = Array(cfg.slotCount).fill(false);
        const nextPreset: boolean[] = Array(cfg.slotCount).fill(false);
        const builtCards: CardItem[] = [];

        for (let i = 0; i < cfg.slotCount; i++) {
          if (!missingIndices.has(i)) {
            const cid = `lvl${cfg.level}-pre${i}-${expected[i]}`;
            builtCards.push({ id: cid, value: expected[i], themeIndex: i % 5, isPreset: true });
            nextSlots[i] = cid;
            nextLocked[i] = true;
            nextPreset[i] = true;
          }
        }

        trayNumbers.forEach((val, idx) => {
          builtCards.push({
            id: `lvl${cfg.level}-tray${idx}-${val}`,
            value: val,
            themeIndex: (idx + 1) % 5,
            isPreset: false,
          });
        });

        const prompt =
          playMode === 'multiplayer'
            ? `Duel ${player1Obj.name} vs ${player2Obj.name}! Masing-masing selesaikan 2 soal angka hilang!`
            : cfg.missingCount === 1
              ? `Halo ${speakerPlayer.name}! Angka berapa yang hilang di kotak kosong itu?`
              : `Halo ${speakerPlayer.name}! Yuk lengkapi ${cfg.missingCount} angka yang hilang di barisan ini!`;

        setGameType('missing');
        setCurrentLevel(cfg.level);
        setSlotCount(cfg.slotCount);
        setActiveOrder('asc');
        setExpectedSequence(expected);
        setSlots(nextSlots);
        setLockedSlots(nextLocked);
        setPresetSlots(nextPreset);
        setWrongSlots(Array(cfg.slotCount).fill(false));
        setCards(builtCards);
        setTurtleText(prompt);

        setMultiBoards({
          p1: buildSingleSideQuestionBoard('p1', player1Obj.name, cfg.level, 'missing', 1, 0, nowMs),
          p2: buildSingleSideQuestionBoard('p2', player2Obj.name, cfg.level, 'missing', 1, 0, nowMs),
        });

        setScreen('gameplay');
        speakText(prompt, false);
      } else {
        const cfg = sortLevels.find((l) => l.level === levelNum) || sortLevels[0] || SORT_LEVELS[0];
        const order: SortOrder = persisted.sortMode === 'mixed' ? cfg.defaultOrder : persisted.sortMode;
        const pool = cfg.pools[Math.floor(Math.random() * cfg.pools.length)];
        const sorted = [...pool].sort((a, b) => a - b);
        const expected = order === 'desc' ? [...sorted].reverse() : sorted;

        let s = [...pool];
        let guard = 0;
        do {
          s = shuffleArray(s);
          guard++;
        } while (guard < 15 && s.every((val, idx) => val === expected[idx]));

        const prompt =
          playMode === 'multiplayer'
            ? order === 'asc'
              ? `Duel ${player1Obj.name} vs ${player2Obj.name}! Selesaikan 2 soal urutkan dari terkecil!`
              : `Duel ${player1Obj.name} vs ${player2Obj.name}! Selesaikan 2 soal urutkan dari terbesar!`
            : order === 'asc'
              ? `Halo ${speakerPlayer.name}! Yuk, urutkan ${cfg.slotCount} angka ini dari yang terkecil!`
              : `Halo ${speakerPlayer.name}! Yuk, urutkan ${cfg.slotCount} angka ini dari yang terbesar!`;

        setGameType('sort');
        setCurrentLevel(cfg.level);
        setSlotCount(cfg.slotCount);
        setActiveOrder(order);
        setExpectedSequence(expected);
        setSlots(Array(cfg.slotCount).fill(null));
        setLockedSlots(Array(cfg.slotCount).fill(false));
        setPresetSlots(Array(cfg.slotCount).fill(false));
        setWrongSlots(Array(cfg.slotCount).fill(false));
        setCards(
          s.map((value, idx) => ({
            id: `lvl${cfg.level}-c${idx}-${value}`,
            value,
            themeIndex: idx % 5,
            isPreset: false,
          }))
        );
        setTurtleText(prompt);

        setMultiBoards({
          p1: buildSingleSideQuestionBoard('p1', player1Obj.name, cfg.level, 'sort', 1, 0, nowMs),
          p2: buildSingleSideQuestionBoard('p2', player2Obj.name, cfg.level, 'sort', 1, 0, nowMs),
        });

        setScreen('gameplay');
        speakText(prompt, false);
      }
    },
    [
      gameType,
      persisted.sortMode,
      speakText,
      currentStudent,
      playMode,
      player1Obj.name,
      player2Obj.name,
      buildSingleSideQuestionBoard,
      missingLevels,
      sortLevels,
    ]
  );

  // =========================================================================
  // LOGIKA MULTIPLAYER SPLIT-SCREEN
  // =========================================================================
  const analyzeBoardHintForSide = useCallback(
    (board: PlayerBoardState) => {
      const isAsc = activeOrder === 'asc';
      for (let i = 0; i < slotCount; i++) {
        if (board.lockedSlots[i]) continue;
        const neededValue = board.expectedSequence[i];
        const currentCardId = board.slots[i];
        const currentCard = board.cards.find((c) => c.id === currentCardId) || null;

        if (!currentCard || currentCard.value !== neededValue) {
          const targetCard = board.cards.find((c) => c.value === neededValue);
          const slotOrdinal = ordinalSlotName(i);
          const message =
            gameType === 'missing'
              ? `Kotak ${slotOrdinal} isinya angka ${neededValue}!`
              : `Taruh angka ${neededValue} (${isAsc ? 'terkecil' : 'terbesar'}) ke kotak ${slotOrdinal}!`;
          return {
            targetSlotIndex: i,
            targetCardId: targetCard ? targetCard.id : null,
            message,
          };
        }
      }
      return {
        targetSlotIndex: null,
        targetCardId: null,
        message: 'Sudah pas! Tekan CEK JAWABAN!',
      };
    },
    [activeOrder, gameType, slotCount]
  );

  const placeMultiCardIntoSlot = useCallback(
    (side: 'p1' | 'p2', cardId: string, targetSlotIndex: number) => {
      setMultiBoards((prev) => {
        if (!prev) return prev;
        const b = prev[side];
        if (b.finished || b.lockedSlots[targetSlotIndex]) return prev;

        const nextSlots = [...b.slots];
        const prevIdx = nextSlots.indexOf(cardId);
        const existing = nextSlots[targetSlotIndex];
        if (prevIdx !== -1) nextSlots[prevIdx] = existing || null;
        nextSlots[targetSlotIndex] = cardId;

        const nextWrong = [...b.wrongSlots];
        nextWrong[targetSlotIndex] = false;

        return {
          ...prev,
          [side]: {
            ...b,
            slots: nextSlots,
            wrongSlots: nextWrong,
            selectedCardId: null,
            hintTargetSlot: b.hintTargetSlot === targetSlotIndex ? null : b.hintTargetSlot,
            hintTargetCardId: b.hintTargetCardId === cardId ? null : b.hintTargetCardId,
          },
        };
      });
      playWhooshDrop();
    },
    [playWhooshDrop]
  );

  const removeMultiCardFromSlot = useCallback(
    (side: 'p1' | 'p2', slotIndex: number) => {
      setMultiBoards((prev) => {
        if (!prev) return prev;
        const b = prev[side];
        if (b.finished || b.lockedSlots[slotIndex]) return prev;
        const nextSlots = [...b.slots];
        nextSlots[slotIndex] = null;
        const nextWrong = [...b.wrongSlots];
        nextWrong[slotIndex] = false;
        return {
          ...prev,
          [side]: {
            ...b,
            slots: nextSlots,
            wrongSlots: nextWrong,
            selectedCardId: null,
          },
        };
      });
      playBubblePop(440);
    },
    [playBubblePop]
  );

  const handleMultiCardTap = (side: 'p1' | 'p2', cardObj: CardItem) => {
    if (!multiBoards || multiBoards[side].finished) return;
    playBubblePop(side === 'p1' ? 540 : 600);
    speakNumber(cardObj.value);

    const b = multiBoards[side];
    const slotIdx = b.slots.indexOf(cardObj.id);
    if (slotIdx !== -1 && !b.lockedSlots[slotIdx]) {
      removeMultiCardFromSlot(side, slotIdx);
      return;
    }

    if (b.selectedCardId === cardObj.id) {
      setMultiBoards((prev) =>
        prev ? { ...prev, [side]: { ...prev[side], selectedCardId: null } } : prev
      );
      return;
    }

    const firstEmpty = b.slots.findIndex((id, idx) => id === null && !b.lockedSlots[idx]);
    if (firstEmpty !== -1) {
      placeMultiCardIntoSlot(side, cardObj.id, firstEmpty);
    } else {
      setMultiBoards((prev) =>
        prev ? { ...prev, [side]: { ...prev[side], selectedCardId: cardObj.id } } : prev
      );
    }
  };

  const handleMultiSlotTap = (side: 'p1' | 'p2', slotIndex: number) => {
    if (!multiBoards || multiBoards[side].finished) return;
    const b = multiBoards[side];
    if (b.lockedSlots[slotIndex]) return;
    if (b.selectedCardId) {
      placeMultiCardIntoSlot(side, b.selectedCardId, slotIndex);
    } else if (b.slots[slotIndex]) {
      removeMultiCardFromSlot(side, slotIndex);
    }
  };

  const handleMultiHint = (side: 'p1' | 'p2') => {
    if (!multiBoards || multiBoards[side].finished) return;
    const hint = analyzeBoardHintForSide(multiBoards[side]);
    playBubblePop(580);
    speakText(hint.message, false);
    setMultiBoards((prev) =>
      prev
        ? {
          ...prev,
          [side]: {
            ...prev[side],
            isHintActive: true,
            turtleText: hint.message,
            hintTargetSlot: hint.targetSlotIndex,
            hintTargetCardId: hint.targetCardId,
          },
        }
        : prev
    );
  };

  const handleMultiCheckAnswer = (side: 'p1' | 'p2') => {
    if (!multiBoards || multiBoards[side].finished) return;
    const b = multiBoards[side];
    const playerObj = side === 'p1' ? player1Obj : player2Obj;
    const otherSide: 'p1' | 'p2' = side === 'p1' ? 'p2' : 'p1';
    const otherPlayerObj = side === 'p1' ? player2Obj : player1Obj;

    if (b.slots.some((id) => !id)) {
      playSoftGentleWrong();
      const msg = `Lengkapi dulu semua kotakmu ya ${playerObj.name}!`;
      speakText(msg, false);
      setMultiBoards((prev) =>
        prev
          ? {
            ...prev,
            [side]: {
              ...prev[side],
              isHintActive: true,
              turtleText: msg,
              shakeKey: prev[side].shakeKey + 1,
            },
          }
          : prev
      );
      return;
    }

    const nextAttempts = b.attempts + 1;
    let allCorrect = true;
    const nextLocked = [...b.lockedSlots];
    const nextWrong = Array(slotCount).fill(false);

    for (let i = 0; i < slotCount; i++) {
      const cardObj = b.cards.find((c) => c.id === b.slots[i]);
      if (cardObj && cardObj.value === b.expectedSequence[i]) {
        nextLocked[i] = true;
      } else {
        nextWrong[i] = true;
        allCorrect = false;
      }
    }

    if (allCorrect) {
      const questionStars = nextAttempts === 1 ? 3 : nextAttempts === 2 ? 2 : 1;
      const accumulatedStars = b.earnedStars + questionStars;

      setPlayerScores((prev) =>
        side === 'p1'
          ? { ...prev, p1: prev.p1 + questionStars }
          : { ...prev, p2: prev.p2 + questionStars }
      );

      if (b.questionIndex < MULTIPLAYER_QUESTIONS_PER_TURN) {
        playSuccessFanfare();
        speakText(`Bagus ${playerObj.name}! Lanjut soal kedua!`, false);
        const nextQuestionBoard = buildSingleSideQuestionBoard(
          side,
          playerObj.name,
          currentLevel,
          gameType,
          2,
          accumulatedStars,
          b.startTimeMs,
          b.totalAttempts + nextAttempts
        );
        setMultiBoards((prev) =>
          prev
            ? {
              ...prev,
              [side]: nextQuestionBoard,
            }
            : prev
        );
        return;
      }

      const elapsedSeconds = Math.max(1, (Date.now() - b.startTimeMs) / 1000);
      const totalAttempts = b.totalAttempts + nextAttempts;
      const missCount = Math.max(0, totalAttempts - MULTIPLAYER_QUESTIONS_PER_TURN);
      const displayFiveStars = Math.min(5, Math.max(3, Math.round((accumulatedStars / 6) * 5)));
      const maxLevels = gameType === 'missing' ? missingLevels.length : sortLevels.length;

      const prevModeStars = persisted.starsByMode[gameType] || {};
      const normalizedLevelStars = Math.min(3, Math.ceil(accumulatedStars / 2));
      const bestStars = Math.max(prevModeStars[currentLevel] || 0, normalizedLevelStars);
      const currUnlocked = persisted.unlockedLevelByMode[gameType] || 1;
      const nextUnlocked =
        currentLevel >= currUnlocked && currentLevel < maxLevels ? currentLevel + 1 : currUnlocked;
      const nowIso = new Date().toISOString();

      const progressPayload: ProgressEventPayload = {
        eventId: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        gameId: gameType === 'missing' ? 'missing-numbers' : 'number-ordering',
        studentId: playerObj.id,
        studentName: playerObj.name,
        playMode: 'multiplayer',
        level: currentLevel,
        stars: bestStars,
        timestamp: nowIso,
      };

      setPlayedByClass((prev) => {
        const curr = prev[selectedClass.id] ?? [];
        const merged = Array.from(new Set([...curr, playerObj.id]));
        return { ...prev, [selectedClass.id]: merged };
      });

      setPersisted((prev) => ({
        ...prev,
        unlockedLevelByMode: { ...prev.unlockedLevelByMode, [gameType]: Math.max(prev.unlockedLevelByMode[gameType] || 1, nextUnlocked) },
        starsByMode: {
          ...prev.starsByMode,
          [gameType]: {
            ...(prev.starsByMode[gameType] || {}),
            [currentLevel]: Math.max((prev.starsByMode[gameType] || {})[currentLevel] || 0, bestStars),
          },
        },
        pendingSyncQueue: [...prev.pendingSyncQueue, progressPayload],
      }));

      if (onProgressSync) {
        Promise.resolve(onProgressSync(progressPayload)).catch(() => { });
      }

      dispatchKioskResult(playerObj, {
        gameSlug: 'number-ordering',
        mode: 'INDIVIDUAL',
        durationSeconds: Math.max(1, Math.round(elapsedSeconds)),
        settings: {
          gameType,
          level: currentLevel,
          playMode: 'multiplayer',
        },
        players: [
          {
            studentId: playerObj.id,
            score: accumulatedStars * 10,
            correctCount: MULTIPLAYER_QUESTIONS_PER_TURN,
            missCount,
            details: {
              gameType,
              level: currentLevel,
              stars: displayFiveStars,
              bestStars,
              attempts: totalAttempts,
              playMode: 'multiplayer',
              timestamp: nowIso,
            },
          },
        ],
      });

      const otherBoardAlreadyDone = multiBoards[otherSide].finished;

      setMultiBoards((prev) =>
        prev
          ? {
            ...prev,
            [side]: {
              ...prev[side],
              attempts: nextAttempts,
              lockedSlots: nextLocked,
              wrongSlots: nextWrong,
              finished: true,
              earnedStars: displayFiveStars,
              elapsedSeconds,
              turtleText: `Selesai 2 Soal - ${elapsedSeconds.toFixed(1)} dtk`,
            },
          }
          : prev
      );

      playSuccessFanfare();

      if (otherBoardAlreadyDone) {
        const p1FinalStars = side === 'p1' ? displayFiveStars : multiBoards.p1.earnedStars;
        const p2FinalStars = side === 'p2' ? displayFiveStars : multiBoards.p2.earnedStars;
        const p1FinalSec = side === 'p1' ? elapsedSeconds : multiBoards.p1.elapsedSeconds;
        const p2FinalSec = side === 'p2' ? elapsedSeconds : multiBoards.p2.elapsedSeconds;

        speakText(
          `Hebat sekali ${player1Obj.name} dan ${player2Obj.name}! Keduanya sudah menyelesaikan 2 soal!`,
          false
        );

        window.setTimeout(() => {
          setMultiRoundDoneModal({
            p1Stars: p1FinalStars,
            p2Stars: p2FinalStars,
            p1Seconds: p1FinalSec,
            p2Seconds: p2FinalSec,
          });
        }, 650);
      } else {
        speakText(
          `Hebat sekali ${playerObj.name}! Kamu selesai 2 soal! Sekarang kita tunggu ${otherPlayerObj.name} ya!`,
          false
        );
      }
    } else {
      playSoftGentleWrong();
      const updatedBoard: PlayerBoardState = {
        ...b,
        attempts: nextAttempts,
        lockedSlots: nextLocked,
        wrongSlots: nextWrong,
      };
      const hint = analyzeBoardHintForSide(updatedBoard);
      speakText(hint.message, false);
      setMultiBoards((prev) =>
        prev
          ? {
            ...prev,
            [side]: {
              ...updatedBoard,
              isHintActive: true,
              turtleText: hint.message,
              hintTargetSlot: hint.targetSlotIndex,
              hintTargetCardId: hint.targetCardId,
              shakeKey: prev[side].shakeKey + 1,
            },
          }
          : prev
      );
    }
  };

  const findMultiSlotAtPoint = (side: 'p1' | 'p2', clientX: number, clientY: number): number | null => {
    const arr = multiSlotRefs.current[side];
    for (let i = 0; i < arr.length; i++) {
      const el = arr[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        return i;
      }
    }
    return null;
  };

  const handleMultiPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    side: 'p1' | 'p2',
    cardObj: CardItem
  ) => {
    if (e.button !== undefined && e.button !== 0) return;
    if (!multiBoards || multiBoards[side].finished) return;
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    multiDragMetaRef.current = {
      side,
      card: cardObj,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      hasMoved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleMultiPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = multiDragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    const dx = e.clientX - meta.startX;
    const dy = e.clientY - meta.startY;

    if (!meta.hasMoved && Math.hypot(dx, dy) > 8) {
      meta.hasMoved = true;
      playBubblePop(520);
      speakNumber(meta.card.value);
    }

    if (meta.hasMoved && multiBoards) {
      const hoverIdx = findMultiSlotAtPoint(meta.side, e.clientX, e.clientY);
      const validHover =
        hoverIdx !== null && !multiBoards[meta.side].lockedSlots[hoverIdx] ? hoverIdx : null;
      setMultiDragging({
        side: meta.side,
        card: meta.card,
        x: e.clientX - meta.offsetX,
        y: e.clientY - meta.offsetY,
        w: meta.width,
        h: meta.height,
        hoverSlot: validHover,
      });
    }
  };

  const handleMultiPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = multiDragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    multiDragMetaRef.current = null;
    setMultiDragging(null);

    if (!meta.hasMoved) {
      handleMultiCardTap(meta.side, meta.card);
      return;
    }

    if (!multiBoards) return;
    const targetSlot = findMultiSlotAtPoint(meta.side, e.clientX, e.clientY);
    if (targetSlot !== null && !multiBoards[meta.side].lockedSlots[targetSlot]) {
      placeMultiCardIntoSlot(meta.side, meta.card.id, targetSlot);
    } else {
      const currentSlot = multiBoards[meta.side].slots.indexOf(meta.card.id);
      if (currentSlot !== -1 && !multiBoards[meta.side].lockedSlots[currentSlot]) {
        removeMultiCardFromSlot(meta.side, currentSlot);
      }
    }
  };

  const analyzeNextHint = useCallback(
    (currSlots: (string | null)[], currLocked: boolean[]) => {
      const isAsc = activeOrder === 'asc';
      for (let i = 0; i < slotCount; i++) {
        if (currLocked[i]) continue;
        const neededValue = expectedSequence[i];
        const currentCardId = currSlots[i];
        const currentCard = cards.find((c) => c.id === currentCardId) || null;

        if (!currentCard || currentCard.value !== neededValue) {
          const targetCard = cards.find((c) => c.value === neededValue);
          const slotOrdinal = ordinalSlotName(i);

          if (gameType === 'missing') {
            const prevVal = i > 0 ? expectedSequence[i - 1] : null;
            const nextVal = i < slotCount - 1 ? expectedSequence[i + 1] : null;
            let clue = '';
            if (prevVal !== null && nextVal !== null) {
              clue = `Di antara angka ${prevVal} dan ${nextVal} adalah angka ${neededValue}!`;
            } else if (prevVal !== null) {
              clue = `Setelah angka ${prevVal} adalah angka ${neededValue}!`;
            } else if (nextVal !== null) {
              clue = `Sebelum angka ${nextVal} adalah angka ${neededValue}!`;
            } else {
              clue = `Kotak ${slotOrdinal} isinya angka ${neededValue}!`;
            }

            const message = !currentCard
              ? `${clue} Yuk taruh kartu ${neededValue} ke kotak ${slotOrdinal}!`
              : `Hampir pas! ${clue} Ganti angka ${currentCard.value} dengan ${neededValue} ya!`;

            return { targetSlotIndex: i, targetCardId: targetCard ? targetCard.id : null, message };
          }

          const relationWord = isAsc ? 'paling kecil' : 'paling besar';
          const compareWord = isAsc ? 'lebih kecil dari' : 'lebih besar dari';
          const message = !currentCard
            ? `Yuk isi kotak ${slotOrdinal}! Cari angka ${neededValue} yang ${relationWord}, lalu taruh di kotak ke-${i + 1}!`
            : `Hampir benar! Lihat kotak ke-${i + 1}, angka ${neededValue} ${compareWord} ${currentCard.value}. Pindah angka ${neededValue} ke kotak ${slotOrdinal}!`;

          return { targetSlotIndex: i, targetCardId: targetCard ? targetCard.id : null, message };
        }
      }

      return {
        targetSlotIndex: null,
        targetCardId: null,
        message: 'Semua kotak sudah pas! Ayo tekan tombol CEK JAWABAN!',
      };
    },
    [activeOrder, cards, expectedSequence, gameType, slotCount]
  );

  const placeCardIntoSlot = useCallback(
    (cardId: string, targetSlotIndex: number) => {
      if (lockedSlots[targetSlotIndex]) return;

      setSlots((prev) => {
        const next = [...prev];
        const prevIdx = next.indexOf(cardId);
        const existingInTarget = next[targetSlotIndex];
        if (prevIdx !== -1) {
          next[prevIdx] = existingInTarget || null;
        }
        next[targetSlotIndex] = cardId;
        return next;
      });

      setWrongSlots((prev) => {
        const next = [...prev];
        next[targetSlotIndex] = false;
        return next;
      });

      setSelectedCardId(null);
      if (hintTargetSlot === targetSlotIndex || hintTargetCardId === cardId) {
        setHintTargetSlot(null);
        setHintTargetCardId(null);
      }
      playWhooshDrop();
    },
    [lockedSlots, hintTargetSlot, hintTargetCardId, playWhooshDrop]
  );

  const removeCardFromSlot = useCallback(
    (slotIndex: number) => {
      if (lockedSlots[slotIndex]) return;
      setSlots((prev) => {
        const next = [...prev];
        next[slotIndex] = null;
        return next;
      });
      setWrongSlots((prev) => {
        const next = [...prev];
        next[slotIndex] = false;
        return next;
      });
      setSelectedCardId(null);
      playBubblePop(440);
    },
    [lockedSlots, playBubblePop]
  );

  const handleCardTap = useCallback(
    (cardObj: CardItem) => {
      playBubblePop(560);
      speakNumber(cardObj.value);

      const slotIndex = slots.indexOf(cardObj.id);
      if (slotIndex !== -1 && !lockedSlots[slotIndex]) {
        removeCardFromSlot(slotIndex);
        return;
      }

      if (selectedCardId === cardObj.id) {
        setSelectedCardId(null);
        return;
      }

      const firstEmptyUnlocked = slots.findIndex((id, idx) => id === null && !lockedSlots[idx]);
      if (firstEmptyUnlocked !== -1) {
        placeCardIntoSlot(cardObj.id, firstEmptyUnlocked);
      } else {
        setSelectedCardId(cardObj.id);
      }
    },
    [slots, lockedSlots, selectedCardId, playBubblePop, speakNumber, removeCardFromSlot, placeCardIntoSlot]
  );

  const handleSlotTap = (slotIndex: number) => {
    if (lockedSlots[slotIndex]) return;
    if (selectedCardId) {
      placeCardIntoSlot(selectedCardId, slotIndex);
      return;
    }
    if (slots[slotIndex]) {
      removeCardFromSlot(slotIndex);
    }
  };

  const handleTriggerHint = () => {
    const hint = analyzeNextHint(slots, lockedSlots);
    setIsHintActive(true);
    setTurtleText(hint.message);
    setHintTargetSlot(hint.targetSlotIndex);
    setHintTargetCardId(hint.targetCardId);
    playBubblePop(580);
    speakText(hint.message, false);
  };

  const handleCheckAnswer = () => {
    if (slots.some((id) => !id)) {
      playSoftGentleWrong();
      const msg =
        gameType === 'missing'
          ? 'Lengkapi dulu semua kotak yang kosong ya teman!'
          : `Isi semua ${slotCount} kotak slot dulu ya teman!`;
      setIsHintActive(true);
      setTurtleText(msg);
      speakText(msg, false);
      setBoardShakeKey((k) => k + 1);
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    let allCorrect = true;
    const nextLocked = [...lockedSlots];
    const nextWrong = Array(slotCount).fill(false);

    for (let i = 0; i < slotCount; i++) {
      const cardObj = cards.find((c) => c.id === slots[i]);
      if (cardObj && cardObj.value === expectedSequence[i]) {
        nextLocked[i] = true;
      } else {
        nextWrong[i] = true;
        allCorrect = false;
      }
    }

    setLockedSlots(nextLocked);
    setWrongSlots(nextWrong);

    if (allCorrect) {
      const earnedStars = nextAttempts === 1 ? 3 : nextAttempts === 2 ? 2 : 1;
      const maxLevels = gameType === 'missing' ? missingLevels.length : sortLevels.length;
      const elapsedSeconds =
        roundStartTimeRef.current > 0
          ? Math.max(1, Math.round((Date.now() - roundStartTimeRef.current) / 1000))
          : 1;
      const prevModeStars = persisted.starsByMode[gameType] || {};
      const bestStars = Math.max(prevModeStars[currentLevel] || 0, earnedStars);
      const currUnlocked = persisted.unlockedLevelByMode[gameType] || 1;
      const nextUnlocked =
        currentLevel >= currUnlocked && currentLevel < maxLevels ? currentLevel + 1 : currUnlocked;
      const nowIso = new Date().toISOString();

      const progressPayload: ProgressEventPayload = {
        eventId: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        gameId: gameType === 'missing' ? 'missing-numbers' : 'number-ordering',
        studentId: currentStudent.id,
        studentName: currentStudent.name,
        playMode,
        level: currentLevel,
        stars: bestStars,
        timestamp: nowIso,
      };

      setPlayerScores((prev) =>
        activePlayerTurn === 1
          ? { ...prev, p1: prev.p1 + earnedStars }
          : { ...prev, p2: prev.p2 + earnedStars }
      );

      setPlayedByClass((prev) => {
        const curr = prev[selectedClass.id] ?? [];
        return {
          ...prev,
          [selectedClass.id]: curr.includes(currentStudent.id) ? curr : [...curr, currentStudent.id],
        };
      });

      setPersisted((prev) => ({
        ...prev,
        unlockedLevelByMode: { ...prev.unlockedLevelByMode, [gameType]: Math.max(prev.unlockedLevelByMode[gameType] || 1, nextUnlocked) },
        starsByMode: {
          ...prev.starsByMode,
          [gameType]: {
            ...(prev.starsByMode[gameType] || {}),
            [currentLevel]: Math.max((prev.starsByMode[gameType] || {})[currentLevel] || 0, bestStars),
          },
        },
        pendingSyncQueue: [...prev.pendingSyncQueue, progressPayload],
      }));

      if (onProgressSync) {
        Promise.resolve(onProgressSync(progressPayload)).catch(() => { });
      }

      dispatchKioskResult(currentStudent, {
        gameSlug: 'number-ordering',
        mode: 'INDIVIDUAL',
        durationSeconds: elapsedSeconds,
        settings: {
          gameType,
          level: currentLevel,
          playMode,
        },
        players: [
          {
            studentId: currentStudent.id,
            score: earnedStars * 10,
            correctCount: 1,
            missCount: Math.max(0, nextAttempts - 1),
            details: {
              gameType,
              level: currentLevel,
              stars: earnedStars,
              bestStars,
              attempts: nextAttempts,
              playMode,
              timestamp: nowIso,
            },
          },
        ],
      });

      playSuccessFanfare();
      speakText(`Hore! Hebat sekali ${currentStudent.name}! Kamu berhasil menyelesaikan level ini!`, false);
      setCompleteStars(earnedStars);
    } else {
      playSoftGentleWrong();
      const hint = analyzeNextHint(slots, nextLocked);
      setIsHintActive(true);
      setTurtleText(hint.message);
      setHintTargetSlot(hint.targetSlotIndex);
      setHintTargetCardId(hint.targetCardId);
      setBoardShakeKey((k) => k + 1);
      speakText(hint.message, false);
    }
  };

  // Pointer Drag Handlers Individu
  const findSlotAtPoint = (clientX: number, clientY: number): number | null => {
    for (let i = 0; i < slotRefs.current.length; i++) {
      const el = slotRefs.current[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        return i;
      }
    }
    return null;
  };

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>, cardObj: CardItem) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    dragMetaRef.current = {
      card: cardObj,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      hasMoved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    const dx = e.clientX - meta.startX;
    const dy = e.clientY - meta.startY;

    if (!meta.hasMoved && Math.hypot(dx, dy) > 8) {
      meta.hasMoved = true;
      setDraggingCardId(meta.card.id);
      playBubblePop(520);
      speakNumber(meta.card.value);
    }

    if (meta.hasMoved) {
      setDragGhostPos({
        x: e.clientX - meta.offsetX,
        y: e.clientY - meta.offsetY,
        w: meta.width,
        h: meta.height,
      });
      const hoverIdx = findSlotAtPoint(e.clientX, e.clientY);
      setDragOverSlot(hoverIdx !== null && !lockedSlots[hoverIdx] ? hoverIdx : null);
    }
  };

  const handleCardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    dragMetaRef.current = null;
    setDraggingCardId(null);
    setDragGhostPos(null);
    setDragOverSlot(null);

    if (!meta.hasMoved) {
      handleCardTap(meta.card);
      return;
    }

    const targetSlot = findSlotAtPoint(e.clientX, e.clientY);
    if (targetSlot !== null && !lockedSlots[targetSlot]) {
      placeCardIntoSlot(meta.card.id, targetSlot);
    } else {
      const currentSlot = slots.indexOf(meta.card.id);
      if (currentSlot !== -1 && !lockedSlots[currentSlot]) {
        removeCardFromSlot(currentSlot);
      }
    }
  };

  const renderCardContent = (
    cardObj: CardItem,
    isFloating: boolean,
    floatIndex: number,
    compact = false
  ) => {
    const svgUrl = mergedAssets.audio.numberCard(cardObj.value);
    const theme = CARD_COLOR_THEMES[(cardObj.value - 1) % CARD_COLOR_THEMES.length];
    const fontSizeClass = compact
      ? cardObj.value >= 10
        ? 'text-3xl sm:text-4xl md:text-5xl'
        : 'text-4xl sm:text-5xl md:text-6xl'
      : cardObj.value >= 10
        ? 'text-4xl sm:text-5xl md:text-6xl'
        : 'text-5xl sm:text-6xl md:text-7xl';

    return (
      <div
        className={`w-full h-full rounded-[18px] bg-gradient-to-b ${theme.bg} border-[3.5px] ${theme.border} ${theme.shadow} flex items-center justify-center relative overflow-hidden ${isFloating ? 'no-card-float' : ''
          }`}
        style={isFloating ? { animationDelay: `${(floatIndex * 0.28).toFixed(2)}s` } : undefined}
      >
        <img
          src={svgUrl}
          alt={`Angka ${cardObj.value}`}
          draggable={false}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            const fallbackEl = e.currentTarget.nextElementSibling as HTMLElement | null;
            if (fallbackEl) fallbackEl.style.display = 'inline';
          }}
          className="w-full h-full object-contain pointer-events-none select-none z-10"
        />
        <span
          style={{
            display: 'none',
            color: theme.digit,
            WebkitTextStroke: '3.5px #ffffff',
            paintOrder: 'stroke fill',
            textShadow: `0 4px 0 ${theme.digitShadow}`,
          }}
          className={`font-edu-display font-bold ${fontSizeClass} leading-none pointer-events-none`}
        >
          {cardObj.value}
        </span>
      </div>
    );
  };

  const placedIds = new Set(slots.filter(Boolean) as string[]);
  const unplacedCards = cards.filter((c) => !placedIds.has(c.id));
  const draggingCardObj = draggingCardId ? cards.find((c) => c.id === draggingCardId) || null : null;
  const activeLevelCfg =
    gameType === 'missing'
      ? missingLevels.find((l) => l.level === currentLevel) || missingLevels[0] || MISSING_LEVELS[0]
      : sortLevels.find((l) => l.level === currentLevel) || sortLevels[0] || SORT_LEVELS[0];

  const isVolumeActive = persisted.soundEnabled && persisted.volumePercent > 0;

  return (
    <div className="fixed inset-0 z-40 h-screen w-screen flex flex-col justify-between select-none overflow-hidden bg-[#0077b6] text-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Nunito:wght@700;800;900&display=swap');
        .font-edu-body {
          font-family: 'Nunito', sans-serif;
        }
        .font-edu-display {
          font-family: 'Fredoka', 'Nunito', sans-serif;
        }
        @keyframes noCardFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        .no-card-float {
          animation: noCardFloat 2.3s ease-in-out infinite;
        }
        @keyframes noBubbleFloat {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-8px) scale(1.02); }
        }
        .no-bubble-float {
          animation: noBubbleFloat 3.1s ease-in-out infinite;
        }
        @keyframes noBubblePop {
          0% { transform: scale(1); opacity: 1; }
          45% { transform: scale(1.22); opacity: 0.9; }
          100% { transform: scale(1.42); opacity: 0; }
        }
        .no-bubble-pop {
          animation: noBubblePop 0.25s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes noTurtleFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-5px) rotate(1.5deg); }
        }
        .no-turtle-idle {
          animation: noTurtleFloat 3.2s ease-in-out infinite;
        }
        @keyframes noHintPulse {
          0%, 100% { transform: scale(1); box-shadow: 0 6px 0 #ffa000, 0 0 0 0 rgba(255, 213, 79, 0.75); }
          50% { transform: scale(1.045); box-shadow: 0 6px 0 #ffa000, 0 0 0 9px rgba(255, 213, 79, 0); }
        }
        .no-hint-pulse {
          animation: noHintPulse 1.15s ease-in-out infinite !important;
          border-color: #ffb300 !important;
        }
        @keyframes noGentleShake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-7px); }
          40% { transform: translateX(7px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
        .no-shake {
          animation: noGentleShake 0.42s ease-in-out;
        }
      `}</style>

      {/* =====================================================================
          LATAR BAWAH LAUT EDUPLAY (bg-1.webp + FALLBACK TERUMBU KARANG)
          ===================================================================== */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden font-edu-body" aria-hidden="true">
        <img
          src={mergedAssets.background}
          alt=""
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="w-full h-full object-cover"
        />
        <svg className="w-full h-full object-cover" viewBox="0 0 1440 900" preserveAspectRatio="none">
          <defs>
            <linearGradient id="oceanDeepBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#35c3ff" />
              <stop offset="48%" stopColor="#0f9be0" />
              <stop offset="100%" stopColor="#00649e" />
            </linearGradient>
            <linearGradient id="sunRayEdu" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="sandEdu" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e5c88c" />
              <stop offset="100%" stopColor="#c7a158" />
            </linearGradient>
          </defs>
          <rect width="1440" height="900" fill="url(#oceanDeepBg)" />
          <polygon points="560,0 670,0 440,780 140,780" fill="url(#sunRayEdu)" />
          <polygon points="710,0 820,0 1010,780 680,780" fill="url(#sunRayEdu)" />
          <polygon points="860,0 950,0 1380,780 1120,780" fill="url(#sunRayEdu)" />

          <g opacity="0.2" fill="#003d66">
            <ellipse cx="960" cy="240" rx="14" ry="7" />
            <polygon points="944,240 936,233 936,247" />
            <ellipse cx="995" cy="262" rx="11" ry="5.5" />
            <polygon points="982,262 975,256 975,268" />
            <ellipse cx="940" cy="276" rx="12" ry="6" />
            <polygon points="926,276 919,270 919,282" />
          </g>

          <path d="M0 785 Q380 755 760 790 T1440 780 L1440 900 L0 900 Z" fill="url(#sandEdu)" />

          <path d="M40 830 C18 750, 56 680, 32 610" stroke="#7cb342" strokeWidth="18" strokeLinecap="round" fill="none" opacity="0.85" />
          <path d="M84 845 C68 780, 102 720, 82 655" stroke="#8bc34a" strokeWidth="15" strokeLinecap="round" fill="none" opacity="0.85" />
          <ellipse cx="145" cy="835" rx="78" ry="42" fill="#31477a" />
          <path d="M120 795 Q110 745 128 718" stroke="#f06292" strokeWidth="12" strokeLinecap="round" fill="none" />
          <path d="M148 795 Q154 740 172 715" stroke="#ec407a" strokeWidth="12" strokeLinecap="round" fill="none" />
          <path d="M174 802 Q188 762 204 745" stroke="#f48fb1" strokeWidth="10" strokeLinecap="round" fill="none" />

          <ellipse cx="1310" cy="835" rx="95" ry="48" fill="#1e355e" />
          <path d="M1290 790 Q1278 732 1296 700" stroke="#ba68c8" strokeWidth="13" strokeLinecap="round" fill="none" />
          <path d="M1325 788 Q1332 725 1352 695" stroke="#ab47bc" strokeWidth="13" strokeLinecap="round" fill="none" />
          <path d="M1356 798 Q1374 752 1392 732" stroke="#ce93d8" strokeWidth="11" strokeLinecap="round" fill="none" />
        </svg>
      </div>

      {/* =====================================================================
          HEADER NAVIGASI SERAGAM
          ===================================================================== */}
      <header
        className={`relative z-20 w-full ${screen === 'gameplay' && playMode === 'multiplayer'
          ? 'px-2 sm:px-3 pt-1.5 pb-0.5'
          : 'max-w-[1540px] mx-auto px-3 sm:px-6 pt-3 sm:pt-4 pb-1'
          } flex items-center justify-between gap-2 font-edu-body shrink-0`}
      >
        {/* Kiri: Tombol Home & Back */}
        <div className="flex items-center gap-3">
          <BubbleAssetButton
            assetSrc={mergedAssets.icons.home}
            alt="Home"
            title="Home"
            onClick={() => {
              playBubblePop(460);
              stopSpeech();
              setShowExitConfirmModal(true);
            }}
            fallbackSvg={
              <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-md">
                <defs>
                  <radialGradient id="bGlassHome" cx="35%" cy="28%" r="70%">
                    <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.95" />
                    <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.75" />
                    <stop offset="88%" stopColor="#0284c7" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#bae6fd" stopOpacity="1" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#bGlassHome)" stroke="#e0f2fe" strokeWidth="2.5" />
                <ellipse cx="32" cy="26" rx="13" ry="6.5" transform="rotate(-32 32 26)" fill="#ffffff" fillOpacity="0.72" />
                <path d="M29 48 L48 31 L67 48 H61 V65 H52 V54 H44 V65 H35 V48 Z" fill="#ffffff" stroke="#0369a1" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            }
          />

          <BubbleAssetButton
            assetSrc={mergedAssets.icons.back}
            alt="Back"
            title="Back"
            onClick={() => {
              playBubblePop(460);
              stopSpeech();
              if (screen === 'gameplay') setScreen('levels');
              else if (screen === 'levels') setScreen('students');
              else if (screen === 'students') setScreen('classPick');
              else if (screen === 'classPick') setScreen('modes');
              else if (screen === 'modes') setScreen('playmode');
              else setShowExitConfirmModal(true);
            }}
            fallbackSvg={
              <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-md">
                <defs>
                  <radialGradient id="bGlassBack" cx="35%" cy="28%" r="70%">
                    <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.95" />
                    <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.75" />
                    <stop offset="88%" stopColor="#0284c7" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#bae6fd" stopOpacity="1" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#bGlassBack)" stroke="#e0f2fe" strokeWidth="2.5" />
                <ellipse cx="32" cy="26" rx="13" ry="6.5" transform="rotate(-32 32 26)" fill="#ffffff" fillOpacity="0.72" />
                <path d="M46 34 L31 46 L46 58 V50 H55 Q62 50 62 57 V62 Q67 56 67 49 Q67 42 56 42 H46 Z" fill="#ffffff" stroke="#0369a1" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            }
          />
        </div>

        {/* Tengah: Kapsul Judul NUMBER ORDERING */}
        <div className="flex flex-col items-center gap-1">
          <div
            className={`bg-[#08263e]/90 border-2 border-[#38bdf8]/40 rounded-full ${screen === 'gameplay' && playMode === 'multiplayer'
              ? 'px-6 sm:px-9 py-1'
              : 'px-7 sm:px-11 py-1.5 sm:py-2'
              } text-center shadow-[0_8px_20px_rgba(3,22,40,0.45)]`}
          >
            <h1
              className={`font-edu-display font-bold ${screen === 'gameplay' && playMode === 'multiplayer'
                ? 'text-lg sm:text-2xl'
                : 'text-xl sm:text-3xl'
                } tracking-wide text-white leading-tight`}
            >
              NUMBER ORDERING
            </h1>
          </div>

          {screen === 'gameplay' && (
            <div className="inline-flex items-center gap-2 bg-[#08263e]/90 border border-[#38bdf8]/40 rounded-full px-4 py-0.5 text-xs sm:text-sm font-extrabold shadow">
              <span className="text-[#facc15]">{activeLevelCfg.label}</span>
              <span className="text-slate-400">•</span>
              <span className="text-[#67e8f9]">
                {playMode === 'multiplayer'
                  ? `${player1Obj.name} vs ${player2Obj.name}`
                  : currentStudent.name}
              </span>
            </div>
          )}
        </div>

        {/* Kanan: Tombol Sound, Settings, Person */}
        <div className="flex items-center gap-3">
          <BubbleAssetButton
            assetSrc={isVolumeActive ? mergedAssets.icons.soundOn : mergedAssets.icons.soundOff}
            alt="Sound"
            title={isVolumeActive ? 'Matikan Suara' : 'Nyalakan Suara'}
            onClick={() => {
              const nextVal = !isVolumeActive;
              setPersisted((prev) => ({
                ...prev,
                soundEnabled: nextVal,
                volumePercent: nextVal && prev.volumePercent === 0 ? 70 : prev.volumePercent,
              }));
              if (nextVal) playBubblePop(600);
              else stopSpeech();
            }}
            fallbackSvg={
              <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-md">
                <defs>
                  <radialGradient id="bGlassSound" cx="35%" cy="28%" r="70%">
                    <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.95" />
                    <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.75" />
                    <stop offset="88%" stopColor="#0284c7" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#bae6fd" stopOpacity="1" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#bGlassSound)" stroke="#e0f2fe" strokeWidth="2.5" />
                <ellipse cx="32" cy="26" rx="13" ry="6.5" transform="rotate(-32 32 26)" fill="#ffffff" fillOpacity="0.72" />
                <path d="M31 42 H39 L49 33 V63 L39 54 H31 Z" fill="#ffffff" stroke="#0369a1" strokeWidth="1.5" strokeLinejoin="round" />
                {isVolumeActive ? (
                  <>
                    <path d="M55 41 A10 10 0 0 1 55 55" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
                    <path d="M60 36 A17 17 0 0 1 60 60" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
                  </>
                ) : (
                  <path d="M55 42 L65 54 M65 42 L55 54" fill="none" stroke="#fda4af" strokeWidth="4" strokeLinecap="round" />
                )}
              </svg>
            }
          />

          <BubbleAssetButton
            assetSrc={mergedAssets.icons.settings}
            alt="Settings"
            title="Pengaturan"
            onClick={() => {
              playBubblePop(540);
              setShowSettingsModal(true);
            }}
            fallbackSvg={
              <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-md">
                <defs>
                  <radialGradient id="bGlassGear" cx="35%" cy="28%" r="70%">
                    <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.95" />
                    <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.75" />
                    <stop offset="88%" stopColor="#0284c7" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#bae6fd" stopOpacity="1" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#bGlassGear)" stroke="#e0f2fe" strokeWidth="2.5" />
                <ellipse cx="32" cy="26" rx="13" ry="6.5" transform="rotate(-32 32 26)" fill="#ffffff" fillOpacity="0.72" />
                <circle cx="48" cy="48" r="11" fill="none" stroke="#ffffff" strokeWidth="6" />
                <path d="M48 31 V35 M48 61 V65 M31 48 H35 M61 48 H65 M36 36 L39 39 M57 57 L60 60 M60 36 L57 39 M39 57 L36 60" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
              </svg>
            }
          />

          <BubbleAssetButton
            assetSrc={mergedAssets.icons.studentList}
            alt="Daftar Murid"
            title="Daftar Murid"
            badgeText={`${playedStudentIds.length}/${students.length}`}
            onClick={() => {
              playBubblePop(580);
              setShowRosterModal(true);
            }}
            fallbackSvg={
              <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-md">
                <defs>
                  <radialGradient id="bGlassUser" cx="35%" cy="28%" r="70%">
                    <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.95" />
                    <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.75" />
                    <stop offset="88%" stopColor="#0284c7" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#bae6fd" stopOpacity="1" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#bGlassUser)" stroke="#e0f2fe" strokeWidth="2.5" />
                <ellipse cx="32" cy="26" rx="13" ry="6.5" transform="rotate(-32 32 26)" fill="#ffffff" fillOpacity="0.72" />
                <circle cx="48" cy="39" r="8" fill="#ffffff" stroke="#0369a1" strokeWidth="1.5" />
                <path d="M34 62 C34 52, 62 52, 62 62 Z" fill="#ffffff" stroke="#0369a1" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            }
          />
        </div>
      </header>

      {/* =====================================================================
          AREA KONTEN UTAMA (PAS 1 LAYAR PENUH IFP)
          ===================================================================== */}
      <main
        className={`relative z-10 flex-1 w-full ${screen === 'gameplay' && playMode === 'multiplayer'
          ? 'px-2 sm:px-3 py-1'
          : 'max-w-[1380px] mx-auto px-4 sm:px-8 py-1.5 sm:py-2'
          } flex flex-col justify-center min-h-0 font-edu-body`}
      >
        {/* 1. PILIH MODE PEMAIN (GELEMBUNG LAUT MELETUS) */}
        {screen === 'playmode' && (
          <section className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center py-4">
            <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14">
              <OceanPopBubbleButton
                label="Individu"
                floatDelay="0s"
                accentGradient="bg-gradient-to-b from-[#22d3ee] to-[#0284c7]"
                onClick={() => {
                  setPlayMode('individual');
                  playBubblePop(580);
                  setScreen('modes');
                }}
                icon={
                  <svg className="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                }
              />

              <OceanPopBubbleButton
                label="Multiplayer"
                floatDelay="0.6s"
                accentGradient="bg-gradient-to-b from-[#facc15] to-[#eab308]"
                onClick={() => {
                  setPlayMode('multiplayer');
                  setMultiPickingSlot(1);
                  playBubblePop(620);
                  setScreen('modes');
                }}
                icon={
                  <svg className="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                }
              />
            </div>
          </section>
        )}

        {/* 2. PILIH JENIS PERMAINAN (2 LOGO MENU UTAMA: SUSUN ANGKA & ANGKA HILANG) */}
        {screen === 'modes' && (
          <section className="w-full max-w-6xl mx-auto flex flex-col items-center justify-center text-center py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10 w-full max-w-5xl px-2">
              {/* Logo Menu 1: Susun Angka */}
              <button
                type="button"
                onClick={() => {
                  setGameType('sort');
                  playBubblePop(580);
                  setScreen('classPick');
                }}
                aria-label="Susun Angka"
                className="group relative flex items-center justify-center p-2 transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer select-none focus:outline-none"
              >
                <img
                  src={ASSET_PATHS.logoSusunAngka}
                  alt="Susun Angka"
                  draggable={false}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fb = e.currentTarget.nextElementSibling as HTMLElement | null;
                    if (fb) fb.style.display = 'flex';
                  }}
                  className="w-full max-w-[440px] sm:max-w-[480px] h-auto object-contain mix-blend-screen drop-shadow-[0_14px_24px_rgba(3,22,40,0.45)] pointer-events-none"
                />
                <div style={{ display: 'none' }} className="w-full max-w-[440px] flex-col items-center">
                  <svg viewBox="0 0 460 320" className="w-full h-auto drop-shadow-[0_14px_24px_rgba(3,22,40,0.45)]">
                    <rect x="92" y="54" width="88" height="92" rx="20" transform="rotate(-10 136 100)" fill="#ff8a00" stroke="#4a1d05" strokeWidth="6" />
                    <text x="134" y="114" textAnchor="middle" transform="rotate(-10 136 100)" fill="#ffffff" stroke="#4a1d05" strokeWidth="4" paintOrder="stroke" fontSize="52" fontWeight="900" fontFamily="Fredoka, sans-serif">3</text>
                    <rect x="184" y="34" width="92" height="104" rx="20" fill="#a855f7" stroke="#2e1065" strokeWidth="6" />
                    <text x="230" y="102" textAnchor="middle" fill="#ffffff" stroke="#2e1065" strokeWidth="4" paintOrder="stroke" fontSize="58" fontWeight="900" fontFamily="Fredoka, sans-serif">1</text>
                    <rect x="280" y="58" width="88" height="92" rx="20" transform="rotate(9 324 104)" fill="#facc15" stroke="#713f12" strokeWidth="6" />
                    <text x="324" y="118" textAnchor="middle" transform="rotate(9 324 104)" fill="#ffffff" stroke="#713f12" strokeWidth="4" paintOrder="stroke" fontSize="52" fontWeight="900" fontFamily="Fredoka, sans-serif">2</text>
                    <path d="M56 130 Q230 165 404 130 L372 222 Q230 245 88 222 Z" fill="#ffffff" stroke="#1e293b" strokeWidth="6" strokeLinejoin="round" />
                    <path d="M56 130 Q230 165 404 130 L396 154 Q230 186 64 154 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="5" />
                    <circle cx="352" cy="192" r="30" fill="#ffffff" stroke="#7f1d1d" strokeWidth="5" />
                    <circle cx="352" cy="192" r="13" fill="#0ea5e9" stroke="#7f1d1d" strokeWidth="4" />
                    <path d="M24 218 Q130 192 230 218 T436 218 L420 246 L40 246 Z" fill="#38bdf8" />
                    <rect x="44" y="226" width="372" height="72" rx="34" fill="#f59e0b" stroke="#78350f" strokeWidth="6" />
                    <text x="230" y="274" textAnchor="middle" fill="#ffffff" stroke="#1e1b4b" strokeWidth="7" paintOrder="stroke" fontSize="42" fontWeight="900" fontFamily="Fredoka, sans-serif">Susun Angka</text>
                  </svg>
                </div>
              </button>

              {/* Logo Menu 2: Angka Hilang */}
              <button
                type="button"
                onClick={() => {
                  setGameType('missing');
                  playBubblePop(620);
                  setScreen('classPick');
                }}
                aria-label="Angka Hilang"
                className="group relative flex items-center justify-center p-2 transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer select-none focus:outline-none"
              >
                <img
                  src={ASSET_PATHS.logoAngkaHilang}
                  alt="Angka Hilang"
                  draggable={false}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fb = e.currentTarget.nextElementSibling as HTMLElement | null;
                    if (fb) fb.style.display = 'flex';
                  }}
                  className="w-full max-w-[440px] sm:max-w-[480px] h-auto object-contain mix-blend-screen drop-shadow-[0_14px_24px_rgba(3,22,40,0.45)] pointer-events-none"
                />
                <div style={{ display: 'none' }} className="w-full max-w-[440px] flex-col items-center">
                  <svg viewBox="0 0 460 320" className="w-full h-auto drop-shadow-[0_14px_24px_rgba(3,22,40,0.45)]">
                    <rect x="115" y="24" width="230" height="84" rx="24" fill="#b45309" stroke="#451a03" strokeWidth="6" />
                    <rect x="108" y="88" width="244" height="145" rx="22" fill="#92400e" stroke="#451a03" strokeWidth="6" />
                    <rect x="122" y="76" width="76" height="84" rx="18" transform="rotate(-8 160 118)" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="5" />
                    <text x="160" y="132" textAnchor="middle" transform="rotate(-8 160 118)" fill="#ffffff" stroke="#0c4a6e" strokeWidth="3.5" paintOrder="stroke" fontSize="46" fontWeight="900" fontFamily="Fredoka, sans-serif">1</text>
                    <rect x="192" y="64" width="78" height="90" rx="18" fill="#a855f7" stroke="#3b0764" strokeWidth="5" />
                    <text x="231" y="125" textAnchor="middle" fill="#ffffff" stroke="#3b0764" strokeWidth="3.5" paintOrder="stroke" fontSize="52" fontWeight="900" fontFamily="Fredoka, sans-serif">?</text>
                    <rect x="264" y="76" width="76" height="84" rx="18" transform="rotate(8 302 118)" fill="#facc15" stroke="#713f12" strokeWidth="5" />
                    <text x="302" y="132" textAnchor="middle" transform="rotate(8 302 118)" fill="#ffffff" stroke="#713f12" strokeWidth="3.5" paintOrder="stroke" fontSize="46" fontWeight="900" fontFamily="Fredoka, sans-serif">3</text>
                    <rect x="104" y="150" width="252" height="24" rx="8" fill="#fbbf24" stroke="#78350f" strokeWidth="5" />
                    <rect x="206" y="144" width="48" height="44" rx="12" fill="#facc15" stroke="#78350f" strokeWidth="5" />
                    <path d="M24 218 Q130 192 230 218 T436 218 L420 246 L40 246 Z" fill="#38bdf8" />
                    <rect x="44" y="226" width="372" height="72" rx="34" fill="#f59e0b" stroke="#78350f" strokeWidth="6" />
                    <text x="230" y="274" textAnchor="middle" fill="#ffffff" stroke="#1e1b4b" strokeWidth="7" paintOrder="stroke" fontSize="42" fontWeight="900" fontFamily="Fredoka, sans-serif">Angka Hilang</text>
                  </svg>
                </div>
              </button>
            </div>
          </section>
        )}

        {/* 3. PILIH KELAS (GELEMBUNG LAUT MELETUS) */}
        {screen === 'classPick' && (
          <section className="w-full max-w-5xl mx-auto flex flex-col items-center justify-center text-center py-4">
            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
              {MOCK_CLASSES.map((cls, idx) => {
                const gradients = [
                  'bg-gradient-to-b from-[#38bdf8] to-[#0284c7]',
                  'bg-gradient-to-b from-[#a78bfa] to-[#6d28d9]',
                  'bg-gradient-to-b from-[#34d399] to-[#059669]',
                  'bg-gradient-to-b from-[#fbbf24] to-[#d97706]',
                ];
                return (
                  <OceanPopBubbleButton
                    key={cls.id}
                    label={cls.name}
                    floatDelay={`${(idx * 0.35).toFixed(2)}s`}
                    accentGradient={gradients[idx % gradients.length]}
                    onClick={() => handleSelectClassRoom(cls)}
                    icon={
                      cls.isCombined ? (
                        <svg className="w-9 h-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="16 3 21 3 21 8" />
                          <line x1="4" y1="20" x2="21" y2="3" />
                          <polyline points="21 16 21 21 16 21" />
                          <line x1="15" y1="15" x2="21" y2="21" />
                        </svg>
                      ) : cls.id === 'paud' ? (
                        <svg className="w-9 h-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                          <path d="M6 12v5c3 3 9 3 12 0v-5" />
                        </svg>
                      ) : (
                        <span className="font-edu-display font-bold text-3xl sm:text-4xl">
                          {cls.id === 'tk-a' ? 'A' : 'B'}
                        </span>
                      )
                    }
                  />
                );
              })}
            </div>
          </section>
        )}

        {/* 4. PILIH MURID (KARTU RINGKAS SELARAS IFP) */}
        {screen === 'students' && (
          <section className="w-full max-w-6xl mx-auto flex flex-col justify-center mt-1">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <div className="bg-white/95 text-[#0f2942] font-edu-display font-bold text-sm sm:text-lg px-4 py-1.5 rounded-full shadow-[0_6px_16px_rgba(3,22,40,0.35)]">
                  {selectedClass.name}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playBubblePop(500);
                    setScreen('classPick');
                  }}
                  className="bg-[#08263e]/90 hover:bg-[#0f395c] border border-[#38bdf8]/50 text-[#7dd3fc] font-edu-display font-bold text-xs sm:text-sm px-3.5 py-1.5 rounded-full cursor-pointer transition min-h-[40px]"
                >
                  Ganti Kelas
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleShuffleFirstPlayer}
                  title="Shuffle Pemain 1"
                  className="bg-gradient-to-b from-[#22d3ee] to-[#0284c7] hover:from-[#67e8f9] hover:to-[#0369a1] border-2 border-[#e0f2fe] text-[#06243b] font-edu-display font-bold text-xs sm:text-sm px-3.5 py-1.5 rounded-full shadow-[0_4px_0_#0369a1] active:translate-y-0.5 transition cursor-pointer inline-flex items-center gap-1.5 min-h-[40px]"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="16 3 21 3 21 8" />
                    <line x1="4" y1="20" x2="21" y2="3" />
                    <polyline points="21 16 21 21 16 21" />
                    <line x1="15" y1="15" x2="21" y2="21" />
                    <line x1="4" y1="4" x2="9" y2="9" />
                  </svg>
                  <span>Shuffle</span>
                </button>

                {playMode === 'multiplayer' && (
                  <button
                    type="button"
                    onClick={handleShuffleMultiplayerPair}
                    title="Acak Pemain"
                    className="bg-gradient-to-b from-[#facc15] to-[#eab308] hover:from-[#fde047] hover:to-[#ca8a04] border-2 border-[#fef08a] text-[#06243b] font-edu-display font-bold text-xs sm:text-sm px-3.5 py-1.5 rounded-full shadow-[0_4px_0_#a16207] active:translate-y-0.5 transition cursor-pointer inline-flex items-center gap-1.5 min-h-[40px]"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="16 3 21 3 21 8" />
                      <line x1="4" y1="20" x2="21" y2="3" />
                      <polyline points="21 16 21 21 16 21" />
                      <line x1="15" y1="15" x2="21" y2="21" />
                      <line x1="4" y1="4" x2="9" y2="9" />
                    </svg>
                    <span>Acak Pemain</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleResetStudents}
                  className="bg-gradient-to-b from-[#fb7185] to-[#e11d48] hover:from-[#f43f5e] hover:to-[#be123c] border-2 border-[#fecdd3] text-white font-edu-display font-bold text-xs sm:text-sm px-3.5 py-1.5 rounded-full shadow-[0_4px_0_#9f1239] active:translate-y-0.5 transition cursor-pointer inline-flex items-center gap-1 min-h-[40px]"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <polyline points="3 3 3 8 8 8" />
                  </svg>
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {playMode === 'multiplayer' && (
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1 shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playBubblePop(560);
                      setMultiPickingSlot(1);
                    }}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 font-edu-display font-bold text-xs sm:text-sm cursor-pointer transition min-h-[40px] ${multiPickingSlot === 1
                      ? 'bg-[#22d3ee] text-[#06243b] border-white ring-2 ring-[#22d3ee]/50'
                      : 'bg-[#08263e]/90 text-white border-[#22d3ee]/60 hover:border-[#22d3ee]'
                      }`}
                  >
                    <span className="px-1.5 py-0.5 rounded-full bg-[#06243b] text-[#22d3ee] text-[10px] font-extrabold">
                      P1
                    </span>
                    <span>{player1Obj.name}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playBubblePop(600);
                      setMultiPickingSlot(2);
                    }}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 font-edu-display font-bold text-xs sm:text-sm cursor-pointer transition min-h-[40px] ${multiPickingSlot === 2
                      ? 'bg-[#facc15] text-[#06243b] border-white ring-2 ring-[#facc15]/50'
                      : 'bg-[#08263e]/90 text-white border-[#facc15]/60 hover:border-[#facc15]'
                      }`}
                  >
                    <span className="px-1.5 py-0.5 rounded-full bg-[#06243b] text-[#facc15] text-[10px] font-extrabold">
                      P2
                    </span>
                    <span>{player2Obj.name}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playBubblePop(620);
                    setActivePlayerTurn(1);
                    setPlayerScores({ p1: 0, p2: 0 });
                    setPendingMultiStart({ level: currentLevel, gameType });
                    setShowMultiVsStaging(true);
                    speakText(
                      `Pemain 1 ${player1Obj.name} dan Pemain 2 ${player2Obj.name} siap!`,
                      false
                    );
                    setScreen('levels');
                  }}
                  className="bg-gradient-to-b from-[#4ade80] to-[#16a34a] border-2 border-[#bbf7d0] text-[#052e16] font-edu-display font-bold text-sm sm:text-base px-5 py-1.5 rounded-full shadow-[0_4px_0_#15803d] active:translate-y-0.5 transition cursor-pointer min-h-[40px]"
                >
                  Lanjut →
                </button>
              </div>
            )}

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-2.5 w-full max-h-[60vh] overflow-y-auto px-1 py-1.5">
              {students.map((student) => {
                const isAlreadyPlayed = playedStudentIds.includes(student.id);
                const isP1Selected = playMode === 'multiplayer' && player1Obj.id === student.id;
                const isP2Selected = playMode === 'multiplayer' && player2Obj.id === student.id;

                return (
                  <button
                    key={student.id}
                    type="button"
                    disabled={playMode === 'individual' && isAlreadyPlayed}
                    onClick={() => handleManualPickStudent(student)}
                    className={`relative rounded-[18px] px-2 py-1.5 flex flex-col items-center justify-center transition-all min-h-[78px] sm:min-h-[86px] ${playMode === 'individual' && isAlreadyPlayed
                      ? 'bg-[#6495b3]/65 border-2 border-white/25 text-[#0f2942]/75 cursor-not-allowed'
                      : isP1Selected
                        ? 'bg-[#ecfeff] border-[3px] border-[#22d3ee] text-[#0f2942] shadow-[0_5px_0_#0284c7] -translate-y-0.5 cursor-pointer'
                        : isP2Selected
                          ? 'bg-[#fefce8] border-[3px] border-[#facc15] text-[#0f2942] shadow-[0_5px_0_#ca8a04] -translate-y-0.5 cursor-pointer'
                          : 'bg-white hover:bg-[#fffbeb] border-[3px] border-[#facc15] text-[#0f2942] shadow-[0_5px_0_#eab308,0_8px_16px_rgba(3,22,40,0.3)] hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
                      }`}
                  >
                    {isP1Selected && (
                      <span className="absolute -top-2 left-1.5 bg-[#22d3ee] border border-white text-[#06243b] font-extrabold text-[10px] px-1.5 py-0 rounded-full shadow">
                        P1
                      </span>
                    )}
                    {isP2Selected && (
                      <span className="absolute -top-2 right-1.5 bg-[#facc15] border border-white text-[#06243b] font-extrabold text-[10px] px-1.5 py-0 rounded-full shadow">
                        P2
                      </span>
                    )}
                    {playMode === 'individual' && isAlreadyPlayed && (
                      <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-slate-500/75 text-white flex items-center justify-center shadow-sm">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                    )}

                    <StudentAvatarSVG
                      avatarType={student.avatarType}
                      dimmed={playMode === 'individual' && isAlreadyPlayed}
                      compact
                    />
                    <span className="font-edu-display font-bold text-xs sm:text-sm mt-0.5 leading-tight truncate max-w-full">
                      {student.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 5. PILIH LEVEL */}
        {screen === 'levels' && (
          <section className="w-full max-w-4xl mx-auto flex flex-col items-center text-center py-2">
            <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
              <span className="bg-[#22d3ee] text-[#06243b] font-edu-display font-bold text-xs sm:text-sm px-4 py-1 rounded-full shadow">
                {player1Obj.name}
              </span>
              {playMode === 'multiplayer' && (
                <span className="bg-[#facc15] text-[#06243b] font-edu-display font-bold text-xs sm:text-sm px-4 py-1 rounded-full shadow">
                  {player2Obj.name}
                </span>
              )}
            </div>

            {gameType === 'sort' && (
              <div className="inline-flex flex-wrap items-center justify-center gap-1.5 bg-[#08263e]/90 border border-[#38bdf8]/40 rounded-full p-1 mb-5 shadow-md">
                {(
                  [
                    { id: 'asc', label: 'Dari Terkecil', voice: 'Urutkan dari yang terkecil!' },
                    { id: 'desc', label: 'Dari Terbesar', voice: 'Urutkan dari yang terbesar!' },
                    { id: 'mixed', label: 'Campuran', voice: 'Mode campuran siap dimainkan!' },
                  ] as const
                ).map((opt) => {
                  const selected = persisted.sortMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setPersisted((prev) => ({ ...prev, sortMode: opt.id }));
                        playBubblePop(580);
                        speakText(opt.voice, false);
                      }}
                      className={
                        selected
                          ? 'font-edu-display font-bold text-xs sm:text-sm px-4 py-1.5 rounded-full bg-[#22d3ee] text-[#06243b] shadow cursor-pointer'
                          : 'font-edu-display font-bold text-xs sm:text-sm px-4 py-1.5 rounded-full text-slate-200 hover:bg-white/10 cursor-pointer'
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-4 gap-4 sm:gap-6 max-w-3xl mx-auto">
              {(gameType === 'missing' ? missingLevels : sortLevels).map((cfg) => {
                const modeUnlocked = persisted.unlockedLevelByMode[gameType] || 1;
                const modeStars = persisted.starsByMode[gameType] || {};
                const maxLevels = gameType === 'missing' ? missingLevels.length : sortLevels.length;
                const unlockedMax = persisted.demoMode ? maxLevels : modeUnlocked;
                const isUnlocked = cfg.level <= unlockedMax;
                const isCurrentTarget = cfg.level === Math.min(modeUnlocked, maxLevels);
                const starsEarned = modeStars[cfg.level] || 0;

                return (
                  <div key={cfg.level} className="flex flex-col items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (!isUnlocked) {
                          playSoftGentleWrong();
                          return;
                        }
                        playBubblePop(600);
                        startLevel(cfg.level, gameType);
                      }}
                      className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full flex flex-col items-center justify-center transition-transform ${isCurrentTarget && isUnlocked
                        ? 'bg-gradient-to-b from-[#fff59d] via-[#ffca28] to-[#f57f17] border-4 border-[#fffde7] shadow-[0_0_0_5px_rgba(255,238,88,0.4)] hover:scale-105 cursor-pointer'
                        : isUnlocked
                          ? 'bg-gradient-to-b from-white via-[#e1f5fe] to-[#b3e5fc] border-4 border-white shadow-[0_6px_0_#0284c7] hover:scale-105 cursor-pointer'
                          : 'bg-[#1e3a5f]/70 border-2 border-slate-400/35 opacity-75 cursor-not-allowed'
                        }`}
                    >
                      <span className={`font-edu-display font-bold text-2xl sm:text-3xl ${isUnlocked ? 'text-[#0d47a1]' : 'text-slate-300'}`}>
                        {cfg.level}
                      </span>
                      <span className={`text-[10px] sm:text-xs font-extrabold ${isUnlocked ? 'text-[#0277bd]' : 'text-slate-400'}`}>
                        {cfg.slotCount} Kotak
                      </span>
                    </button>

                    <div className="flex items-center justify-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <StarBadgeSVG key={s} earned={s <= starsEarned} className="w-4 h-4 sm:w-5 sm:h-5" />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5">
              <label className="inline-flex items-center gap-2 bg-[#08263e]/90 border border-[#38bdf8]/35 rounded-full px-4 py-1 cursor-pointer shadow">
                <input
                  type="checkbox"
                  checked={persisted.demoMode}
                  onChange={(e) => {
                    setPersisted((prev) => ({ ...prev, demoMode: e.target.checked }));
                    playBubblePop(520);
                  }}
                  className="w-4 h-4 accent-[#22d3ee] cursor-pointer"
                />
                <span className="font-bold text-xs text-[#bae6fd]">Mode Demo</span>
              </label>
            </div>
          </section>
        )}

        {/* 6. HALAMAN GAMEPLAY INDIVIDU */}
        {screen === 'gameplay' && playMode === 'individual' && (
          <section className="flex-1 flex flex-col items-center justify-between min-h-0 py-1">
            <div className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-3 my-1">
              <div
                onClick={() => {
                  playBubblePop(540);
                  speakText(turtleText, false);
                }}
                title="Ketuk penyu untuk mendengar instruksi"
                className="no-turtle-idle w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex items-center justify-center cursor-pointer"
              >
                <TurtleMascotSVG />
              </div>

              <div
                className={`bg-[#08263e]/90 border-2 rounded-3xl sm:rounded-full px-5 sm:px-7 py-2.5 sm:py-3 max-w-2xl text-center sm:text-left flex items-center justify-between gap-3 transition ${isHintActive
                  ? 'border-[#facc15] shadow-[0_0_20px_rgba(250,204,21,0.35)]'
                  : 'border-[#38bdf8]/45 shadow-lg'
                  }`}
              >
                <p className="font-extrabold text-sm sm:text-lg text-white leading-snug">{turtleText}</p>
                <button
                  type="button"
                  onClick={() => {
                    playBubblePop(540);
                    speakText(turtleText, false);
                  }}
                  title="Dengarkan instruksi penyu"
                  className="shrink-0 w-12 h-12 rounded-full bg-[#22d3ee] hover:bg-[#67e8f9] text-[#06243b] flex items-center justify-center transition cursor-pointer"
                >
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
                  </svg>
                </button>
              </div>
            </div>

            <div
              key={boardShakeKey}
              className={`w-full max-w-5xl space-y-3 sm:space-y-4 my-1 ${boardShakeKey > 0 ? 'no-shake' : ''}`}
            >
              <div
                className={
                  slotCount === 3
                    ? 'grid grid-cols-3 gap-2.5 sm:gap-4 max-w-2xl mx-auto'
                    : slotCount === 4
                      ? 'grid grid-cols-4 gap-2.5 sm:gap-4 max-w-4xl mx-auto'
                      : 'grid grid-cols-5 gap-2 sm:gap-4 w-full'
                }
              >
                {Array.from({ length: slotCount }, (_, i) => {
                  const isLocked = lockedSlots[i];
                  const isPreset = presetSlots[i];
                  const isWrong = wrongSlots[i];
                  const isHintSlot = hintTargetSlot === i;
                  const isDragHover = dragOverSlot === i;
                  const cardId = slots[i];
                  const cardObj = cardId ? cards.find((c) => c.id === cardId) || null : null;

                  return (
                    <div
                      key={i}
                      ref={(el) => {
                        slotRefs.current[i] = el;
                      }}
                      onClick={() => handleSlotTap(i)}
                      className={`h-24 sm:h-28 md:h-32 rounded-[20px] border-[3px] flex flex-col items-center justify-center p-1 sm:p-1.5 relative transition-all ${isDragHover
                        ? 'scale-105 border-[#facc15] bg-[#1e4976] shadow-[0_0_20px_rgba(250,204,21,0.45)]'
                        : isLocked && !isPreset
                          ? 'border-[#4ade80] bg-[#064e3b]/85 shadow-[0_6px_0_#15803d]'
                          : isWrong
                            ? 'border-[#fb7185] bg-[#881337]/80 shadow-[0_6px_0_#be123c]'
                            : 'border-[#38bdf8]/50 bg-[#08263e]/85 shadow-[0_6px_0_#041524]'
                        } ${isHintSlot ? 'no-hint-pulse' : ''}`}
                    >
                      {cardObj ? (
                        <>
                          <div
                            onPointerDown={!isLocked ? (e) => handleCardPointerDown(e, cardObj) : undefined}
                            onPointerMove={!isLocked ? handleCardPointerMove : undefined}
                            onPointerUp={!isLocked ? handleCardPointerUp : undefined}
                            onPointerCancel={!isLocked ? handleCardPointerUp : undefined}
                            onClick={
                              isLocked
                                ? (e) => {
                                  e.stopPropagation();
                                  playBubblePop(660);
                                  speakNumber(cardObj.value);
                                }
                                : undefined
                            }
                            style={{ touchAction: 'none' }}
                            className={`w-full h-full flex items-center justify-center ${isLocked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                              } ${draggingCardId === cardObj.id ? 'opacity-35' : ''}`}
                          >
                            {renderCardContent(cardObj, false, i)}
                          </div>

                          {isLocked && !isPreset && (
                            <span className="absolute -top-2.5 -right-2.5 w-7 h-7 rounded-full bg-[#22c55e] border-2 border-white text-white flex items-center justify-center shadow-md pointer-events-none">
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M5 13l4 4L19 7" />
                              </svg>
                            </span>
                          )}
                        </>
                      ) : gameType === 'missing' ? (
                        <>
                          <span className="font-edu-display font-bold text-3xl sm:text-4xl text-[#22d3ee] leading-none pointer-events-none">
                            ?
                          </span>
                          <span className="font-bold text-xs sm:text-sm text-slate-300 mt-1 pointer-events-none">
                            Isi Angka
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-edu-display font-bold text-2xl sm:text-3xl text-slate-400 leading-none pointer-events-none">
                            {i + 1}
                          </span>
                          <span className="font-bold text-xs sm:text-sm text-slate-400 mt-1 pointer-events-none">
                            Slot
                          </span>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              <div
                className={
                  Math.max(unplacedCards.length, 3) <= 3
                    ? 'grid grid-cols-3 gap-2.5 sm:gap-4 max-w-2xl mx-auto min-h-[96px] sm:min-h-[128px]'
                    : unplacedCards.length === 4
                      ? 'grid grid-cols-4 gap-2.5 sm:gap-4 max-w-4xl mx-auto min-h-[96px] sm:min-h-[128px]'
                      : 'grid grid-cols-5 gap-2 sm:gap-4 w-full min-h-[96px] sm:min-h-[128px]'
                }
              >
                {unplacedCards.map((cardObj, idx) => {
                  const isSelected = selectedCardId === cardObj.id;
                  const isHintCard = hintTargetCardId === cardObj.id;

                  return (
                    <div
                      key={cardObj.id}
                      onPointerDown={(e) => handleCardPointerDown(e, cardObj)}
                      onPointerMove={handleCardPointerMove}
                      onPointerUp={handleCardPointerUp}
                      onPointerCancel={handleCardPointerUp}
                      style={{ touchAction: 'none' }}
                      className={`w-full h-24 sm:h-28 md:h-32 rounded-[18px] flex items-center justify-center relative cursor-grab active:cursor-grabbing transition-transform ${isSelected ? '-translate-y-1.5 scale-105 ring-4 ring-[#facc15]' : ''
                        } ${isHintCard ? 'no-hint-pulse' : ''} ${draggingCardId === cardObj.id ? 'opacity-35' : ''
                        }`}
                    >
                      {renderCardContent(cardObj, !isSelected, idx)}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 pb-1 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={handleTriggerHint}
                className="bg-gradient-to-b from-[#facc15] to-[#eab308] border-2 border-[#fef08a] shadow-[0_5px_0_#a16207] text-[#06243b] font-edu-display font-bold text-base sm:text-xl px-6 sm:px-8 py-3 rounded-full tracking-wide active:translate-y-0.5 transition cursor-pointer inline-flex items-center gap-2 min-h-[52px]"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2a7 7 0 0 0-4 12.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26A7 7 0 0 0 12 2zm-2 18a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-1h-4v1z" />
                </svg>
                <span>PETUNJUK</span>
              </button>

              <button
                type="button"
                onClick={handleCheckAnswer}
                className="bg-gradient-to-b from-[#22d3ee] to-[#0284c7] border-2 border-[#bae6fd] shadow-[0_5px_0_#0369a1] text-[#06243b] font-edu-display font-bold text-lg sm:text-xl px-8 sm:px-12 py-3 rounded-full tracking-wide active:translate-y-0.5 transition cursor-pointer min-h-[52px]"
              >
                CEK JAWABAN
              </button>

              <button
                type="button"
                onClick={() => {
                  playBubblePop(520);
                  startLevel(currentLevel, gameType);
                }}
                title="Acak Ulang Soal"
                className="bg-[#08263e]/90 hover:bg-[#0f395c] border border-[#38bdf8]/45 text-[#7dd3fc] font-edu-display font-bold text-sm sm:text-base px-5 py-3 rounded-full cursor-pointer transition inline-flex items-center gap-2 min-h-[52px]"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <polyline points="3 3 3 8 8 8" />
                </svg>
                <span>Acak Ulang</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playBubblePop(450);
                  setShowPauseModal(true);
                }}
                className="bg-[#08263e]/90 hover:bg-[#0f395c] border border-white/25 text-white font-edu-display font-bold text-sm sm:text-base px-5 py-3 rounded-full cursor-pointer transition min-h-[52px]"
              >
                Jeda
              </button>
            </div>
          </section>
        )}

        {/* 6B. HALAMAN GAMEPLAY MULTIPLAYER */}
        {screen === 'gameplay' && playMode === 'multiplayer' && showMultiVsStaging && (
          <section className="flex-1 w-full flex flex-col items-center justify-center py-2 px-2">
            <div className="w-full max-w-4xl flex flex-col items-center">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 w-full mb-6">
                <div className="bg-white/95 border-[4px] border-[#22d3ee] rounded-[28px] p-4 sm:p-6 flex flex-col items-center text-center shadow-[0_12px_28px_rgba(3,22,40,0.4)]">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-[#22d3ee] text-[#06243b] font-extrabold text-xs px-3 py-0.5 rounded-full uppercase">
                      Pemain 1 • Kiri
                    </span>
                    <span className="bg-[#e0f2fe] text-[#0369a1] font-extrabold text-xs px-2.5 py-0.5 rounded-full">
                      {MULTIPLAYER_QUESTIONS_PER_TURN} Soal
                    </span>
                  </div>
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-[#f0f9ff] border-2 border-[#bae6fd] flex items-center justify-center my-1.5">
                    <StudentAvatarSVG avatarType={player1Obj.avatarType} />
                  </div>
                  <h3 className="font-edu-display font-bold text-2xl sm:text-3xl text-[#0f2942] mt-1">
                    {player1Obj.name}
                  </h3>
                </div>

                <div className="bg-white/95 border-[4px] border-[#facc15] rounded-[28px] p-4 sm:p-6 flex flex-col items-center text-center shadow-[0_12px_28px_rgba(3,22,40,0.4)]">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-[#facc15] text-[#06243b] font-extrabold text-xs px-3 py-0.5 rounded-full uppercase">
                      Pemain 2 • Kanan
                    </span>
                    <span className="bg-[#fef9c3] text-[#854d0e] font-extrabold text-xs px-2.5 py-0.5 rounded-full">
                      {MULTIPLAYER_QUESTIONS_PER_TURN} Soal
                    </span>
                  </div>
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-[#fefce8] border-2 border-[#fef08a] flex items-center justify-center my-1.5">
                    <StudentAvatarSVG avatarType={player2Obj.avatarType} />
                  </div>
                  <h3 className="font-edu-display font-bold text-2xl sm:text-3xl text-[#0f2942] mt-1">
                    {player2Obj.name}
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    playBubblePop(640);
                    const p1R = pickRandomNextStudent([], students);
                    const p2R = pickRandomNextStudent([p1R.id], students);
                    setActivePlayerIds([p1R.id, p2R.id]);
                    speakText(`Pasangan diacak menjadi ${p1R.name} dan ${p2R.name}!`, false);
                  }}
                  className="bg-[#08263e]/90 hover:bg-[#133859] border-2 border-[#facc15] text-[#fef08a] font-edu-display font-bold text-base sm:text-lg px-6 py-3 rounded-2xl transition cursor-pointer min-h-[52px]"
                >
                  Acak Pasangan
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playBubblePop(660);
                    const targetLvl = pendingMultiStart?.level ?? currentLevel;
                    const targetType = pendingMultiStart?.gameType ?? gameType;
                    startLevel(targetLvl, targetType, undefined, { bypassVsStaging: true });
                  }}
                  className="bg-gradient-to-b from-[#4ade80] to-[#16a34a] hover:from-[#86efac] hover:to-[#22c55e] border-[3px] border-[#dcfce7] text-[#052e16] font-edu-display font-bold text-xl sm:text-2xl px-10 py-3.5 rounded-2xl shadow-[0_6px_0_#15803d] active:translate-y-0.5 transition cursor-pointer inline-flex items-center gap-2.5 min-h-[56px]"
                >
                  <span>▶</span>
                  <span>Mulai</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {screen === 'gameplay' && playMode === 'multiplayer' && !showMultiVsStaging && multiBoards && (
          <section className="flex-1 w-full h-full flex flex-col justify-between min-h-0 py-0.5 gap-1">
            <div className="flex-1 w-full h-full grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-3 min-h-0">
              {(
                [
                  { side: 'p1' as const, num: 1 as const, player: player1Obj, score: playerScores.p1 },
                  { side: 'p2' as const, num: 2 as const, player: player2Obj, score: playerScores.p2 },
                ] as const
              ).map(({ side, num, player, score }) => {
                const board = multiBoards[side];
                const placedSet = new Set(board.slots.filter(Boolean) as string[]);
                const unplacedSideCards = board.cards.filter((c) => !placedSet.has(c.id));
                const isP1 = side === 'p1';
                const otherName = isP1 ? player2Obj.name : player1Obj.name;

                return (
                  <div
                    key={side}
                    className={`w-full h-full bg-[#08263e]/90 backdrop-blur-md border-[3px] rounded-[24px] p-2.5 sm:p-3 flex flex-col justify-between shadow-[0_14px_34px_rgba(3,18,34,0.55)] min-h-0 min-w-0 ${isP1 ? 'border-[#22d3ee]' : 'border-[#facc15]'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-1 border-b border-white/15 shrink-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white p-0.5 flex items-center justify-center shrink-0">
                          <StudentAvatarSVG avatarType={player.avatarType} compact />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${isP1 ? 'bg-[#22d3ee] text-[#06243b]' : 'bg-[#facc15] text-[#06243b]'
                                }`}
                            >
                              Pemain {num}
                            </span>
                            <span className="text-[11px] font-extrabold text-[#bae6fd]">
                              Soal {board.finished ? MULTIPLAYER_QUESTIONS_PER_TURN : board.questionIndex}/{MULTIPLAYER_QUESTIONS_PER_TURN}
                            </span>
                          </div>
                          <h3 className="font-edu-display font-bold text-base sm:text-xl text-white leading-tight truncate">
                            {player.name}
                          </h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 bg-[#0b253c] border-2 border-white/20 px-3 py-1 rounded-full shrink-0">
                        <span className="text-[#facc15] text-base">★</span>
                        <span className="font-edu-display font-bold text-base text-white">
                          {score}
                        </span>
                      </div>
                    </div>

                    {board.finished ? (
                      <div className="flex-1 w-full flex flex-col items-center justify-center my-1 px-2">
                        <div className="w-full max-w-md bg-[#38bdf8]/25 backdrop-blur-md border-2 border-[#bae6fd]/70 rounded-[26px] p-4 sm:p-5 text-center shadow-[0_14px_30px_rgba(3,22,40,0.45)] flex flex-col items-center">
                          <span className="bg-gradient-to-b from-[#86efac] to-[#22c55e] border border-white text-[#052e16] font-edu-display font-bold text-sm sm:text-base px-4 py-1 rounded-full shadow mb-2">
                            Hebat Sekali, {player.name}!
                          </span>

                          <p className="font-edu-display font-bold text-lg sm:text-2xl text-white">
                            Selesai {MULTIPLAYER_QUESTIONS_PER_TURN} Soal - {board.elapsedSeconds.toFixed(1)} dtk
                          </p>

                          <div className="flex items-center justify-center gap-1.5 my-3">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <StarBadgeSVG
                                key={s}
                                earned={s <= board.earnedStars}
                                className="w-8 h-8 sm:w-10 sm:h-10"
                              />
                            ))}
                          </div>

                          <div className="bg-white/90 text-[#0f2942] font-edu-display font-bold text-xs sm:text-sm px-4 py-1.5 rounded-full shadow">
                            Menunggu {otherName}...
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div
                          className={`my-1 px-3 py-1 rounded-xl border text-center text-xs sm:text-sm font-extrabold shrink-0 ${board.isHintActive
                            ? 'bg-[#facc15]/20 border-[#facc15] text-[#fef08a]'
                            : 'bg-[#0b253c]/85 border-[#38bdf8]/35 text-[#bae6fd]'
                            }`}
                        >
                          {board.turtleText}
                        </div>

                        <div
                          key={board.shakeKey}
                          className={`flex-1 w-full flex flex-col justify-center gap-2 min-h-0 ${board.shakeKey > 0 ? 'no-shake' : ''
                            }`}
                        >
                          <div className="w-full flex items-center justify-center gap-1.5 sm:gap-2">
                            {Array.from({ length: slotCount }, (_, i) => {
                              const isLocked = board.lockedSlots[i];
                              const isPreset = board.presetSlots[i];
                              const isWrong = board.wrongSlots[i];
                              const isHintSlot = board.hintTargetSlot === i;
                              const isDragHover =
                                multiDragging?.side === side && multiDragging?.hoverSlot === i;
                              const cardId = board.slots[i];
                              const cardObj = cardId
                                ? board.cards.find((c) => c.id === cardId) || null
                                : null;

                              return (
                                <div
                                  key={i}
                                  ref={(el) => {
                                    multiSlotRefs.current[side][i] = el;
                                  }}
                                  onClick={() => handleMultiSlotTap(side, i)}
                                  className={`flex-1 min-w-0 aspect-square max-h-[120px] rounded-[18px] border-[3px] flex flex-col items-center justify-center p-1 relative transition-all ${isDragHover
                                    ? 'scale-105 border-[#facc15] bg-[#1e4976]'
                                    : isLocked && !isPreset
                                      ? 'border-[#4ade80] bg-[#064e3b]/85'
                                      : isWrong
                                        ? 'border-[#fb7185] bg-[#881337]/80'
                                        : 'border-[#38bdf8]/50 bg-[#0b253c]/90'
                                    } ${isHintSlot ? 'no-hint-pulse' : ''}`}
                                >
                                  {cardObj ? (
                                    <div
                                      onPointerDown={
                                        !isLocked
                                          ? (e) => handleMultiPointerDown(e, side, cardObj)
                                          : undefined
                                      }
                                      onPointerMove={!isLocked ? handleMultiPointerMove : undefined}
                                      onPointerUp={!isLocked ? handleMultiPointerUp : undefined}
                                      onPointerCancel={!isLocked ? handleMultiPointerUp : undefined}
                                      onClick={
                                        isLocked
                                          ? (e) => {
                                            e.stopPropagation();
                                            playBubblePop(660);
                                            speakNumber(cardObj.value);
                                          }
                                          : undefined
                                      }
                                      style={{ touchAction: 'none' }}
                                      className={`w-full h-full flex items-center justify-center ${isLocked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                                        } ${multiDragging?.card.id === cardObj.id ? 'opacity-35' : ''
                                        }`}
                                    >
                                      {renderCardContent(cardObj, false, i, true)}
                                    </div>
                                  ) : (
                                    <span className="font-edu-display font-bold text-2xl sm:text-3xl text-slate-300 pointer-events-none">
                                      {gameType === 'missing' ? '?' : i + 1}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          <div className="w-full flex flex-wrap items-center justify-center gap-2 min-h-[80px] sm:min-h-[104px]">
                            {unplacedSideCards.map((cardObj, idx) => {
                              const isSelected = board.selectedCardId === cardObj.id;
                              const isHintCard = board.hintTargetCardId === cardObj.id;
                              return (
                                <div
                                  key={cardObj.id}
                                  onPointerDown={(e) => handleMultiPointerDown(e, side, cardObj)}
                                  onPointerMove={handleMultiPointerMove}
                                  onPointerUp={handleMultiPointerUp}
                                  onPointerCancel={handleMultiPointerUp}
                                  style={{ touchAction: 'none' }}
                                  className={`w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-[18px] flex items-center justify-center relative cursor-grab active:cursor-grabbing transition-transform ${isSelected ? '-translate-y-1 scale-105 ring-4 ring-[#facc15]' : ''
                                    } ${isHintCard ? 'no-hint-pulse' : ''} ${multiDragging?.card.id === cardObj.id ? 'opacity-35' : ''
                                    }`}
                                >
                                  {renderCardContent(cardObj, !isSelected, idx, true)}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="pt-1 flex items-center justify-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMultiHint(side)}
                            className="bg-gradient-to-b from-[#facc15] to-[#eab308] border-2 border-[#fef08a] shadow-[0_4px_0_#a16207] text-[#06243b] font-edu-display font-bold text-xs sm:text-base px-4 py-1.5 rounded-full active:translate-y-0.5 transition cursor-pointer min-h-[42px]"
                          >
                            PETUNJUK
                          </button>

                          <button
                            type="button"
                            onClick={() => handleMultiCheckAnswer(side)}
                            className="flex-1 max-w-[240px] bg-gradient-to-b from-[#22d3ee] to-[#0284c7] border-2 border-[#bae6fd] shadow-[0_4px_0_#0369a1] text-[#06243b] font-edu-display font-bold text-sm sm:text-lg px-5 py-1.5 rounded-full active:translate-y-0.5 transition cursor-pointer min-h-[42px]"
                          >
                            CEK JAWABAN
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-3 pt-0.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  playBubblePop(520);
                  startLevel(currentLevel, gameType, undefined, { bypassVsStaging: true });
                }}
                className="bg-[#08263e]/90 hover:bg-[#0f395c] border border-[#38bdf8]/45 text-[#7dd3fc] font-edu-display font-bold text-xs px-4 py-1 rounded-full cursor-pointer transition min-h-[36px]"
              >
                Acak Ulang Soal
              </button>

              <button
                type="button"
                onClick={() => {
                  playBubblePop(450);
                  setShowPauseModal(true);
                }}
                className="bg-[#08263e]/90 hover:bg-[#0f395c] border border-white/25 text-white font-edu-display font-bold text-xs px-4 py-1 rounded-full cursor-pointer transition min-h-[36px]"
              >
                Jeda
              </button>
            </div>
          </section>
        )}
      </main>

      {draggingCardObj && dragGhostPos && (
        <div
          style={{
            position: 'fixed',
            left: dragGhostPos.x,
            top: dragGhostPos.y,
            width: dragGhostPos.w,
            height: dragGhostPos.h,
            zIndex: 70,
            pointerEvents: 'none',
            transform: 'scale(1.08) rotate(2deg)',
          }}
          className="flex items-center justify-center"
        >
          {renderCardContent(draggingCardObj, false, 0)}
        </div>
      )}

      {multiDragging && (
        <div
          style={{
            position: 'fixed',
            left: multiDragging.x,
            top: multiDragging.y,
            width: multiDragging.w,
            height: multiDragging.h,
            zIndex: 70,
            pointerEvents: 'none',
            transform: 'scale(1.08) rotate(2deg)',
          }}
          className="flex items-center justify-center"
        >
          {renderCardContent(multiDragging.card, false, 0, true)}
        </div>
      )}

      {/* POP-UP MODAL: KONFIRMASI KELUAR PERMAINAN */}
      {showExitConfirmModal && (
        <div className="fixed inset-0 z-50 bg-[#031426]/65 backdrop-blur-sm flex items-center justify-center p-4 font-edu-body">
          <div className="w-full max-w-md bg-white border-[4px] border-[#facc15] rounded-[30px] px-6 sm:px-8 py-7 sm:py-8 text-center shadow-[0_20px_50px_rgba(3,18,34,0.55)]">
            <h2 className="font-edu-display font-bold text-2xl sm:text-3xl text-[#1e1b4b]">
              Keluar Permainan?
            </h2>
            <p className="font-bold text-sm sm:text-base text-[#475569] mt-2.5 mb-6 leading-relaxed">
              Apakah kamu yakin ingin kembali ke menu utama?
            </p>

            <div className="flex items-center justify-center gap-3.5 sm:gap-4">
              <button
                type="button"
                onClick={() => {
                  playBubblePop(480);
                  setShowExitConfirmModal(false);
                }}
                className="flex-1 bg-[#e2e8f0] hover:bg-[#cbd5e1] border-2 border-[#cbd5e1] text-[#1e293b] font-edu-display font-bold text-base sm:text-lg py-3.5 px-5 rounded-2xl transition cursor-pointer min-h-[52px]"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={() => {
                  playBubblePop(540);
                  stopSpeech();
                  handleExitToMenuUtama();
                }}
                className="flex-1 bg-[#e11d48] hover:bg-[#be123c] border-2 border-[#fda4af] text-white font-edu-display font-bold text-base sm:text-lg py-3.5 px-5 rounded-2xl shadow-[0_4px_0_#9f1239] active:translate-y-0.5 transition cursor-pointer min-h-[52px]"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POP-UP MODAL: PENGATURAN */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-6 backdrop-blur-xs select-none"
          role="dialog"
          aria-modal="true"
          aria-label="Pengaturan Game"
        >
          <div className="relative flex w-full max-w-[580px] flex-col items-center rounded-[38px] border-[6px] border-amber-400 bg-gradient-to-b from-amber-50 to-orange-50 px-8 py-9 shadow-2xl lg:px-10 lg:py-10">
            <button
              type="button"
              onClick={() => {
                playBubblePop(480);
                setShowSettingsModal(false);
              }}
              aria-label="Tutup pengaturan"
              className="absolute -top-7 -right-7 flex h-[92px] w-[92px] cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-90 focus:outline-none lg:h-[108px] lg:w-[108px]"
            >
              <img
                src={ASSET_PATHS.iconClose}
                alt="Tutup"
                draggable={false}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const fb = e.currentTarget.nextElementSibling as HTMLElement | null;
                  if (fb) fb.style.display = 'block';
                }}
                className="h-full w-full object-contain drop-shadow-xl"
              />
              <svg style={{ display: 'none' }} viewBox="0 0 96 96" className="h-full w-full drop-shadow-xl">
                <defs>
                  <radialGradient id="bGlassClose" cx="35%" cy="28%" r="70%">
                    <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.95" />
                    <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.78" />
                    <stop offset="88%" stopColor="#0284c7" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#bae6fd" stopOpacity="1" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#bGlassClose)" stroke="#ffffff" strokeWidth="3" />
                <ellipse cx="32" cy="26" rx="13" ry="6.5" transform="rotate(-32 32 26)" fill="#ffffff" fillOpacity="0.75" />
                <path
                  d="M36 36 L60 60 M60 36 L36 60"
                  stroke="#ffffff"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <h2 className="font-edu-display mb-7 text-center text-3xl font-bold text-amber-950 lg:text-4xl">
              Pengaturan
            </h2>

            <div className="flex w-full items-center gap-5 rounded-[28px] border-4 border-amber-200 bg-white px-6 py-5 shadow-sm">
              <img
                src={ASSET_PATHS.iconMusic}
                alt="Volume Musik"
                draggable={false}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const fb = e.currentTarget.nextElementSibling as HTMLElement | null;
                  if (fb) fb.style.display = 'block';
                }}
                className="h-[88px] w-[88px] shrink-0 object-contain drop-shadow lg:h-[98px] lg:w-[98px]"
              />
              <svg style={{ display: 'none' }} viewBox="0 0 96 96" className="h-[88px] w-[88px] shrink-0 object-contain drop-shadow lg:h-[98px] lg:w-[98px]">
                <defs>
                  <radialGradient id="bGlassMusic" cx="35%" cy="28%" r="70%">
                    <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.95" />
                    <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.75" />
                    <stop offset="88%" stopColor="#0284c7" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#bae6fd" stopOpacity="1" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#bGlassMusic)" stroke="#e0f2fe" strokeWidth="2.5" />
                <ellipse cx="32" cy="26" rx="13" ry="6.5" transform="rotate(-32 32 26)" fill="#ffffff" fillOpacity="0.72" />
                <path
                  d="M42 56 V35 L60 31 V52"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="38" cy="57" r="5.5" fill="#ffffff" />
                <circle cx="56" cy="53" r="5.5" fill="#ffffff" />
              </svg>

              <div className="flex flex-1 flex-col gap-2 text-left">
                <div className="flex items-center justify-between">
                  <span className="font-edu-display text-xl font-bold text-slate-800 lg:text-2xl">
                    Volume
                  </span>
                  <span className="font-edu-display text-xl font-bold text-amber-700 lg:text-2xl">
                    {persisted.soundEnabled ? `${persisted.volumePercent}%` : '0%'}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={persisted.soundEnabled ? persisted.volumePercent : 0}
                  onChange={(e) => {
                    const vol = Number(e.target.value);
                    setPersisted((prev) => ({
                      ...prev,
                      volumePercent: vol,
                      soundEnabled: vol > 0,
                    }));
                  }}
                  onMouseUp={() => playBubblePop(580)}
                  onTouchEnd={() => playBubblePop(580)}
                  aria-label="Atur besar volume"
                  className="h-9 w-full cursor-pointer accent-amber-500"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playBubblePop(580);
                stopSpeech();
                setShowSettingsModal(false);
                setScreen('playmode');
              }}
              aria-label="Kembali ke menu pilihan Number Ordering"
              className="mt-7 flex h-[100px] w-[100px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none lg:h-[116px] lg:w-[116px]"
            >
              <img
                src={ASSET_PATHS.iconPlay}
                alt="Ke Menu Pilihan"
                draggable={false}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const fb = e.currentTarget.nextElementSibling as HTMLElement | null;
                  if (fb) fb.style.display = 'block';
                }}
                className="h-full w-full object-contain drop-shadow-xl"
              />
              <svg style={{ display: 'none' }} viewBox="0 0 96 96" className="h-full w-full drop-shadow-xl">
                <defs>
                  <radialGradient id="bGlassPlay" cx="35%" cy="28%" r="70%">
                    <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.95" />
                    <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.75" />
                    <stop offset="88%" stopColor="#0284c7" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#bae6fd" stopOpacity="1" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#bGlassPlay)" stroke="#e0f2fe" strokeWidth="2.5" />
                <ellipse cx="32" cy="26" rx="13" ry="6.5" transform="rotate(-32 32 26)" fill="#ffffff" fillOpacity="0.72" />
                <polygon
                  points="40,32 66,48 40,64"
                  fill="#ffffff"
                  stroke="#0369a1"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* POP-UP MODAL: REKAP SISWA YANG SUDAH MAJU */}
      {showRosterModal && (
        <div className="fixed inset-0 z-50 bg-[#031426]/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0b253c] border-2 border-[#38bdf8] rounded-[28px] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-edu-display font-bold text-xl sm:text-2xl text-white">
                  Progres Siswa Maju ({selectedClass.name})
                </h2>
                <p className="text-xs sm:text-sm text-[#67e8f9] font-bold">
                  Sudah Maju: {playedStudentIds.length} dari {students.length} Siswa
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRosterModal(false)}
                className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-lg flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-4 max-h-[55vh] overflow-y-auto pr-1">
              {students.map((st) => {
                const done = playedStudentIds.includes(st.id);
                return (
                  <div
                    key={st.id}
                    className={`rounded-2xl p-3 flex flex-col items-center text-center border ${done
                      ? 'bg-[#10b981]/20 border-[#34d399] text-white'
                      : 'bg-white/5 border-white/15 text-slate-300'
                      }`}
                  >
                    <StudentAvatarSVG avatarType={st.avatarType} dimmed={done} compact />
                    <span className="font-edu-display font-bold text-sm mt-1">{st.name}</span>
                    <span className="text-[11px] font-bold mt-0.5 text-[#6ee7b7]">
                      {done ? '✓ Sudah Maju' : 'Belum Maju'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetStudents}
                className="bg-[#e11d48] hover:bg-[#be123c] text-white font-edu-display font-bold text-sm px-5 py-2.5 rounded-full cursor-pointer min-h-[44px]"
              >
                Reset Daftar
              </button>
              <button
                type="button"
                onClick={() => setShowRosterModal(false)}
                className="bg-[#22d3ee] text-[#06243b] font-edu-display font-bold text-sm px-6 py-2.5 rounded-full cursor-pointer min-h-[44px]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POP-UP MODAL: GAME DIJEDA */}
      {showPauseModal && (
        <div className="fixed inset-0 z-50 bg-[#031426]/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0b253c] border-2 border-[#38bdf8] rounded-[30px] p-6 sm:p-8 text-center shadow-2xl">
            <h2 className="font-edu-display font-bold text-2xl sm:text-3xl text-white mb-2">
              Game Dijeda
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mb-6">
              Pemain Aktif:{' '}
              <strong className="text-[#facc15]">
                {playMode === 'multiplayer'
                  ? `${player1Obj.name} & ${player2Obj.name}`
                  : currentStudent.name}
              </strong>
            </p>

            <div className="flex flex-col gap-3 max-w-xs mx-auto">
              <button
                type="button"
                onClick={() => {
                  playBubblePop(540);
                  setShowPauseModal(false);
                }}
                className="bg-[#22d3ee] text-[#06243b] font-edu-display font-bold text-lg py-3.5 rounded-full cursor-pointer min-h-[50px]"
              >
                Lanjut Bermain
              </button>
              <button
                type="button"
                onClick={() => {
                  playBubblePop(480);
                  startLevel(currentLevel, gameType, undefined, { bypassVsStaging: true });
                }}
                className="bg-[#10b981] text-white font-edu-display font-bold text-lg py-3.5 rounded-full cursor-pointer min-h-[50px]"
              >
                Ulangi Level
              </button>
              <button
                type="button"
                onClick={() => {
                  playBubblePop(460);
                  stopSpeech();
                  setShowPauseModal(false);
                  setScreen('playmode');
                }}
                className="bg-[#facc15] text-[#06243b] font-edu-display font-bold text-lg py-3.5 rounded-full cursor-pointer min-h-[50px]"
              >
                Ganti Mode / Siswa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POP-UP MODAL: PENGUMUMAN GILIRAN MURID BERIKUTNYA (INDIVIDU) */}
      {nextStudentAnnouncement && (
        <div className="fixed inset-0 z-50 bg-[#031426]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0b253c] border-[3px] border-[#facc15] rounded-[32px] p-6 sm:p-8 text-center shadow-2xl flex flex-col items-center">
            <span className="bg-[#22d3ee] text-[#06243b] font-edu-display font-bold text-xs sm:text-sm px-4 py-1 rounded-full mb-3">
              GILIRAN BERIKUTNYA
            </span>

            <div className="w-24 h-24 rounded-3xl bg-white border-4 border-[#facc15] flex items-center justify-center mb-3 shadow-lg">
              <StudentAvatarSVG avatarType={nextStudentAnnouncement.student.avatarType} />
            </div>

            <h2 className="font-edu-display font-bold text-2xl sm:text-3xl text-white">
              Ayo Maju, {nextStudentAnnouncement.student.name}!
            </h2>
            <p className="text-sm text-slate-300 mt-1 mb-5">
              Giliran {nextStudentAnnouncement.student.name} bermain di papan IFP.
            </p>

            <div className="flex flex-col w-full gap-2.5">
              <button
                type="button"
                onClick={() => {
                  playBubblePop(600);
                  const chosen = nextStudentAnnouncement.student;
                  const turnNum = nextStudentAnnouncement.turnNumber;
                  setNextStudentAnnouncement(null);
                  setActivePlayerTurn(turnNum);
                  setPlayedByClass((prev) => {
                    const curr = prev[selectedClass.id] ?? [];
                    return {
                      ...prev,
                      [selectedClass.id]: Array.from(new Set([...curr, chosen.id])),
                    };
                  });
                  const maxLevels = gameType === 'missing' ? missingLevels.length : sortLevels.length;
                  const nextLvl = currentLevel < maxLevels ? currentLevel + 1 : 1;
                  startLevel(nextLvl, gameType, chosen);
                }}
                className="bg-gradient-to-b from-[#22d3ee] to-[#0284c7] border-2 border-[#bae6fd] text-[#06243b] font-edu-display font-bold text-xl px-10 py-3 rounded-full shadow-lg cursor-pointer min-h-[52px]"
              >
                Mulai Giliran {nextStudentAnnouncement.student.name}
              </button>

              <button
                type="button"
                onClick={() => {
                  playBubblePop(620);
                  const sR = pickRandomNextStudent([nextStudentAnnouncement.student.id], students);
                  setActivePlayerIds([sR.id, activePlayerIds[1]]);
                  setNextStudentAnnouncement({ student: sR, turnNumber: 1 });
                  speakText(`Diacak ulang menjadi ${sR.name}!`, false);
                }}
                className="bg-white/10 hover:bg-white/20 border border-[#facc15] text-[#fef08a] font-edu-display font-bold text-base px-6 py-2.5 rounded-full cursor-pointer min-h-[46px]"
              >
                Shuffle Ulang Pemain
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POP-UP MODAL: HASIL RONDE MULTIPLAYER SETELAH KEDUA PEMAIN SELESAI 2 SOAL */}
      {multiRoundDoneModal && (
        <div className="fixed inset-0 z-50 bg-[#031426]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#0b253c] border-[3px] border-[#38bdf8] rounded-[32px] p-6 sm:p-8 text-center shadow-2xl flex flex-col items-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 mb-2">
              <TurtleMascotSVG celebrating />
            </div>

            <h2 className="font-edu-display font-bold text-2xl sm:text-3xl text-white">
              Ronde Duel Selesai!
            </h2>
            <p className="text-xs sm:text-sm text-[#bae6fd] font-bold mt-1 mb-5">
              Kedua pemain telah menyelesaikan {MULTIPLAYER_QUESTIONS_PER_TURN} soal!
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mb-6">
              <div className="bg-[#08263e] border-2 border-[#22d3ee] rounded-2xl p-4 flex flex-col items-center">
                <span className="bg-[#22d3ee] text-[#06243b] font-extrabold text-xs px-3 py-0.5 rounded-full mb-1">
                  Pemain 1 • {player1Obj.name}
                </span>
                <p className="font-bold text-sm text-white">
                  Selesai {MULTIPLAYER_QUESTIONS_PER_TURN} Soal • {multiRoundDoneModal.p1Seconds.toFixed(1)} dtk
                </p>
                <div className="flex items-center justify-center gap-1 my-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <StarBadgeSVG
                      key={s}
                      earned={s <= multiRoundDoneModal.p1Stars}
                      className="w-7 h-7"
                    />
                  ))}
                </div>
              </div>

              <div className="bg-[#08263e] border-2 border-[#facc15] rounded-2xl p-4 flex flex-col items-center">
                <span className="bg-[#facc15] text-[#06243b] font-extrabold text-xs px-3 py-0.5 rounded-full mb-1">
                  Pemain 2 • {player2Obj.name}
                </span>
                <p className="font-bold text-sm text-white">
                  Selesai {MULTIPLAYER_QUESTIONS_PER_TURN} Soal • {multiRoundDoneModal.p2Seconds.toFixed(1)} dtk
                </p>
                <div className="flex items-center justify-center gap-1 my-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <StarBadgeSVG
                      key={s}
                      earned={s <= multiRoundDoneModal.p2Stars}
                      className="w-7 h-7"
                    />
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playBubblePop(580);
                setMultiRoundDoneModal(null);
                const nextP1 = pickRandomNextStudent([...playedStudentIds, player1Obj.id, player2Obj.id]);
                const nextP2 = pickRandomNextStudent([
                  ...playedStudentIds,
                  player1Obj.id,
                  player2Obj.id,
                  nextP1.id,
                ]);
                setActivePlayerIds([nextP1.id, nextP2.id]);
                setPendingMultiStart({ level: currentLevel, gameType });
                setShowMultiVsStaging(true);
                setScreen('gameplay');
                speakText(`Pasangan berikutnya adalah ${nextP1.name} dan ${nextP2.name}. Tekan Mulai!`, false);
              }}
              className="bg-gradient-to-b from-[#facc15] to-[#eab308] border-2 border-[#fef08a] text-[#06243b] font-edu-display font-bold text-xl px-10 py-3.5 rounded-full shadow-lg cursor-pointer min-h-[52px]"
            >
              Pasangan Berikutnya
            </button>
          </div>
        </div>
      )}

      {/* POP-UP MODAL: HEBAT SEKALI! (SELESAI LEVEL INDIVIDU) */}
      {completeStars !== null && playMode === 'individual' && (
        <div className="fixed inset-0 z-50 bg-[#031426]/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0b253c] border-[3px] border-[#38bdf8] rounded-[32px] p-6 sm:p-8 text-center shadow-2xl flex flex-col items-center">
            <div className="w-24 h-24 sm:w-28 sm:h-28 mb-2">
              <TurtleMascotSVG celebrating />
            </div>

            <h2 className="font-edu-display font-bold text-2xl sm:text-3xl text-white">
              Hebat Sekali, {currentStudent.name}!
            </h2>

            <div className="flex items-center justify-center gap-3 my-3">
              {[1, 2, 3].map((s) => (
                <StarBadgeSVG key={s} earned={s <= completeStars} className="w-12 h-12 sm:w-14 sm:h-14" />
              ))}
            </div>

            <p className="text-sm sm:text-base text-slate-200 mb-6">
              Kamu berhasil menyelesaikan {activeLevelCfg.label}!
            </p>

            <button
              type="button"
              onClick={() => {
                playBubblePop(580);
                setCompleteStars(null);
                const nextStudent = pickRandomNextStudent([...playedStudentIds, currentStudent.id]);
                setActivePlayerIds([nextStudent.id, activePlayerIds[1]]);
                speakText(`Giliran berikutnya adalah ${nextStudent.name}!`, false);
                setNextStudentAnnouncement({ student: nextStudent, turnNumber: 1 });
              }}
              className="bg-gradient-to-b from-[#facc15] to-[#eab308] border-2 border-[#fef08a] text-[#06243b] font-edu-display font-bold text-xl px-10 py-3.5 rounded-full shadow-lg cursor-pointer min-h-[52px]"
            >
              Giliran Berikutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NumberOrderingGame;