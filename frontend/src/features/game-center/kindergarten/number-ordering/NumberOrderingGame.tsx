import React, { useState, useEffect, useRef, useCallback } from 'react';
import { fetchKioskStudents, submitKioskGameResult } from '../../../../services/kiosk.service';

/* =========================================================================
   KONFIGURASI ASET PROYEK (eduplay-devano/frontend/src/assets)
   ========================================================================= */
const ASSET_PATHS = {
  numberCard: (num: number) => `/src/assets/games/kindergarten/number-ordering/angka/card-${num}.svg`,
  iconHome: '/src/assets/icons/btn-home.svg',
  iconBack: '/src/assets/icons/btn-back.svg',
  iconPlay: '/src/assets/icons/btn-play.svg',
  iconClose: '/src/assets/icons/btn-close.svg',
  iconSoundOn: '/src/assets/icons/btn-sound-on.svg',
  iconSoundOff: '/src/assets/icons/btn-sound-off.svg',
  iconSettings: '/src/assets/icons/btn-settings.svg',
  iconMusic: '/src/assets/icons/btn-music.svg',
  bgOcean: '/src/assets/backgrounds/games/bg-1.webp',
};

const CARD_COLOR_THEMES = [
  { bg: 'from-[#b39ddb] to-[#9575cd]', border: 'border-[#d1c4e9]', shadow: 'shadow-[0_6px_0_#673ab7]', digit: '#ff6ea8', digitShadow: '#c2185b' },
  { bg: 'from-[#ffd54f] to-[#ffb300]', border: 'border-[#ffe082]', shadow: 'shadow-[0_6px_0_#ef6c00]', digit: '#ffca28', digitShadow: '#e65100' },
  { bg: 'from-[#ffb74d] to-[#fb8c00]', border: 'border-[#ffcc80]', shadow: 'shadow-[0_6px_0_#e65100]', digit: '#ab47bc', digitShadow: '#6a1b9a' },
  { bg: 'from-[#81c784] to-[#4caf50]', border: 'border-[#a5d6a7]', shadow: 'shadow-[0_6px_0_#2e7d32]', digit: '#76ff03', digitShadow: '#2e7d32' },
  { bg: 'from-[#64b5f6] to-[#2196f3]', border: 'border-[#90caf9]', shadow: 'shadow-[0_6px_0_#1565c0]', digit: '#4fc3f7', digitShadow: '#0277bd' },
];

/* =========================================================================
   TIPE DATA & KONFIGURASI LEVEL & DAFTAR MURID
   ========================================================================= */
type GameType = 'sort' | 'missing';
type SortOrder = 'asc' | 'desc';
type SortModeOption = 'asc' | 'desc' | 'mixed';
type PlayMode = 'individual' | 'multiplayer';
type ScreenView = 'modes' | 'playmode' | 'students' | 'levels' | 'gameplay';

interface StudentProfile {
  id: string;
  name: string;
  gender: 'girl' | 'boy';
}

interface SortLevelConfig {
  level: number;
  label: string;
  slotCount: number;
  defaultOrder: SortOrder;
  pools: number[][];
}

interface MissingLevelConfig {
  level: number;
  label: string;
  slotCount: number;
  missingCount: number;
  sequences: number[][];
  distractors: number[];
}

interface CardItem {
  id: string;
  value: number;
  themeIndex: number;
  isPreset: boolean;
}

interface ProgressEventPayload {
  eventId: string;
  gameId: string;
  level: number;
  stars: number;
  studentName?: string;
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

const DEFAULT_STUDENTS: StudentProfile[] = [
  { id: 's1', name: 'Aisyah', gender: 'girl' },
  { id: 's2', name: 'Faiz', gender: 'boy' },
  { id: 's3', name: 'Zahra', gender: 'girl' },
  { id: 's4', name: 'Rayyan', gender: 'boy' },
  { id: 's5', name: 'Nadia', gender: 'girl' },
  { id: 's6', name: 'Hafiz', gender: 'boy' },
  { id: 's7', name: 'Khadijah', gender: 'girl' },
  { id: 's8', name: 'Arkan', gender: 'boy' },
];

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
  1: 'satu', 2: 'dua', 3: 'tiga', 4: 'empat', 5: 'lima',
  6: 'enam', 7: 'tujuh', 8: 'delapan', 9: 'sembilan', 10: 'sepuluh',
  11: 'sebelas', 12: 'dua belas', 13: 'tiga belas', 14: 'empat belas', 15: 'lima belas',
  16: 'enam belas', 17: 'tujuh belas', 18: 'delapan belas', 19: 'sembilan belas', 20: 'dua puluh',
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
   KOMPONEN TOMBOL GELEMBUNG KACA BENING (PERSIS IKON ASET KELOMPOK)
   ========================================================================= */
const BubbleAssetButton: React.FC<{
  assetSrc?: string;
  alt: string;
  title: string;
  onClick: () => void;
  sizeClass?: string;
  badge?: string;
  fallbackSvg: React.ReactNode;
}> = ({
  assetSrc,
  alt,
  title,
  onClick,
  sizeClass = 'w-14 h-14 sm:w-16 sm:h-16 md:w-[70px] md:h-[70px]',
  badge,
  fallbackSvg,
}) => {
    const [imgFailed, setImgFailed] = useState(false);

    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        aria-label={alt}
        className={`relative ${sizeClass} rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer select-none shrink-0`}
      >
        {assetSrc && !imgFailed ? (
          <img
            src={assetSrc}
            alt={alt}
            draggable={false}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-contain pointer-events-none select-none drop-shadow-[0_6px_12px_rgba(3,35,66,0.38)]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center drop-shadow-[0_6px_12px_rgba(3,35,66,0.38)]">
            {fallbackSvg}
          </div>
        )}
        {badge && (
          <span className="absolute -bottom-1 -right-1 bg-[#facc15] text-[#082032] border-2 border-white font-extrabold text-[10px] sm:text-xs px-1.5 py-0.2 rounded-full shadow">
            {badge}
          </span>
        )}
      </button>
    );
  };

/* =========================================================================
   AVATAR MURID, MASKOT PENYU & BINTANG
   ========================================================================= */
const StudentAvatarSVG: React.FC<{ gender: 'girl' | 'boy'; dimmed?: boolean }> = ({
  gender,
  dimmed = false,
}) => (
  <svg
    viewBox="0 0 100 100"
    className={`w-14 h-14 sm:w-16 sm:h-16 transition-all ${dimmed ? 'grayscale opacity-65' : ''}`}
  >
    <defs>
      <linearGradient id="avatarHair" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#818cf8" />
        <stop offset="100%" stopColor="#4f46e5" />
      </linearGradient>
      <linearGradient id="avatarSkin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f5f3ff" />
        <stop offset="100%" stopColor="#ddd6fe" />
      </linearGradient>
      <linearGradient id="avatarShirt" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#a5b4fc" />
        <stop offset="100%" stopColor="#6366f1" />
      </linearGradient>
    </defs>

    {gender === 'girl' && (
      <path d="M24 44 C22 24, 78 24, 76 44 L80 72 C68 76, 32 76, 20 72 Z" fill="url(#avatarHair)" />
    )}

    <path d="M26 88 C26 70, 74 70, 74 88 Z" fill="url(#avatarShirt)" />
    <path d="M44 71 L50 86 L56 71 Z" fill="#4338ca" />

    <circle cx="50" cy="46" r="20" fill="url(#avatarSkin)" />

    {gender === 'girl' ? (
      <>
        <path d="M30 44 C30 25, 70 25, 70 44 C64 33, 52 33, 46 40 C40 33, 33 36, 30 44 Z" fill="url(#avatarHair)" />
        <rect x="62" y="29" width="8" height="3.5" rx="1.7" transform="rotate(24 62 29)" fill="#c7d2fe" />
      </>
    ) : (
      <path d="M29 44 C29 22, 71 22, 71 43 C66 32, 56 32, 50 36 C42 30, 34 34, 29 44 Z" fill="url(#avatarHair)" />
    )}

    <circle cx="43" cy="47" r="2.2" fill="#312e81" />
    <circle cx="57" cy="47" r="2.2" fill="#312e81" />
    <path d="M45 54 Q50 58 55 54" stroke="#4338ca" strokeWidth="2.2" strokeLinecap="round" fill="none" />
  </svg>
);

const TurtleMascotSVG: React.FC<{ celebrating?: boolean }> = ({ celebrating = false }) => (
  <svg className="w-full h-full drop-shadow-[0_6px_12px_rgba(3,25,48,0.45)]" viewBox="0 0 160 150">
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
  <svg className={`${className} ${earned ? 'drop-shadow-[0_4px_0_#b45309]' : ''}`} viewBox="0 0 64 64">
    {earned && (
      <defs>
        <linearGradient id="goldStarEdu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>
      </defs>
    )}
    <path
      d="M32 5 L39.8 21.2 L57.6 23.6 L44.6 36 L47.8 53.7 L32 45.2 L16.2 53.7 L19.4 36 L6.4 23.6 L24.2 21.2 Z"
      fill={earned ? 'url(#goldStarEdu)' : '#334155'}
      stroke={earned ? '#fef9c3' : '#64748b'}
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
  turnBannerSlot?: React.ReactNode;
}

export const NumberOrderingGame: React.FC<NumberOrderingGameProps> = ({
  onProgressSync,
  turnBannerSlot,
}) => {
  const handleExitToGameCenter = useCallback(() => {
    if (typeof window !== 'undefined' && window.location.pathname.includes('/game-center')) {
      window.location.assign('/game-center');
    } else {
      setScreen('modes');
    }
  }, []);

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

  // Alur Layar & Manajemen Daftar Murid
  const [screen, setScreen] = useState<ScreenView>('modes');
  const [gameType, setGameType] = useState<GameType>('sort');
  const [playMode, setPlayMode] = useState<PlayMode>('individual');
  const [students, setStudents] = useState<StudentProfile[]>(DEFAULT_STUDENTS);
  const [playedStudentIds, setPlayedStudentIds] = useState<string[]>([]);
  const [activePlayerIds, setActivePlayerIds] = useState<[string, string]>(['s1', 's2']);

  useEffect(() => {
    let active = true;
    fetchKioskStudents().then((kioskList) => {
      if (!active || !kioskList || kioskList.length === 0) return;
      const mapped: StudentProfile[] = kioskList.map((item, idx) => ({
        id: item.id,
        name: item.nickname || `Siswa ${idx + 1}`,
        gender: idx % 2 === 0 ? 'girl' : 'boy',
      }));
      setStudents(mapped);
      setActivePlayerIds([mapped[0].id, (mapped[1] ?? mapped[0]).id]);
    });
    return () => {
      active = false;
    };
  }, []);
  const [activePlayerTurn, setActivePlayerTurn] = useState<1 | 2>(1);
  const [playerScores, setPlayerScores] = useState<{ p1: number; p2: number }>({ p1: 0, p2: 0 });
  const [showRosterModal, setShowRosterModal] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState<boolean>(false);
  const [nextStudentAnnouncement, setNextStudentAnnouncement] = useState<{
    student: StudentProfile;
    turnNumber: 1 | 2;
  } | null>(null);

  // State Gameplay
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

  // Pointer Drag State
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

  const audioCtxRef = useRef<AudioContext | null>(null);
  const preferredVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const speakTimerRef = useRef<number | null>(null);

  const resolveIndonesianVoice = useCallback((): SpeechSynthesisVoice | null => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    // Prioritaskan voice Bahasa Indonesia resmi (Google Bahasa Indonesia / Microsoft Gadis)
    const idVoices = voices.filter((v) => {
      const lang = (v.lang || '').toLowerCase().replace('_', '-');
      return lang === 'id-id' || lang.startsWith('id-') || lang === 'id';
    });

    const chosen =
      idVoices.find((v) => /google bahasa indonesia/i.test(v.name)) ||
      idVoices.find((v) => /gadis|damayanti/i.test(v.name)) ||
      idVoices[0] ||
      null;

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

  const volumeRatio = persisted.soundEnabled ? Math.max(0, Math.min(1, persisted.volumePercent / 100)) : 0;

  const playBubblePop = useCallback(
    (baseFreq = 540) => {
      if (volumeRatio <= 0) return;
      ensureAudioCtx();
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.48, now + 0.09);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18 * volumeRatio, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    },
    [volumeRatio, ensureAudioCtx]
  );

  const playWhooshDrop = useCallback(() => {
    if (volumeRatio <= 0) return;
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
    gain.gain.linearRampToValueAtTime(0.16 * volumeRatio, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }, [volumeRatio, ensureAudioCtx]);

  const playSoftGentleWrong = useCallback(() => {
    if (volumeRatio <= 0) return;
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
      gain.gain.linearRampToValueAtTime(0.16 * volumeRatio, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    });
  }, [volumeRatio, ensureAudioCtx]);

  const playSuccessFanfare = useCallback(() => {
    if (volumeRatio <= 0) return;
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
      gain.gain.linearRampToValueAtTime(0.2 * volumeRatio, now + 0.02);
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
      if (volumeRatio <= 0 || !text) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

      if (speakTimerRef.current) {
        window.clearTimeout(speakTimerRef.current);
      }
      window.speechSynthesis.cancel();

      // Beri jeda singkat 55ms setelah cancel() agar awal suku kata vokal ("e" pada empat/enam) tidak terpotong di localhost
      speakTimerRef.current = window.setTimeout(() => {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'id-ID';
        const voice = preferredVoiceRef.current || resolveIndonesianVoice();
        if (voice) utter.voice = voice;

        // Gunakan pitch & rate normal-ramah anak agar artikulasi vokal awal tetap jernih di TTS desktop/localhost
        utter.pitch = isShortNumber ? 1.12 : 1.15;
        utter.rate = isShortNumber ? 0.96 : 1.05;
        utter.volume = volumeRatio;
        window.speechSynthesis.speak(utter);
      }, 55);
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

  // Acak murid berikutnya dari yang belum bermain
  const pickRandomNextStudent = useCallback(
    (excludeIds: string[]): StudentProfile => {
      const unplayed = students.filter((s) => !excludeIds.includes(s.id));
      const pool = unplayed.length > 0 ? unplayed : students;
      return pool[Math.floor(Math.random() * pool.length)];
    },
    [students]
  );

  // Guru memilih murid pertama dari daftar
  const handleSelectFirstStudent = (student: StudentProfile) => {
    playBubblePop(600);
    const secondRandom = pickRandomNextStudent([student.id]);
    setActivePlayerIds([student.id, secondRandom.id]);
    setPlayedStudentIds((prev) => (prev.includes(student.id) ? prev : [...prev, student.id]));
    setActivePlayerTurn(1);
    setPlayerScores({ p1: 0, p2: 0 });
    speakText(`Giliran pertama, ${student.name}! Ayo pilih level permainan!`, false);
    setScreen('levels');
  };

  // Reset daftar murid agar kembali aktif semua
  const handleResetStudents = () => {
    playBubblePop(480);
    setPlayedStudentIds([]);
    setActivePlayerTurn(1);
    setPlayerScores({ p1: 0, p2: 0 });
    speakText('Daftar murid berhasil direset! Silakan pilih murid yang maju duluan.', false);
  };

  const currentStudent =
    students.find((s) => s.id === (activePlayerTurn === 1 ? activePlayerIds[0] : activePlayerIds[1])) ||
    students[0];

  // Mulai Level Baru
  const startLevel = useCallback(
    (levelNum: number, targetGameType: GameType = gameType, playerOverride?: StudentProfile) => {
      const activeStudent = playerOverride || currentStudent;
      setShowPauseModal(false);
      setCompleteStars(null);
      setSelectedCardId(null);
      setAttempts(0);
      setHintTargetSlot(null);
      setHintTargetCardId(null);
      setIsHintActive(false);

      if (targetGameType === 'missing') {
        const cfg = MISSING_LEVELS.find((l) => l.level === levelNum) || MISSING_LEVELS[0];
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
          cfg.missingCount === 1
            ? `Halo ${activeStudent.name}! Angka berapa yang hilang di kotak kosong itu?`
            : `Halo ${activeStudent.name}! Yuk lengkapi ${cfg.missingCount} angka yang hilang!`;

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
        setScreen('gameplay');
        speakText(prompt, false);
      } else {
        const cfg = SORT_LEVELS.find((l) => l.level === levelNum) || SORT_LEVELS[0];
        const order: SortOrder = persisted.sortMode === 'mixed' ? cfg.defaultOrder : persisted.sortMode;
        const pool = cfg.pools[Math.floor(Math.random() * cfg.pools.length)];
        const sorted = [...pool].sort((a, b) => a - b);
        const expected = order === 'desc' ? [...sorted].reverse() : sorted;

        let shuffled = [...pool];
        let guard = 0;
        do {
          shuffled = shuffleArray(shuffled);
          guard++;
        } while (guard < 15 && shuffled.every((val, idx) => val === expected[idx]));

        const prompt =
          order === 'asc'
            ? `Halo ${activeStudent.name}! Yuk, urutkan ${cfg.slotCount} angka ini dari yang terkecil!`
            : `Halo ${activeStudent.name}! Yuk, urutkan ${cfg.slotCount} angka ini dari yang terbesar!`;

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
          shuffled.map((value, idx) => ({
            id: `lvl${cfg.level}-c${idx}-${value}`,
            value,
            themeIndex: idx % 5,
            isPreset: false,
          }))
        );
        setTurtleText(prompt);
        setScreen('gameplay');
        speakText(prompt, false);
      }
    },
    [gameType, persisted.sortMode, speakText, currentStudent]
  );

  // Analisis Petunjuk Cerdas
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
      const maxLevels = gameType === 'missing' ? MISSING_LEVELS.length : SORT_LEVELS.length;

      setPlayerScores((prev) =>
        activePlayerTurn === 1
          ? { ...prev, p1: prev.p1 + earnedStars }
          : { ...prev, p2: prev.p2 + earnedStars }
      );

      setPlayedStudentIds((prev) =>
        prev.includes(currentStudent.id) ? prev : [...prev, currentStudent.id]
      );

      setPersisted((prev) => {
        const prevModeStars = prev.starsByMode[gameType] || {};
        const bestStars = Math.max(prevModeStars[currentLevel] || 0, earnedStars);
        const currUnlocked = prev.unlockedLevelByMode[gameType] || 1;
        const nextUnlocked =
          currentLevel >= currUnlocked && currentLevel < maxLevels ? currentLevel + 1 : currUnlocked;

        const payload: ProgressEventPayload = {
          eventId: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          gameId: gameType === 'missing' ? 'missing-numbers' : 'number-ordering',
          level: currentLevel,
          stars: bestStars,
          studentName: currentStudent.name,
          timestamp: new Date().toISOString(),
        };

        if (onProgressSync) {
          Promise.resolve(onProgressSync(payload)).catch(() => { });
        }

        void submitKioskGameResult({
          gameSlug: 'number-ordering',
          mode: playMode === 'individual' ? 'INDIVIDUAL' : 'COOPERATIVE',
          durationSeconds: 30,
          players: [
            {
              studentId: currentStudent.id,
              score: earnedStars * 10,
              correctCount: 1,
              missCount: Math.max(0, nextAttempts - 1),
            },
          ],
        });

        return {
          ...prev,
          unlockedLevelByMode: { ...prev.unlockedLevelByMode, [gameType]: nextUnlocked },
          starsByMode: {
            ...prev.starsByMode,
            [gameType]: { ...prevModeStars, [currentLevel]: bestStars },
          },
          pendingSyncQueue: [...prev.pendingSyncQueue, payload],
        };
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

  // Pointer Drag Handlers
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

  const renderCardContent = (cardObj: CardItem, isFloating: boolean, floatIndex: number) => {
    const svgUrl = ASSET_PATHS.numberCard(cardObj.value);
    const theme = CARD_COLOR_THEMES[(cardObj.value - 1) % CARD_COLOR_THEMES.length];
    const fontSizeClass =
      cardObj.value >= 10 ? 'text-4xl sm:text-5xl md:text-6xl' : 'text-5xl sm:text-6xl md:text-7xl';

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
      ? MISSING_LEVELS.find((l) => l.level === currentLevel) || MISSING_LEVELS[0]
      : SORT_LEVELS.find((l) => l.level === currentLevel) || SORT_LEVELS[0];

  const stepIndex =
    screen === 'modes'
      ? 1
      : screen === 'playmode'
        ? 2
        : screen === 'students'
          ? 3
          : 4;

  const isVolumeActive = persisted.soundEnabled && persisted.volumePercent > 0;

  return (
    <div className="relative h-dvh max-h-dvh w-full flex flex-col justify-between select-none overflow-hidden bg-gradient-to-b from-[#178bc1] via-[#0d5c8a] to-[#083554] text-white font-edu-body">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');

        .font-edu-display {
          font-family: 'Fredoka', 'Plus Jakarta Sans', sans-serif;
        }
        .font-edu-body {
          font-family: 'Plus Jakarta Sans', sans-serif;
        }
        @keyframes noCardFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .no-card-float {
          animation: noCardFloat 2.3s ease-in-out infinite;
        }
        @keyframes noTurtleFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-4px) rotate(1.5deg); }
        }
        .no-turtle-idle {
          animation: noTurtleFloat 3.2s ease-in-out infinite;
        }
        @keyframes noHintPulse {
          0%, 100% { transform: scale(1); box-shadow: 0 6px 0 #d97706, 0 0 0 0 rgba(250, 204, 21, 0.8); }
          50% { transform: scale(1.045); box-shadow: 0 6px 0 #d97706, 0 0 0 9px rgba(250, 204, 21, 0); }
        }
        .no-hint-pulse {
          animation: noHintPulse 1.15s ease-in-out infinite !important;
          border-color: #facc15 !important;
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

      {/* Latar Belakang Bawah Laut */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <img
          src={ASSET_PATHS.bgOcean}
          alt=""
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07263f]/35 via-transparent to-[#041b2e]/45" />
      </div>

      {/* SLOT BANNER GILIRAN TIM TERDISTRIBUSI */}
      {React.isValidElement(turnBannerSlot) && <div className="relative z-20">{turnBannerSlot}</div>}

      {/* =====================================================================
          HEADER SERAGAM EDUPLAY TK • BAWAH LAUT (IKON GELEMBUNG KACA BENING)
          ===================================================================== */}
      <header className="relative z-20 w-full max-w-[1440px] mx-auto px-4 sm:px-8 pt-2.5 sm:pt-3 pb-1 flex items-start justify-between gap-2 shrink-0">
        {/* Kiri: Tombol Gelembung Home & Back */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-[140px] sm:min-w-[175px]">
          <BubbleAssetButton
            assetSrc={ASSET_PATHS.iconHome}
            alt="Home"
            title="Beranda Game Center"
            onClick={() => {
              playBubblePop(460);
              setShowExitConfirmModal(true);
            }}
            fallbackSvg={
              <svg viewBox="0 0 96 96" className="w-full h-full">
                <defs>
                  <radialGradient id="bGlassHome" cx="35%" cy="28%" r="70%">
                    <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.92" />
                    <stop offset="42%" stopColor="#38bdf8" stopOpacity="0.68" />
                    <stop offset="85%" stopColor="#0284c7" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.98" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#bGlassHome)" stroke="#e0f2fe" strokeWidth="2.5" />
                <circle cx="48" cy="48" r="36" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" />
                <ellipse cx="32" cy="26" rx="13" ry="6.5" transform="rotate(-32 32 26)" fill="#ffffff" fillOpacity="0.72" />
                <circle cx="22" cy="38" r="2.8" fill="#ffffff" fillOpacity="0.7" />
                <path
                  d="M48 28 L31 43 H36 V62 C36 63.5 37 64.5 38.5 64.5 H44 V53 H52 V64.5 H57.5 C59 64.5 60 63.5 60 62 V43 H65 L48 28 Z"
                  fill="#ffffff"
                  stroke="#0369a1"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
            }
          />

          <BubbleAssetButton
            assetSrc={ASSET_PATHS.iconBack}
            alt="Back"
            title="Kembali"
            onClick={() => {
              playBubblePop(460);
              stopSpeech();
              if (screen === 'gameplay') setScreen('levels');
              else if (screen === 'levels') setScreen('students');
              else if (screen === 'students') setScreen('playmode');
              else if (screen === 'playmode') setScreen('modes');
              else setShowExitConfirmModal(true);
            }}
            fallbackSvg={
              <svg viewBox="0 0 96 96" className="w-full h-full">
                <defs>
                  <radialGradient id="bGlassBack" cx="35%" cy="28%" r="70%">
                    <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.92" />
                    <stop offset="42%" stopColor="#38bdf8" stopOpacity="0.68" />
                    <stop offset="85%" stopColor="#0284c7" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.98" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#bGlassBack)" stroke="#e0f2fe" strokeWidth="2.5" />
                <circle cx="48" cy="48" r="36" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" />
                <ellipse cx="32" cy="26" rx="13" ry="6.5" transform="rotate(-32 32 26)" fill="#ffffff" fillOpacity="0.72" />
                <circle cx="77" cy="22" r="5" fill="#e0f7fa" fillOpacity="0.85" stroke="#ffffff" strokeWidth="1.2" />
                <circle cx="84" cy="31" r="2.6" fill="#ffffff" fillOpacity="0.85" />
                <path
                  d="M45 31 L29 45.5 L45 60 V51.5 H53 C58.5 51.5 62.5 55 62.5 60.5 V63.5 C64.5 52.5 58 40.5 45 40.5 V31 Z"
                  fill="#ffffff"
                  stroke="#0369a1"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
            }
          />
        </div>

        {/* Tengah: Lencana Judul & Stepper Tahap */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="bg-[#08263e]/90 border-2 border-[#38bdf8]/45 rounded-2xl px-5 sm:px-9 py-1.5 sm:py-2 text-center shadow-[0_8px_20px_rgba(4,22,38,0.45)]">
            <p className="font-edu-display font-bold text-[10px] sm:text-xs tracking-[0.18em] text-[#7dd3fc] uppercase">
              TIRTANUSA TK • BAWAH LAUT
            </p>
            <h1 className="font-edu-display font-bold text-xl sm:text-3xl tracking-wide text-white leading-tight">
              NUMBER ORDERING
            </h1>
          </div>

          {screen !== 'gameplay' ? (
            <div className="inline-flex flex-wrap items-center justify-center gap-1.5 bg-[#08263e]/85 border border-white/15 rounded-full px-2 py-1 shadow-md">
              {[
                { num: 1, label: '1. Jenis Game' },
                { num: 2, label: '2. Mode Pemain' },
                { num: 3, label: '3. Pilih Murid' },
                { num: 4, label: '4. Pilih Level' },
              ].map((st) => {
                const isDone = stepIndex > st.num;
                const isCurrent = stepIndex === st.num;
                return (
                  <span
                    key={st.num}
                    className={`font-bold text-[11px] sm:text-xs px-3 py-0.5 rounded-full transition ${isCurrent
                        ? 'bg-[#22d3ee] text-[#06243b] shadow-sm'
                        : isDone
                          ? 'bg-[#134e4a]/80 text-[#5eead4]'
                          : 'text-slate-300'
                      }`}
                  >
                    {isDone ? `✓ ${st.label}` : st.label}
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="inline-flex flex-wrap items-center justify-center gap-2 bg-[#08263e]/90 border border-[#38bdf8]/40 rounded-full px-4 py-1 shadow-md">
              <span className="font-edu-display font-bold text-xs sm:text-sm text-[#facc15]">
                {activeLevelCfg.label}
              </span>
              <span className="text-white/40">•</span>
              <span className="font-bold text-xs sm:text-sm text-[#22d3ee]">
                {playMode === 'multiplayer'
                  ? `Giliran ${activePlayerTurn}: ${currentStudent.name} (⭐ ${activePlayerTurn === 1 ? playerScores.p1 : playerScores.p2
                  })`
                  : `Pemain: ${currentStudent.name}`}
              </span>
            </div>
          )}
        </div>

        {/* Kanan: Tombol Gelembung Suara, Pengaturan (Volume %), & Profil Murid */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-[140px] sm:min-w-[175px] justify-end">
          <BubbleAssetButton
            assetSrc={isVolumeActive ? ASSET_PATHS.iconSoundOn : ASSET_PATHS.iconSoundOff}
            alt="Suara"
            title={isVolumeActive ? 'Matikan Suara' : 'Aktifkan Suara'}
            onClick={() => {
              const nextVal = !persisted.soundEnabled;
              setPersisted((prev) => ({
                ...prev,
                soundEnabled: nextVal,
                volumePercent: nextVal && prev.volumePercent === 0 ? 70 : prev.volumePercent,
              }));
              if (nextVal) playBubblePop(600);
              else stopSpeech();
            }}
            fallbackSvg={
              <svg viewBox="0 0 96 96" className="w-full h-full">
                <defs>
                  <radialGradient id="bGlassSound" cx="35%" cy="28%" r="70%">
                    <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.92" />
                    <stop offset="42%" stopColor="#38bdf8" stopOpacity="0.68" />
                    <stop offset="85%" stopColor="#0284c7" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.98" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#bGlassSound)" stroke="#e0f2fe" strokeWidth="2.5" />
                <circle cx="48" cy="48" r="36" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" />
                <ellipse cx="32" cy="26" rx="13" ry="6.5" transform="rotate(-32 32 26)" fill="#ffffff" fillOpacity="0.72" />
                <circle cx="77" cy="22" r="5" fill="#e0f7fa" fillOpacity="0.85" stroke="#ffffff" strokeWidth="1.2" />
                <path
                  d="M31 41 H39 L49 32 V64 L39 55 H31 Z"
                  fill="#ffffff"
                  stroke="#0369a1"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                {isVolumeActive ? (
                  <>
                    <path d="M55 41 A10 10 0 0 1 55 55" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
                    <path d="M61 36 A17 17 0 0 1 61 60" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
                  </>
                ) : (
                  <path d="M56 41 L67 55 M67 41 L56 55" stroke="#fda4af" strokeWidth="3.5" strokeLinecap="round" />
                )}
              </svg>
            }
          />

          <BubbleAssetButton
            assetSrc={ASSET_PATHS.iconSettings}
            alt="Pengaturan"
            title={`Pengaturan Volume (${persisted.volumePercent}%)`}
            onClick={() => {
              playBubblePop(540);
              setShowSettingsModal(true);
            }}
            fallbackSvg={
              <svg viewBox="0 0 96 96" className="w-full h-full">
                <defs>
                  <radialGradient id="bGlassGear" cx="35%" cy="28%" r="70%">
                    <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.92" />
                    <stop offset="42%" stopColor="#38bdf8" stopOpacity="0.68" />
                    <stop offset="85%" stopColor="#0284c7" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.98" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#bGlassGear)" stroke="#e0f2fe" strokeWidth="2.5" />
                <circle cx="48" cy="48" r="36" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" />
                <ellipse cx="32" cy="26" rx="13" ry="6.5" transform="rotate(-32 32 26)" fill="#ffffff" fillOpacity="0.72" />
                <circle cx="77" cy="22" r="5" fill="#e0f7fa" fillOpacity="0.85" stroke="#ffffff" strokeWidth="1.2" />
                <path
                  d="M45 27 H51 L52.5 32.5 C54.2 33.1 55.8 34 57.2 35.1 L62.6 33.4 L65.6 38.6 L61.5 42.5 C61.9 44.3 62.1 46.1 62.1 48 C62.1 49.9 61.9 51.7 61.5 53.5 L65.6 57.4 L62.6 62.6 L57.2 60.9 C55.8 62 54.2 62.9 52.5 63.5 L51 69 H45 L43.5 63.5 C41.8 62.9 40.2 62 38.8 60.9 L33.4 62.6 L30.4 57.4 L34.5 53.5 C34.1 51.7 33.9 49.9 33.9 48 C33.9 46.1 34.1 44.3 34.5 42.5 L30.4 38.6 L33.4 33.4 L38.8 35.1 C40.2 34 41.8 33.1 43.5 32.5 L45 27 Z"
                  fill="#ffffff"
                  stroke="#0369a1"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <circle cx="48" cy="48" r="7.5" fill="#0284c7" stroke="#0369a1" strokeWidth="1.5" />
              </svg>
            }
          />

          <BubbleAssetButton
            alt="Daftar Siswa"
            title={`Siswa Maju: ${playedStudentIds.length} dari ${students.length} siswa`}
            badge={`${playedStudentIds.length}/${students.length}`}
            onClick={() => {
              playBubblePop(540);
              setShowRosterModal(true);
            }}
            fallbackSvg={
              <svg viewBox="0 0 96 96" className="w-full h-full">
                <defs>
                  <radialGradient id="bGlassUser" cx="35%" cy="28%" r="70%">
                    <stop offset="0%" stopColor="#e0f7fa" stopOpacity="0.92" />
                    <stop offset="42%" stopColor="#38bdf8" stopOpacity="0.68" />
                    <stop offset="85%" stopColor="#0284c7" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.98" />
                  </radialGradient>
                </defs>
                <circle cx="48" cy="48" r="42" fill="url(#bGlassUser)" stroke="#e0f2fe" strokeWidth="2.5" />
                <circle cx="48" cy="48" r="36" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" />
                <ellipse cx="32" cy="26" rx="13" ry="6.5" transform="rotate(-32 32 26)" fill="#ffffff" fillOpacity="0.72" />
                <circle cx="77" cy="22" r="5" fill="#e0f7fa" fillOpacity="0.85" stroke="#ffffff" strokeWidth="1.2" />
                <circle cx="48" cy="39" r="9.5" fill="#ffffff" stroke="#0369a1" strokeWidth="1.8" />
                <path
                  d="M32 63 C32 53.5 64 53.5 64 63 C64 65.5 61.5 66.5 58 66.5 H38 C34.5 66.5 32 65.5 32 63 Z"
                  fill="#ffffff"
                  stroke="#0369a1"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
            }
          />
        </div>
      </header>

      {/* =====================================================================
          AREA KONTEN UTAMA (PAS 1 LAYAR PENUH IFP)
          ===================================================================== */}
      <main className="relative z-10 flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-8 flex flex-col justify-center min-h-0 py-1.5 sm:py-2">
        {/* 1. PILIH JENIS PERMAINAN */}
        {screen === 'modes' && (
          <section className="w-full max-w-5xl mx-auto bg-[#0b253c]/90 backdrop-blur-md border-2 border-[#38bdf8]/35 rounded-[32px] p-5 sm:p-8 shadow-[0_20px_50px_rgba(3,18,34,0.6)] flex flex-col items-center text-center">
            <div className="flex items-center justify-center gap-3 mb-1">
              <div className="w-12 h-12 sm:w-14 sm:h-14 no-turtle-idle">
                <TurtleMascotSVG celebrating />
              </div>
              <h2 className="font-edu-display font-bold text-2xl sm:text-4xl text-white">
                Pilih Jenis Permainan
              </h2>
            </div>
            <p className="text-sm sm:text-base text-slate-200 max-w-xl mb-5 sm:mb-7">
              Tentukan aktivitas berhitung yang akan dimainkan anak pada papan interaktif IFP.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full">
              {/* Kartu 1: Susun Angka */}
              <button
                type="button"
                onClick={() => {
                  setGameType('sort');
                  playBubblePop(580);
                  setScreen('playmode');
                }}
                className="group bg-gradient-to-b from-[#0f5c96] to-[#0a3c66] hover:from-[#126cb0] hover:to-[#0d4a7d] border-[3px] border-[#facc15] rounded-[26px] p-5 sm:p-7 text-center shadow-[0_0_25px_rgba(250,204,21,0.22)] transition-all hover:-translate-y-1 active:translate-y-0.5 cursor-pointer flex flex-col items-center"
              >
                <div className="flex items-center justify-center gap-2 mb-4">
                  {[3, 1, 2].map((num) => {
                    const t = CARD_COLOR_THEMES[(num - 1) % CARD_COLOR_THEMES.length];
                    return (
                      <span
                        key={num}
                        className={`w-12 h-14 sm:w-14 sm:h-16 rounded-2xl bg-gradient-to-b ${t.bg} border-2 ${t.border} shadow-md flex items-center justify-center`}
                      >
                        <span
                          style={{ color: t.digit, WebkitTextStroke: '2.5px #ffffff', paintOrder: 'stroke fill' }}
                          className="font-edu-display font-bold text-2xl sm:text-3xl"
                        >
                          {num}
                        </span>
                      </span>
                    );
                  })}
                </div>
                <h3 className="font-edu-display font-bold text-2xl sm:text-3xl text-white">
                  Susun Angka
                </h3>
                <p className="font-bold text-xs sm:text-sm text-[#fde047] mt-1">
                  Urutkan Terkecil • Terbesar • Campuran
                </p>
                <p className="text-xs sm:text-sm text-slate-200 mt-2">
                  Melatih anak mengurutkan kartu angka secara berurutan dari terkecil hingga terbesar.
                </p>
              </button>

              {/* Kartu 2: Angka Hilang */}
              <button
                type="button"
                onClick={() => {
                  setGameType('missing');
                  playBubblePop(620);
                  setScreen('playmode');
                }}
                className="group bg-[#15344f]/85 hover:bg-[#1a4366] border-2 border-slate-400/45 hover:border-[#22d3ee] rounded-[26px] p-5 sm:p-7 text-center transition-all hover:-translate-y-1 active:translate-y-0.5 cursor-pointer flex flex-col items-center"
              >
                <div className="flex items-center justify-center gap-2 mb-4">
                  <span className="w-12 h-14 sm:w-14 sm:h-16 rounded-2xl bg-gradient-to-b from-[#64b5f6] to-[#2196f3] border-2 border-[#90caf9] shadow-md flex items-center justify-center">
                    <span
                      style={{ color: '#4fc3f7', WebkitTextStroke: '2.5px #ffffff', paintOrder: 'stroke fill' }}
                      className="font-edu-display font-bold text-2xl sm:text-3xl"
                    >
                      1
                    </span>
                  </span>
                  <span className="w-12 h-14 sm:w-14 sm:h-16 rounded-2xl bg-[#0b253c] border-2 border-dashed border-[#22d3ee] flex items-center justify-center">
                    <span className="font-edu-display font-bold text-2xl sm:text-3xl text-[#22d3ee]">
                      ?
                    </span>
                  </span>
                  <span className="w-12 h-14 sm:w-14 sm:h-16 rounded-2xl bg-gradient-to-b from-[#ffb74d] to-[#fb8c00] border-2 border-[#ffcc80] shadow-md flex items-center justify-center">
                    <span
                      style={{ color: '#ab47bc', WebkitTextStroke: '2.5px #ffffff', paintOrder: 'stroke fill' }}
                      className="font-edu-display font-bold text-2xl sm:text-3xl"
                    >
                      3
                    </span>
                  </span>
                </div>
                <h3 className="font-edu-display font-bold text-2xl sm:text-3xl text-white">
                  Angka Hilang
                </h3>
                <p className="font-bold text-xs sm:text-sm text-[#67e8f9] mt-1">
                  Lengkapi Barisan Angka Kosong
                </p>
                <p className="text-xs sm:text-sm text-slate-300 mt-2">
                  Melatih logika urutan bilangan dengan menemukan angka yang hilang di barisan.
                </p>
              </button>
            </div>
          </section>
        )}

        {/* 2. PILIH MODE PEMAIN (INDIVIDU vs MULTIPLAYER) */}
        {screen === 'playmode' && (
          <section className="w-full max-w-5xl mx-auto bg-[#0b253c]/90 backdrop-blur-md border-2 border-[#38bdf8]/35 rounded-[32px] p-5 sm:p-8 shadow-[0_20px_50px_rgba(3,18,34,0.6)] flex flex-col items-center text-center">
            <h2 className="font-edu-display font-bold text-2xl sm:text-4xl text-white">
              Pilih Mode Permainan
            </h2>
            <p className="text-sm sm:text-base text-slate-200 max-w-xl mt-1 mb-5 sm:mb-7">
              Tentukan apakah sesi dimainkan oleh 1 anak atau duel bergantian 2 anak bersamaan.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full">
              {/* Mode Individu */}
              <button
                type="button"
                onClick={() => {
                  setPlayMode('individual');
                  playBubblePop(580);
                  setScreen('students');
                }}
                className="bg-gradient-to-b from-[#0f5c96] to-[#0a3c66] hover:from-[#126cb0] hover:to-[#0d4a7d] border-[3px] border-[#facc15] rounded-[26px] p-5 sm:p-8 text-center shadow-[0_0_25px_rgba(250,204,21,0.22)] transition-all hover:-translate-y-1 active:translate-y-0.5 cursor-pointer flex flex-col items-center"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#22d3ee] text-[#06243b] flex items-center justify-center mb-4 shadow-md">
                  <svg className="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <h3 className="font-edu-display font-bold text-2xl sm:text-3xl text-white">
                  Individu
                </h3>
                <p className="font-bold text-xs sm:text-sm text-white mt-1">
                  1 Pemain • Layar Penuh
                </p>
                <p className="text-xs sm:text-sm text-slate-200 mt-2">
                  Cocok untuk latihan fokus satu anak di depan papan IFP.
                </p>
              </button>

              {/* Mode Multiplayer */}
              <button
                type="button"
                onClick={() => {
                  setPlayMode('multiplayer');
                  playBubblePop(620);
                  setScreen('students');
                }}
                className="bg-[#15344f]/85 hover:bg-[#1a4366] border-2 border-slate-400/45 hover:border-[#facc15] rounded-[26px] p-5 sm:p-8 text-center transition-all hover:-translate-y-1 active:translate-y-0.5 cursor-pointer flex flex-col items-center"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#facc15] text-[#06243b] flex items-center justify-center mb-4 shadow-md">
                  <svg className="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <h3 className="font-edu-display font-bold text-2xl sm:text-3xl text-white">
                  Multiplayer
                </h3>
                <p className="font-bold text-xs sm:text-sm text-white mt-1">
                  2 Pemain Bergantian • Skor Bintang
                </p>
                <p className="text-xs sm:text-sm text-slate-300 mt-2">
                  Bermain bergantian dua anak dengan penghitungan bintang otomatis!
                </p>
              </button>
            </div>
          </section>
        )}

        {/* 3. PILIH MURID YANG MAJU DULUAN (DIBERI JARAK LEGA DARI STEPPER ATAS) */}
        {screen === 'students' && (
          <section className="w-full max-w-5xl mx-auto flex flex-col justify-center mt-2 sm:mt-3">
            <div className="flex items-center justify-between gap-3 mb-3.5 sm:mb-4 px-1">
              <div className="bg-white/95 text-[#0f2942] font-edu-display font-bold text-base sm:text-xl px-5 sm:px-7 py-2 sm:py-2.5 rounded-full shadow-[0_6px_16px_rgba(3,22,40,0.35)]">
                Pilih Murid yang Maju Duluan
              </div>

              <button
                type="button"
                onClick={handleResetStudents}
                className="bg-gradient-to-b from-[#fb7185] to-[#e11d48] hover:from-[#f43f5e] hover:to-[#be123c] border-2 border-[#fecdd3] text-white font-edu-display font-bold text-sm sm:text-lg px-5 sm:px-7 py-2 sm:py-2.5 rounded-full shadow-[0_5px_0_#9f1239,0_8px_18px_rgba(3,22,40,0.35)] active:translate-y-0.5 transition cursor-pointer inline-flex items-center gap-2"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <polyline points="3 3 3 8 8 8" />
                </svg>
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full">
              {students.map((student) => {
                const isAlreadyPlayed = playedStudentIds.includes(student.id);
                return (
                  <button
                    key={student.id}
                    type="button"
                    disabled={isAlreadyPlayed}
                    onClick={() => handleSelectFirstStudent(student)}
                    className={`relative rounded-[24px] p-3 sm:p-4 flex flex-col items-center justify-center transition-all ${isAlreadyPlayed
                        ? 'bg-[#6495b3]/65 border-2 border-white/25 text-[#0f2942]/75 cursor-not-allowed'
                        : 'bg-white hover:bg-[#fffbeb] border-[4px] border-[#facc15] text-[#0f2942] shadow-[0_8px_0_#eab308,0_14px_24px_rgba(3,22,40,0.35)] hover:-translate-y-1 active:translate-y-0.5 cursor-pointer'
                      }`}
                  >
                    {isAlreadyPlayed && (
                      <span className="absolute top-2.5 right-2.5 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-slate-500/75 text-white flex items-center justify-center shadow-sm">
                        <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                    )}

                    <StudentAvatarSVG gender={student.gender} dimmed={isAlreadyPlayed} />
                    <span className="font-edu-display font-bold text-base sm:text-xl mt-1.5">
                      {student.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="text-center text-xs sm:text-sm text-[#bae6fd] font-bold mt-3">
              Guru cukup memilih murid pertama — murid berikutnya akan diacak otomatis oleh sistem!
            </p>
          </section>
        )}

        {/* 4. PILIH LEVEL */}
        {screen === 'levels' && (
          <section className="w-full max-w-5xl mx-auto bg-[#0b253c]/90 backdrop-blur-md border-2 border-[#38bdf8]/35 rounded-[32px] p-4 sm:p-7 shadow-[0_20px_50px_rgba(3,18,34,0.6)] flex flex-col items-center text-center">
            <h2 className="font-edu-display font-bold text-2xl sm:text-4xl text-white">
              {gameType === 'missing' ? 'Pilih Level Angka Hilang' : 'Pilih Level Susun Angka'}
            </h2>
            <p className="text-xs sm:text-base text-slate-200 mt-1 mb-4">
              Giliran bermain: <span className="text-[#facc15] font-bold">{currentStudent.name}</span> — Sentuh bola level untuk mulai!
            </p>

            {gameType === 'sort' && (
              <div className="inline-flex flex-wrap items-center justify-center gap-1.5 bg-[#15344f] border border-white/15 rounded-full p-1 mb-5">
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

            <div className="grid grid-cols-4 gap-3 sm:gap-5 max-w-3xl mx-auto w-full">
              {(gameType === 'missing' ? MISSING_LEVELS : SORT_LEVELS).map((cfg) => {
                const modeUnlocked = persisted.unlockedLevelByMode[gameType] || 1;
                const modeStars = persisted.starsByMode[gameType] || {};
                const maxLevels = gameType === 'missing' ? MISSING_LEVELS.length : SORT_LEVELS.length;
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
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex flex-col items-center justify-center transition-transform ${isCurrentTarget && isUnlocked
                          ? 'bg-gradient-to-b from-[#fef08a] via-[#facc15] to-[#eab308] border-[3px] border-white shadow-[0_0_20px_rgba(250,204,21,0.5)] text-[#06243b] hover:scale-105 cursor-pointer'
                          : isUnlocked
                            ? 'bg-gradient-to-b from-[#1e4976] to-[#113255] border-2 border-[#38bdf8] text-white hover:scale-105 cursor-pointer'
                            : 'bg-[#15344f]/60 border-2 border-slate-600/50 text-slate-400 opacity-75 cursor-not-allowed'
                        }`}
                    >
                      <span className="font-edu-display font-bold text-2xl sm:text-3xl leading-none">
                        {cfg.level}
                      </span>
                      <span className="text-[10px] font-bold opacity-85">{cfg.slotCount} Kotak</span>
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

            <div className="mt-4">
              <label className="inline-flex items-center gap-2 bg-[#15344f] border border-white/15 rounded-full px-4 py-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={persisted.demoMode}
                  onChange={(e) => {
                    setPersisted((prev) => ({ ...prev, demoMode: e.target.checked }));
                    playBubblePop(520);
                  }}
                  className="w-4 h-4 accent-[#22d3ee] cursor-pointer"
                />
                <span className="font-bold text-xs text-slate-200">Mode Demo (Buka Semua Level)</span>
              </label>
            </div>
          </section>
        )}

        {/* 5. GAMEPLAY */}
        {screen === 'gameplay' && (
          <section className="w-full max-w-5xl mx-auto flex-1 flex flex-col items-center justify-between min-h-0 py-1">
            {/* Maskot Penyu & Balon Instruksi */}
            <div className="w-full flex items-center justify-center gap-3 sm:gap-4 shrink-0">
              <div
                onClick={() => {
                  playBubblePop(540);
                  speakText(turtleText, false);
                }}
                title="Ketuk penyu untuk mendengar instruksi"
                className="no-turtle-idle w-16 h-16 sm:w-22 sm:h-22 shrink-0 flex items-center justify-center cursor-pointer"
              >
                <TurtleMascotSVG />
              </div>

              <div
                className={`bg-[#0b253c]/90 backdrop-blur-md border-2 rounded-2xl sm:rounded-full px-4 sm:px-6 py-2 sm:py-2.5 max-w-2xl flex items-center justify-between gap-3 transition ${isHintActive
                    ? 'border-[#facc15] shadow-[0_0_20px_rgba(250,204,21,0.3)]'
                    : 'border-[#38bdf8]/45 shadow-lg'
                  }`}
              >
                <p className="font-bold text-sm sm:text-lg text-white leading-snug">{turtleText}</p>
                <button
                  type="button"
                  onClick={() => {
                    playBubblePop(540);
                    speakText(turtleText, false);
                  }}
                  title="Dengarkan instruksi penyu"
                  className="shrink-0 w-9 h-9 rounded-full bg-[#22d3ee] text-[#06243b] flex items-center justify-center hover:scale-105 transition cursor-pointer"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Papan Slot & Kartu Angka */}
            <div
              key={boardShakeKey}
              className={`w-full space-y-2.5 sm:space-y-3.5 my-1 ${boardShakeKey > 0 ? 'no-shake' : ''}`}
            >
              {/* Baris Slot Target */}
              <div
                className={
                  slotCount === 3
                    ? 'grid grid-cols-3 gap-2.5 sm:gap-4 max-w-xl mx-auto'
                    : slotCount === 4
                      ? 'grid grid-cols-4 gap-2.5 sm:gap-4 max-w-3xl mx-auto'
                      : 'grid grid-cols-5 gap-2 sm:gap-4 max-w-4xl mx-auto'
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
                      className={`h-22 sm:h-26 md:h-28 rounded-[20px] border-[3px] flex flex-col items-center justify-center p-1.5 relative transition-all ${isDragHover
                          ? 'scale-105 border-[#facc15] bg-[#164e63]'
                          : isLocked && !isPreset
                            ? 'border-[#4ade80] bg-[#064e3b]/85'
                            : isWrong
                              ? 'border-[#fb7185] bg-[#4c0519]/85'
                              : 'border-[#38bdf8]/55 bg-[#0b253c]/85'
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
                            <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#22c55e] border-2 border-white text-white flex items-center justify-center shadow pointer-events-none">
                              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M5 13l4 4L19 7" />
                              </svg>
                            </span>
                          )}
                        </>
                      ) : gameType === 'missing' ? (
                        <>
                          <span className="font-edu-display font-bold text-2xl sm:text-3xl text-[#22d3ee] leading-none pointer-events-none">
                            ?
                          </span>
                          <span className="font-bold text-[11px] text-slate-300 mt-1 pointer-events-none">
                            Isi Angka
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-edu-display font-bold text-xl sm:text-2xl text-slate-300 leading-none pointer-events-none">
                            {i + 1}
                          </span>
                          <span className="font-bold text-[11px] text-slate-400 mt-0.5 pointer-events-none">
                            Slot
                          </span>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Baris Kartu Angka Pilihan */}
              <div
                className={
                  Math.max(unplacedCards.length, 3) <= 3
                    ? 'grid grid-cols-3 gap-2.5 sm:gap-4 max-w-xl mx-auto min-h-[88px] sm:min-h-[112px]'
                    : unplacedCards.length === 4
                      ? 'grid grid-cols-4 gap-2.5 sm:gap-4 max-w-3xl mx-auto min-h-[88px] sm:min-h-[112px]'
                      : 'grid grid-cols-5 gap-2 sm:gap-4 max-w-4xl mx-auto min-h-[88px] sm:min-h-[112px]'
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
                      className={`w-full h-22 sm:h-26 md:h-28 rounded-[20px] flex items-center justify-center relative cursor-grab active:cursor-grabbing transition-transform ${isSelected ? '-translate-y-1.5 scale-105 ring-4 ring-[#facc15]' : ''
                        } ${isHintCard ? 'no-hint-pulse' : ''} ${draggingCardId === cardObj.id ? 'opacity-35' : ''
                        }`}
                    >
                      {renderCardContent(cardObj, !isSelected, idx)}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tombol Aksi Bawah */}
            <div className="pb-1.5 flex flex-wrap items-center justify-center gap-3 sm:gap-4 shrink-0">
              <button
                type="button"
                onClick={handleTriggerHint}
                className="bg-[#facc15] hover:bg-[#fde047] text-[#06243b] font-edu-display font-bold text-base sm:text-xl px-6 sm:px-8 py-2.5 sm:py-3 rounded-full shadow-[0_5px_0_#ca8a04] active:translate-y-0.5 transition cursor-pointer inline-flex items-center gap-2"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2a7 7 0 0 0-4 12.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26A7 7 0 0 0 12 2zm-2 18a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-1h-4v1z" />
                </svg>
                <span>PETUNJUK</span>
              </button>

              <button
                type="button"
                onClick={handleCheckAnswer}
                className="bg-gradient-to-r from-[#22d3ee] to-[#38bdf8] hover:brightness-105 text-[#06243b] font-edu-display font-bold text-base sm:text-xl px-8 sm:px-12 py-2.5 sm:py-3 rounded-full shadow-[0_5px_0_#0284c7] active:translate-y-0.5 transition cursor-pointer"
              >
                CEK JAWABAN
              </button>

              <button
                type="button"
                onClick={() => {
                  playBubblePop(500);
                  startLevel(currentLevel, gameType);
                }}
                title="Acak ulang susunan soal pada level ini"
                className="bg-[#15344f] hover:bg-[#1e496e] border border-white/25 text-white font-edu-display font-bold text-base sm:text-lg px-5 py-2.5 sm:py-3 rounded-full active:translate-y-0.5 transition cursor-pointer inline-flex items-center gap-2"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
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
                className="bg-[#15344f] hover:bg-[#1e496e] border border-white/25 text-white font-edu-display font-bold text-base sm:text-lg px-5 py-2.5 sm:py-3 rounded-full active:translate-y-0.5 transition cursor-pointer"
              >
                Jeda
              </button>
            </div>
          </section>
        )}
      </main>

      {/* DRAG GHOST FLOATING CARD */}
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

      {/* POP-UP MODAL: KELUAR PERMAINAN? */}
      {showExitConfirmModal && (
        <div className="fixed inset-0 z-50 bg-[#031426]/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border-[5px] border-[#facc15] rounded-[32px] px-6 sm:px-8 py-7 sm:py-8 text-center shadow-[0_20px_50px_rgba(3,18,34,0.65)]">
            <h2 className="font-edu-display font-bold text-2xl sm:text-3xl text-[#1e1b4b] mb-2.5">
              Keluar Permainan?
            </h2>
            <p className="font-bold text-sm sm:text-base text-[#475569] leading-relaxed mb-6 max-w-xs mx-auto">
              Apakah kamu yakin ingin kembali ke menu utama?
            </p>

            <div className="flex items-center justify-center gap-3.5 sm:gap-4">
              <button
                type="button"
                onClick={() => {
                  playBubblePop(480);
                  setShowExitConfirmModal(false);
                }}
                className="flex-1 max-w-[155px] bg-[#e2e8f0] hover:bg-[#cbd5e1] border-2 border-[#cbd5e1] text-[#1e293b] font-edu-display font-bold text-base sm:text-lg py-3 rounded-2xl shadow-[0_4px_0_#94a3b8] active:translate-y-0.5 transition cursor-pointer"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={() => {
                  playBubblePop(540);
                  stopSpeech();
                  setShowExitConfirmModal(false);
                  handleExitToGameCenter();
                }}
                className="flex-1 max-w-[165px] bg-[#e11d48] hover:bg-[#be123c] border-2 border-[#be123c] text-white font-edu-display font-bold text-base sm:text-lg py-3 rounded-2xl shadow-[0_4px_0_#881337] active:translate-y-0.5 transition cursor-pointer"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POP-UP MODAL: PENGATURAN VOLUME (%) */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-[#031426]/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-lg bg-[#fffdf7] border-[5px] border-[#facc15] rounded-[34px] px-6 sm:px-9 pt-8 pb-8 text-center shadow-[0_20px_50px_rgba(3,18,34,0.65)]">
            <button
              type="button"
              onClick={() => {
                playBubblePop(480);
                setShowSettingsModal(false);
              }}
              aria-label="Tutup Pengaturan"
              className="absolute -top-4 -right-4 w-12 h-12 sm:w-14 sm:h-14 rounded-full hover:scale-105 active:scale-95 transition cursor-pointer"
            >
              <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-[0_6px_12px_rgba(3,35,66,0.38)]">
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

            <h2 className="font-edu-display font-bold text-2xl sm:text-4xl text-[#451a03] mb-6">
              Pengaturan
            </h2>

            <div className="bg-white border-2 border-[#fde68a] rounded-3xl p-4 sm:p-6 shadow-sm flex items-center gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0">
                <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-[0_4px_8px_rgba(3,35,66,0.28)]">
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
                  <circle cx="77" cy="22" r="5" fill="#e0f7fa" fillOpacity="0.85" stroke="#ffffff" strokeWidth="1.2" />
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
              </div>

              <div className="flex-1 text-left">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="font-edu-display font-bold text-lg sm:text-xl text-[#0f2942]">
                    Volume
                  </span>
                  <span className="font-edu-display font-bold text-lg sm:text-xl text-[#c2410c]">
                    {persisted.soundEnabled ? `${persisted.volumePercent}%` : '0%'}
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={persisted.soundEnabled ? persisted.volumePercent : 0}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setPersisted((prev) => ({
                      ...prev,
                      volumePercent: val,
                      soundEnabled: val > 0,
                    }));
                  }}
                  onMouseUp={() => playBubblePop(580)}
                  onTouchEnd={() => playBubblePop(580)}
                  className="w-full h-2.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#f59e0b]"
                />
              </div>
            </div>

            <div className="mt-7 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  playBubblePop(580);
                  setShowSettingsModal(false);
                }}
                title="Simpan & Lanjut"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full hover:scale-105 active:scale-95 transition cursor-pointer"
              >
                <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-[0_6px_12px_rgba(3,35,66,0.35)]">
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
                  <circle cx="77" cy="22" r="5" fill="#e0f7fa" fillOpacity="0.85" stroke="#ffffff" strokeWidth="1.2" />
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
        </div>
      )}

      {/* POP-UP MODAL: REKAP SISWA YANG SUDAH MAJU */}
      {showRosterModal && (
        <div className="fixed inset-0 z-50 bg-[#031426]/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0b253c] border-2 border-[#38bdf8] rounded-[28px] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-edu-display font-bold text-xl sm:text-2xl text-white">
                  Progres Siswa Maju
                </h2>
                <p className="text-xs sm:text-sm text-[#67e8f9] font-bold">
                  Sudah Maju: {playedStudentIds.length} dari {students.length} Siswa
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playBubblePop(480);
                  setShowRosterModal(false);
                }}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="w-full h-3 bg-[#15344f] rounded-full overflow-hidden mb-4">
              <div
                className="h-full bg-gradient-to-r from-[#22d3ee] to-[#facc15] transition-all"
                style={{ width: `${Math.round((playedStudentIds.length / students.length) * 100)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
              {students.map((s) => {
                const done = playedStudentIds.includes(s.id);
                return (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl border ${done
                        ? 'bg-[#064e3b]/60 border-[#34d399]/50 text-white'
                        : 'bg-[#15344f] border-white/10 text-slate-300'
                      }`}
                  >
                    <span className="font-bold text-sm">{s.name}</span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${done ? 'bg-[#22c55e] text-[#052e16]' : 'bg-white/10 text-slate-300'
                        }`}
                    >
                      {done ? 'Sudah Maju' : 'Belum'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleResetStudents}
                className="bg-[#e11d48] hover:bg-[#be123c] text-white font-edu-display font-bold text-sm px-5 py-2.5 rounded-full cursor-pointer"
              >
                Reset Daftar
              </button>
              <button
                type="button"
                onClick={() => {
                  playBubblePop(540);
                  setShowRosterModal(false);
                }}
                className="bg-[#22d3ee] text-[#06243b] font-edu-display font-bold text-sm px-6 py-2.5 rounded-full cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POP-UP MODAL: PENGUMUMAN PEMAIN BERIKUTNYA */}
      {nextStudentAnnouncement && (
        <div className="fixed inset-0 z-50 bg-[#031426]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0b253c] border-[3px] border-[#22d3ee] rounded-[30px] p-6 sm:p-8 text-center shadow-[0_0_40px_rgba(34,211,238,0.35)]">
            <span className="inline-block bg-[#22d3ee]/20 border border-[#22d3ee] text-[#67e8f9] font-edu-display font-bold text-xs sm:text-sm px-4 py-1 rounded-full mb-3">
              GILIRAN BERIKUTNYA • PEMAIN {nextStudentAnnouncement.turnNumber}
            </span>

            <h2 className="font-edu-display font-bold text-2xl sm:text-3xl text-white mb-2">
              Bersiap Bermain!
            </h2>
            <p className="text-sm text-slate-200 mb-4">
              Sistem memilih pemain berikutnya secara acak:
            </p>

            <div className="mx-auto w-40 bg-white border-[4px] border-[#facc15] rounded-[24px] p-4 flex flex-col items-center justify-center shadow-[0_8px_0_#eab308] mb-6">
              <StudentAvatarSVG gender={nextStudentAnnouncement.student.gender} />
              <span className="font-edu-display font-bold text-xl text-[#0f2942] mt-1.5">
                {nextStudentAnnouncement.student.name}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                const chosen = nextStudentAnnouncement.student;
                const turnNum = nextStudentAnnouncement.turnNumber;
                playBubblePop(600);
                setNextStudentAnnouncement(null);
                setActivePlayerTurn(turnNum);
                setPlayedStudentIds((prev) =>
                  prev.includes(chosen.id) ? prev : [...prev, chosen.id]
                );
                const maxLevels = gameType === 'missing' ? MISSING_LEVELS.length : SORT_LEVELS.length;
                const nextLvl =
                  playMode === 'multiplayer' && turnNum === 2
                    ? currentLevel
                    : currentLevel < maxLevels
                      ? currentLevel + 1
                      : 1;
                startLevel(nextLvl, gameType, chosen);
              }}
              className="w-full bg-gradient-to-r from-[#facc15] to-[#f59e0b] hover:brightness-105 text-[#06243b] font-edu-display font-bold text-xl sm:text-2xl py-3.5 rounded-full shadow-[0_5px_0_#b45309] active:translate-y-0.5 transition cursor-pointer"
            >
              Main
            </button>
          </div>
        </div>
      )}

      {/* POP-UP MODAL: JEDA */}
      {showPauseModal && (
        <div className="fixed inset-0 z-50 bg-[#031426]/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0b253c] border-2 border-[#38bdf8] rounded-[30px] p-6 sm:p-8 text-center shadow-2xl">
            <h2 className="font-edu-display font-bold text-2xl sm:text-3xl text-white mb-2">
              Game Dijeda
            </h2>
            <p className="text-sm sm:text-base text-slate-200 mb-6">
              Pemain aktif: <span className="text-[#facc15] font-bold">{currentStudent.name}</span>
            </p>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  playBubblePop(540);
                  setShowPauseModal(false);
                }}
                className="bg-[#22d3ee] text-[#06243b] font-edu-display font-bold text-lg py-3 rounded-full cursor-pointer"
              >
                Lanjut Bermain
              </button>
              <button
                type="button"
                onClick={() => {
                  playBubblePop(480);
                  startLevel(currentLevel, gameType);
                }}
                className="bg-[#15344f] border border-white/20 text-white font-edu-display font-bold text-lg py-3 rounded-full cursor-pointer"
              >
                Ulangi Level
              </button>
              <button
                type="button"
                onClick={() => {
                  playBubblePop(460);
                  stopSpeech();
                  setShowPauseModal(false);
                  setScreen('students');
                }}
                className="bg-[#facc15] text-[#06243b] font-edu-display font-bold text-lg py-3 rounded-full cursor-pointer"
              >
                Ganti Murid
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POP-UP MODAL: HEBAT SEKALI */}
      {completeStars !== null && (
        <div className="fixed inset-0 z-50 bg-[#031426]/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0b253c] border-[3px] border-[#facc15] rounded-[30px] p-6 sm:p-8 text-center shadow-[0_0_40px_rgba(250,204,21,0.3)]">
            <div className="w-24 h-24 mx-auto mb-2">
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

            <p className="text-sm sm:text-base text-slate-200 mb-5">
              Kamu berhasil menyelesaikan <span className="text-[#facc15] font-bold">{activeLevelCfg.label}</span>!
            </p>

            <button
              type="button"
              onClick={() => {
                playBubblePop(580);
                setCompleteStars(null);

                const nextRandomStudent = pickRandomNextStudent(playedStudentIds);

                if (playMode === 'multiplayer') {
                  if (activePlayerTurn === 1) {
                    setActivePlayerIds((prev) => [prev[0], nextRandomStudent.id]);
                    setNextStudentAnnouncement({ student: nextRandomStudent, turnNumber: 2 });
                    speakText(
                      `Giliran pemain kedua, ${nextRandomStudent.name}! Klik tombol main untuk mulai!`,
                      false
                    );
                  } else {
                    setActivePlayerIds((prev) => [nextRandomStudent.id, prev[1]]);
                    setNextStudentAnnouncement({ student: nextRandomStudent, turnNumber: 1 });
                    speakText(
                      `Giliran berikutnya adalah ${nextRandomStudent.name}! Klik tombol main untuk mulai!`,
                      false
                    );
                  }
                } else {
                  setActivePlayerIds((prev) => [nextRandomStudent.id, prev[1]]);
                  setNextStudentAnnouncement({ student: nextRandomStudent, turnNumber: 1 });
                  speakText(
                    `Giliran berikutnya adalah ${nextRandomStudent.name}! Klik tombol main untuk mulai!`,
                    false
                  );
                }
              }}
              className="w-full bg-gradient-to-r from-[#22d3ee] to-[#38bdf8] text-[#06243b] font-edu-display font-bold text-xl sm:text-2xl py-3.5 rounded-full shadow-[0_5px_0_#0284c7] active:translate-y-0.5 transition cursor-pointer"
            >
              Lanjut Giliran Berikutnya
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NumberOrderingGame;