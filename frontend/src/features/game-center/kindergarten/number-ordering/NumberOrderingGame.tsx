import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getAssetUrl, getBackgroundAssetUrl, getGameAssetUrl } from '@/utils/asset.util';

/* =========================================================================
   RESOLVER ASET PROYEK (via asset.util untuk kompatibilitas Vite production/Netlify)
   - Kartu angka: games/kindergarten/number-ordering/angka/card-{n}.svg
   - Latar laut: backgrounds/games/bg-1.webp
   - Ikon tombol: icons/btn-{nama}.svg
   ========================================================================= */
const ASSET_PATHS = {
  numberCard: (num: number) =>
    getGameAssetUrl('kindergarten', 'number-ordering', `angka/card-${num}.svg`),
  bgOcean: getBackgroundAssetUrl('games', 'bg-1.webp'),
  iconHome: getAssetUrl('icons/btn-home.svg'),
  iconBack: getAssetUrl('icons/btn-back.svg'),
  iconSoundOn: getAssetUrl('icons/btn-sound-on.svg'),
  iconSoundOff: getAssetUrl('icons/btn-sound-off.svg'),
};

const CARD_COLOR_THEMES = [
  { bg: 'from-[#b39ddb] to-[#9575cd]', border: 'border-[#d1c4e9]', shadow: 'shadow-[0_6px_0_#673ab7]', digit: '#ff6ea8', digitShadow: '#c2185b' },
  { bg: 'from-[#ffd54f] to-[#ffb300]', border: 'border-[#ffe082]', shadow: 'shadow-[0_6px_0_#ef6c00]', digit: '#ffca28', digitShadow: '#e65100' },
  { bg: 'from-[#ffb74d] to-[#fb8c00]', border: 'border-[#ffcc80]', shadow: 'shadow-[0_6px_0_#e65100]', digit: '#ab47bc', digitShadow: '#6a1b9a' },
  { bg: 'from-[#81c784] to-[#4caf50]', border: 'border-[#a5d6a7]', shadow: 'shadow-[0_6px_0_#2e7d32]', digit: '#76ff03', digitShadow: '#2e7d32' },
  { bg: 'from-[#64b5f6] to-[#2196f3]', border: 'border-[#90caf9]', shadow: 'shadow-[0_6px_0_#1565c0]', digit: '#4fc3f7', digitShadow: '#0277bd' },
];

type GameType = 'sort' | 'missing';
type PlayMode = 'individual' | 'multiplayer';
type SortOrder = 'asc' | 'desc';
type SortModeOption = 'asc' | 'desc' | 'mixed';
type ScreenView = 'modes' | 'playmode' | 'levels' | 'gameplay';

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
  timestamp: string;
}

interface PersistedState {
  unlockedLevelByMode: Record<GameType, number>;
  starsByMode: Record<GameType, Record<number, number>>;
  soundEnabled: boolean;
  demoMode: boolean;
  sortMode: SortModeOption;
  pendingSyncQueue: ProgressEventPayload[];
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
  1: 'satu!', 2: 'dua!', 3: 'tiga!', 4: 'empat!', 5: 'lima!',
  6: 'enam!', 7: 'tujuh!', 8: 'delapan!', 9: 'sembilan!', 10: 'sepuluh!',
  11: 'sebelas!', 12: 'dua belas!', 13: 'tiga belas!', 14: 'empat belas!', 15: 'lima belas!',
  16: 'enam belas!', 17: 'tujuh belas!', 18: 'delapan belas!', 19: 'sembilan belas!', 20: 'dua puluh!',
};

const STORAGE_KEY = 'eduplay_number_ordering_v2';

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
   KOMPONEN SVG MASKOT PENYU & BINTANG
   ========================================================================= */
const TurtleMascotSVG: React.FC<{ celebrating?: boolean }> = ({ celebrating = false }) => (
  <svg className="w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.4)]" viewBox="0 0 160 150">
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
  <svg className={`${className} ${earned ? 'drop-shadow-[0_4px_0_#b45309]' : 'opacity-45'}`} viewBox="0 0 64 64">
    {earned && (
      <defs>
        <linearGradient id="goldStarOceanDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>
      </defs>
    )}
    <path
      d="M32 5 L39.8 21.2 L57.6 23.6 L44.6 36 L47.8 53.7 L32 45.2 L16.2 53.7 L19.4 36 L6.4 23.6 L24.2 21.2 Z"
      fill={earned ? 'url(#goldStarOceanDark)' : '#334155'}
      stroke={earned ? '#fef9c3' : '#64748b'}
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  </svg>
);

/* =========================================================================
   KOMPONEN UTAMA: NumberOrderingGame (Tampilan Seragam EduPlay TK • Bawah Laut)
   ========================================================================= */
export interface NumberOrderingGameProps {
  onProgressSync?: (payload: ProgressEventPayload) => Promise<void> | void;
  turnBannerSlot?: React.ReactNode;
}

export const NumberOrderingGame: React.FC<NumberOrderingGameProps> = ({
  onProgressSync,
  turnBannerSlot,
}) => {
  const [persisted, setPersisted] = useState<PersistedState>(() => {
    const defaults: PersistedState = {
      unlockedLevelByMode: { sort: 1, missing: 1 },
      starsByMode: { sort: {}, missing: {} },
      soundEnabled: true,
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

  // Alur Layar:
  // 1. 'modes'    -> 1. Pilih Permainan (Susun Angka / Angka Hilang)
  // 2. 'playmode' -> 2. Mode Pemain (Individu / Multiplayer)
  // 3. 'levels'   -> 3. Pilih Level (Level 1 - 8)
  // 4. 'gameplay' -> Arena Bermain
  const [screen, setScreen] = useState<ScreenView>('modes');
  const [gameType, setGameType] = useState<GameType>('sort');
  const [playMode, setPlayMode] = useState<PlayMode>('individual');
  const [activePlayer, setActivePlayer] = useState<1 | 2>(1);
  const [playerScores, setPlayerScores] = useState<{ p1: number; p2: number }>({ p1: 0, p2: 0 });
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

  // Audio & Speech Synthesis
  const audioCtxRef = useRef<AudioContext | null>(null);
  const preferredVoiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;
      const idVoices = voices.filter((v) => (v.lang || '').toLowerCase().includes('id'));
      preferredVoiceRef.current =
        idVoices.find((v) => /gadis|damayanti|google|female|woman|child|anak/i.test(v.name)) ||
        idVoices[0] ||
        voices.find((v) => /female|woman|girl/i.test(v.name)) ||
        voices[0];
    };
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }, []);

  const ensureAudioCtx = useCallback(() => {
    if (!audioCtxRef.current && typeof window !== 'undefined') {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) audioCtxRef.current = new Ctx();
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, []);

  const playBubblePop = useCallback(
    (baseFreq = 540) => {
      if (!persisted.soundEnabled) return;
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
      gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    },
    [persisted.soundEnabled, ensureAudioCtx]
  );

  const playWhooshDrop = useCallback(() => {
    if (!persisted.soundEnabled) return;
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
    gain.gain.linearRampToValueAtTime(0.12, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }, [persisted.soundEnabled, ensureAudioCtx]);

  const playSoftGentleWrong = useCallback(() => {
    if (!persisted.soundEnabled) return;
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
      gain.gain.linearRampToValueAtTime(0.13, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    });
  }, [persisted.soundEnabled, ensureAudioCtx]);

  const playSuccessFanfare = useCallback(() => {
    if (!persisted.soundEnabled) return;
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
      gain.gain.linearRampToValueAtTime(0.16, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    });
  }, [persisted.soundEnabled, ensureAudioCtx]);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakText = useCallback(
    (text: string, isShortNumber = false) => {
      if (!persisted.soundEnabled || !text) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'id-ID';
      if (preferredVoiceRef.current) utter.voice = preferredVoiceRef.current;
      utter.pitch = isShortNumber ? 1.46 : 1.4;
      utter.rate = isShortNumber ? 1.28 : 1.22;
      utter.volume = 1.0;
      window.speechSynthesis.speak(utter);
    },
    [persisted.soundEnabled]
  );

  const speakNumber = useCallback(
    (num: number) => {
      const word = NUMBER_WORDS_ID[num] || `${num}!`;
      speakText(word, true);
    },
    [speakText]
  );

  const handleExitToGameCenter = () => {
    stopSpeech();
    if (typeof window !== 'undefined' && window.location.pathname.includes('/game-center/play')) {
      window.location.href = '/game-center';
    } else {
      setScreen('modes');
    }
  };

  // Mulai Level Baru (Susun Angka atau Angka Hilang)
  const startLevel = useCallback(
    (levelNum: number, targetGameType: GameType = gameType) => {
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
            ? 'Halo teman! Angka berapa yang hilang di kotak kosong itu?'
            : `Halo teman! Yuk lengkapi ${cfg.missingCount} angka yang hilang di barisan ini!`;

        const turnPrefix = playMode === 'multiplayer' ? `Giliran Pemain ${activePlayer}! ` : '';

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
        setTurtleText(turnPrefix + prompt);
        setScreen('gameplay');
        speakText(turnPrefix + prompt, false);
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
            ? `Halo teman! Yuk, urutkan ${cfg.slotCount} angka ini dari yang terkecil!`
            : `Halo teman! Yuk, urutkan ${cfg.slotCount} angka ini dari yang terbesar!`;

        const turnPrefix = playMode === 'multiplayer' ? `Giliran Pemain ${activePlayer}! ` : '';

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
        setTurtleText(turnPrefix + prompt);
        setScreen('gameplay');
        speakText(turnPrefix + prompt, false);
      }
    },
    [gameType, playMode, activePlayer, persisted.sortMode, speakText]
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
          timestamp: new Date().toISOString(),
        };

        if (onProgressSync) {
          Promise.resolve(onProgressSync(payload)).catch(() => {});
        }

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

      if (playMode === 'multiplayer') {
        setPlayerScores((prev) => ({
          p1: activePlayer === 1 ? prev.p1 + earnedStars : prev.p1,
          p2: activePlayer === 2 ? prev.p2 + earnedStars : prev.p2,
        }));
      }

      playSuccessFanfare();
      speakText(
        playMode === 'multiplayer'
          ? `Hore! Pemain ${activePlayer} hebat sekali! Berhasil menyelesaikan level ini!`
          : 'Hore! Hebat sekali! Kamu berhasil menyelesaikan level ini!',
        false
      );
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

  // Render Kartu Angka (SVG card-{n}.svg dari asetmu + fallback warna cerah)
  const renderCardContent = (cardObj: CardItem, isFloating: boolean, floatIndex: number) => {
    const svgUrl = ASSET_PATHS.numberCard(cardObj.value);
    const theme = CARD_COLOR_THEMES[(cardObj.value - 1) % CARD_COLOR_THEMES.length];
    const fontSizeClass =
      cardObj.value >= 10 ? 'text-4xl sm:text-5xl md:text-6xl' : 'text-5xl sm:text-6xl md:text-7xl';

    return (
      <div
        className={`w-full h-full rounded-[18px] bg-gradient-to-b ${theme.bg} border-[3.5px] ${theme.border} ${theme.shadow} flex items-center justify-center relative overflow-hidden ${
          isFloating ? 'no-card-float' : ''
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
          className={`no-font-display font-bold ${fontSizeClass} leading-none pointer-events-none`}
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

  const activeStepNumber =
    screen === 'modes' ? 1 : screen === 'playmode' ? 2 : screen === 'levels' ? 3 : 4;

  return (
    <div className="no-font-body relative h-[100dvh] w-full flex flex-col justify-between select-none overflow-hidden bg-[#062138] text-white">
      {turnBannerSlot && <div className="relative z-30 w-full shrink-0">{turnBannerSlot}</div>}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');
        .no-font-body {
          font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
        }
        .no-font-display {
          font-family: 'Fredoka', 'Plus Jakarta Sans', sans-serif;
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
          50% { transform: translateY(-5px) rotate(1.5deg); }
        }
        .no-turtle-idle {
          animation: noTurtleFloat 3.2s ease-in-out infinite;
        }
        @keyframes noHintPulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(250, 204, 21, 0.75); }
          50% { transform: scale(1.045); box-shadow: 0 0 0 9px rgba(250, 204, 21, 0); }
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

      {/* LATAR BELAKANG BAWAH LAUT (Menggunakan bg-1.webp dari asetmu) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <img
          src={ASSET_PATHS.bgOcean}
          alt=""
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#072642]/55 via-transparent to-[#04182b]/65" />
      </div>

      {/* HEADER ATAS SERAGAM DENGAN NUMBER RUSH (Tombol Home/Back kiri, Judul + Stepper tengah, Suara kanan) */}
      <header className="relative z-20 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-3 sm:pt-4 flex items-start justify-between gap-2 shrink-0">
        {/* Tombol Bulat Kiri: Home & Back */}
        <div className="flex items-center gap-2 sm:gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              playBubblePop(460);
              handleExitToGameCenter();
            }}
            title="Beranda Game Center"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#7dd3fc] to-[#0284c7] border-2 border-white/90 shadow-[0_4px_12px_rgba(2,132,199,0.5)] flex items-center justify-center hover:scale-105 active:scale-95 transition cursor-pointer overflow-hidden p-1.5"
          >
            <img
              src={ASSET_PATHS.iconHome}
              alt="Home"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fb = e.currentTarget.nextElementSibling as HTMLElement | null;
                if (fb) fb.style.display = 'block';
              }}
              className="w-full h-full object-contain"
            />
            <svg style={{ display: 'none' }} className="w-5 h-5 sm:w-6 sm:h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3.2L3 10.4V20.5C3 21.05 3.45 21.5 4 21.5H9.5V15C9.5 14.45 9.95 14 10.5 14H13.5C14.05 14 14.5 14.45 14.5 15V21.5H20C20.55 21.5 21 21.05 21 20.5V10.4L12 3.2Z" />
            </svg>
          </button>

          {screen !== 'modes' && (
            <button
              type="button"
              onClick={() => {
                playBubblePop(460);
                stopSpeech();
                if (screen === 'gameplay') setScreen('levels');
                else if (screen === 'levels') setScreen('playmode');
                else setScreen('modes');
              }}
              title="Kembali"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#7dd3fc] to-[#0284c7] border-2 border-white/90 shadow-[0_4px_12px_rgba(2,132,199,0.5)] flex items-center justify-center hover:scale-105 active:scale-95 transition cursor-pointer overflow-hidden p-1.5"
            >
              <img
                src={ASSET_PATHS.iconBack}
                alt="Back"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const fb = e.currentTarget.nextElementSibling as HTMLElement | null;
                  if (fb) fb.style.display = 'block';
                }}
                className="w-full h-full object-contain"
              />
              <svg style={{ display: 'none' }} className="w-5 h-5 sm:w-6 sm:h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
          )}
        </div>

        {/* Tengah: Lencana Judul "EDUPLAY TK • BAWAH LAUT / NUMBER ORDERING" + Stepper */}
        <div className="flex flex-col items-center text-center">
          <div className="bg-[#09233a]/90 border border-[#38bdf8]/40 rounded-2xl px-5 sm:px-8 py-1.5 sm:py-2 shadow-[0_8px_20px_rgba(0,0,0,0.35)] backdrop-blur-md">
            <p className="text-[10px] sm:text-xs font-extrabold tracking-[0.2em] text-[#7dd3fc] uppercase">
              EDUPLAY TK • BAWAH LAUT
            </p>
            <h1 className="no-font-display font-bold text-xl sm:text-3xl tracking-wide text-white uppercase leading-tight">
              NUMBER ORDERING
            </h1>
          </div>

          {/* Stepper 3 Langkah seperti Number Rush */}
          {screen !== 'gameplay' ? (
            <div className="mt-2 bg-[#09233a]/85 border border-white/15 rounded-full p-1 inline-flex items-center gap-1 sm:gap-1.5 shadow-md backdrop-blur-md">
              {[
                { step: 1, label: '1. Jenis Game' },
                { step: 2, label: '2. Mode Pemain' },
                { step: 3, label: '3. Pilih Level' },
              ].map((item) => {
                const isCurrent = activeStepNumber === item.step;
                const isDone = activeStepNumber > item.step;
                return (
                  <span
                    key={item.step}
                    className={`px-3 sm:px-4 py-1 rounded-full text-xs sm:text-sm font-extrabold transition ${
                      isCurrent
                        ? 'bg-[#22d3ee] text-[#062138] shadow-sm'
                        : isDone
                        ? 'bg-[#0f4c5c] text-[#6ee7b7]'
                        : 'text-slate-300/80'
                    }`}
                  >
                    {isDone ? `✓ ${item.label}` : item.label}
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="mt-2 inline-flex flex-wrap items-center justify-center gap-2">
              <span className="bg-[#09233a]/90 border border-[#38bdf8]/40 px-4 py-1 rounded-full text-xs sm:text-sm font-extrabold text-[#22d3ee] tracking-wider">
                {activeLevelCfg.label}
              </span>
              {playMode === 'multiplayer' && (
                <div className="bg-[#09233a]/90 border border-[#facc15]/50 px-3.5 py-1 rounded-full inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold">
                  <span className={activePlayer === 1 ? 'text-[#22d3ee]' : 'text-slate-400'}>
                    P1: {playerScores.p1}★
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className={activePlayer === 2 ? 'text-[#facc15]' : 'text-slate-400'}>
                    P2: {playerScores.p2}★
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Tombol Bulat Kanan: Pause (saat gameplay) & Suara */}
        <div className="flex items-center gap-2 sm:gap-2.5 pt-1">
          {screen === 'gameplay' && (
            <button
              type="button"
              onClick={() => {
                playBubblePop(450);
                setShowPauseModal(true);
              }}
              title="Jeda Permainan"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#7dd3fc] to-[#0284c7] border-2 border-white/90 shadow-[0_4px_12px_rgba(2,132,199,0.5)] flex items-center justify-center text-white hover:scale-105 active:scale-95 transition cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6.5" y="5" width="4" height="14" rx="1.5" />
                <rect x="13.5" y="5" width="4" height="14" rx="1.5" />
              </svg>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              const nextSound = !persisted.soundEnabled;
              setPersisted((prev) => ({ ...prev, soundEnabled: nextSound }));
              if (nextSound) playBubblePop(600);
              else stopSpeech();
            }}
            title={persisted.soundEnabled ? 'Matikan Suara' : 'Nyalakan Suara'}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#7dd3fc] to-[#0284c7] border-2 border-white/90 shadow-[0_4px_12px_rgba(2,132,199,0.5)] flex items-center justify-center hover:scale-105 active:scale-95 transition cursor-pointer overflow-hidden p-1.5"
          >
            <img
              src={persisted.soundEnabled ? ASSET_PATHS.iconSoundOn : ASSET_PATHS.iconSoundOff}
              alt="Audio"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fb = e.currentTarget.nextElementSibling as HTMLElement | null;
                if (fb) fb.style.display = 'block';
              }}
              className="w-full h-full object-contain"
            />
            <svg style={{ display: 'none' }} className="w-5 h-5 sm:w-6 sm:h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
            </svg>
          </button>
        </div>
      </header>

      {/* PANEL UTAMA KACA BIRU TUA (SAMA PERSIS GAYA NUMBER RUSH) */}
      <main className="relative z-10 flex-1 min-h-0 w-full max-w-5xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex flex-col">
        <div className="flex-1 min-h-0 w-full bg-[#0b253c]/90 border-2 border-[#38bdf8]/35 rounded-[28px] shadow-[0_18px_45px_rgba(0,0,0,0.48)] backdrop-blur-md px-5 sm:px-8 py-4 sm:py-6 flex flex-col justify-between overflow-hidden">
          {/* ===============================================================
              LANGKAH 1: PILIH JENIS PERMAINAN (SUSUN ANGKA / ANGKA HILANG)
              =============================================================== */}
          {screen === 'modes' && (
            <section className="flex-1 flex flex-col items-center justify-center text-center">
              <h2 className="no-font-display font-bold text-2xl sm:text-4xl text-white">
                Pilih Jenis Permainan
              </h2>
              <p className="text-slate-300 text-sm sm:text-base font-semibold mt-1 mb-5 sm:mb-7">
                Tentukan tantangan berhitung yang ingin dimainkan di papan IFP.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full max-w-4xl">
                {/* Kartu 1: Susun Angka (Bingkai Kuning Terang + Gradasi Biru seperti kartu Individu) */}
                <button
                  type="button"
                  onClick={() => {
                    setGameType('sort');
                    playBubblePop(580);
                    setScreen('playmode');
                  }}
                  className="group bg-gradient-to-b from-[#0867a8]/90 to-[#064575]/95 border-[3px] border-[#facc15] rounded-2xl p-5 sm:p-7 flex flex-col items-center text-center shadow-[0_0_25px_rgba(250,204,21,0.18)] hover:scale-[1.02] active:scale-[0.99] transition cursor-pointer"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#22d3ee] flex items-center justify-center gap-1.5 px-2 mb-3 sm:mb-4 shadow-md">
                    {[3, 1, 2].map((n) => (
                      <span
                        key={n}
                        className="no-font-display font-bold text-xl sm:text-2xl text-[#062138] bg-white/90 rounded-lg w-6 h-8 sm:w-7 sm:h-9 flex items-center justify-center"
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                  <h3 className="no-font-display font-bold text-2xl sm:text-3xl text-white">
                    Susun Angka
                  </h3>
                  <p className="text-sm sm:text-base font-extrabold text-white/95 mt-1">
                    Urutkan Angka • Terkecil &amp; Terbesar
                  </p>
                  <p className="text-xs sm:text-sm text-sky-200/85 mt-1.5 max-w-xs">
                    Susun kartu angka secara berurutan dari terkecil ke terbesar atau sebaliknya!
                  </p>
                </button>

                {/* Kartu 2: Angka Hilang (Bingkai Abu-abu Elegan seperti kartu Multiplayer) */}
                <button
                  type="button"
                  onClick={() => {
                    setGameType('missing');
                    playBubblePop(620);
                    setScreen('playmode');
                  }}
                  className="group bg-[#18334c]/80 hover:bg-[#1e3f5e]/90 border-2 border-slate-500/70 hover:border-[#facc15] rounded-2xl p-5 sm:p-7 flex flex-col items-center text-center hover:scale-[1.02] active:scale-[0.99] transition cursor-pointer"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#facc15] flex items-center justify-center gap-1.5 px-2 mb-3 sm:mb-4 shadow-md">
                    <span className="no-font-display font-bold text-xl sm:text-2xl text-[#062138] bg-white/90 rounded-lg w-6 h-8 sm:w-7 sm:h-9 flex items-center justify-center">
                      1
                    </span>
                    <span className="no-font-display font-bold text-xl sm:text-2xl text-[#062138] border-2 border-dashed border-[#062138] rounded-lg w-6 h-8 sm:w-7 sm:h-9 flex items-center justify-center">
                      ?
                    </span>
                    <span className="no-font-display font-bold text-xl sm:text-2xl text-[#062138] bg-white/90 rounded-lg w-6 h-8 sm:w-7 sm:h-9 flex items-center justify-center">
                      3
                    </span>
                  </div>
                  <h3 className="no-font-display font-bold text-2xl sm:text-3xl text-white">
                    Angka Hilang
                  </h3>
                  <p className="text-sm sm:text-base font-extrabold text-white/95 mt-1">
                    Lengkapi Barisan • Tebak Angka Kosong
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xs">
                    Cari dan lengkapi kartu angka yang hilang di tengah barisan berhitung!
                  </p>
                </button>
              </div>
            </section>
          )}

          {/* ===============================================================
              LANGKAH 2: PILIH MODE PEMAIN (INDIVIDU vs MULTIPLAYER)
              =============================================================== */}
          {screen === 'playmode' && (
            <section className="flex-1 flex flex-col items-center justify-center text-center">
              <h2 className="no-font-display font-bold text-2xl sm:text-4xl text-white">
                Pilih Mode Permainan
              </h2>
              <p className="text-slate-300 text-sm sm:text-base font-semibold mt-1 mb-5 sm:mb-7">
                Tentukan apakah sesi dimainkan oleh 1 anak atau duel 2 anak bersamaan.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full max-w-4xl">
                {/* Kartu Individu (Persis gaya screenshot Number Rush) */}
                <button
                  type="button"
                  onClick={() => {
                    setPlayMode('individual');
                    setActivePlayer(1);
                    playBubblePop(580);
                    speakText('Mode individu satu pemain!', false);
                    setScreen('levels');
                  }}
                  className="bg-gradient-to-b from-[#0867a8]/90 to-[#064575]/95 border-[3px] border-[#facc15] rounded-2xl p-5 sm:p-7 flex flex-col items-center text-center shadow-[0_0_25px_rgba(250,204,21,0.18)] hover:scale-[1.02] active:scale-[0.99] transition cursor-pointer"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#22d3ee] flex items-center justify-center text-[#062138] mb-3 sm:mb-4 shadow-md">
                    <svg className="w-9 h-9 sm:w-11 sm:h-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M5 20c0-3.5 3.1-6 7-6s7 2.5 7 6" />
                    </svg>
                  </div>
                  <h3 className="no-font-display font-bold text-2xl sm:text-3xl text-white">
                    Individu
                  </h3>
                  <p className="text-sm sm:text-base font-extrabold text-white/95 mt-1">
                    1 Pemain • Layar Penuh
                  </p>
                  <p className="text-xs sm:text-sm text-sky-200/85 mt-1.5 max-w-xs">
                    Cocok untuk latihan fokus satu anak di depan papan IFP.
                  </p>
                </button>

                {/* Kartu Multiplayer (Persis gaya screenshot Number Rush) */}
                <button
                  type="button"
                  onClick={() => {
                    setPlayMode('multiplayer');
                    setActivePlayer(1);
                    setPlayerScores({ p1: 0, p2: 0 });
                    playBubblePop(620);
                    speakText('Mode multiplayer dua pemain bergantian!', false);
                    setScreen('levels');
                  }}
                  className="bg-[#18334c]/80 hover:bg-[#1e3f5e]/90 border-2 border-slate-500/70 hover:border-[#facc15] rounded-2xl p-5 sm:p-7 flex flex-col items-center text-center hover:scale-[1.02] active:scale-[0.99] transition cursor-pointer"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#facc15] flex items-center justify-center text-[#062138] mb-3 sm:mb-4 shadow-md">
                    <svg className="w-10 h-10 sm:w-12 sm:h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="9" cy="8.5" r="3.2" />
                      <path d="M3 19.5c0-3 2.7-5.2 6-5.2s6 2.2 6 5.2" />
                      <path d="M16.5 6.5a3 3 0 0 1 0 5.5" />
                      <path d="M17.5 14.8c2.2.5 3.8 2.2 3.8 4.7" />
                    </svg>
                  </div>
                  <h3 className="no-font-display font-bold text-2xl sm:text-3xl text-white">
                    Multiplayer
                  </h3>
                  <p className="text-sm sm:text-base font-extrabold text-white/95 mt-1">
                    2 Pemain Bergantian • Papan IFP
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xs">
                    Pemain 1 dan Pemain 2 bergantian menyelesaikan level &amp; adu bintang!
                  </p>
                </button>
              </div>
            </section>
          )}

          {/* ===============================================================
              LANGKAH 3: PILIH LEVEL (LEVEL 1 - 8 DALAM PANEL GELAP ELEGAN)
              =============================================================== */}
          {screen === 'levels' && (
            <section className="flex-1 flex flex-col items-center justify-between text-center">
              <div>
                <h2 className="no-font-display font-bold text-2xl sm:text-4xl text-white">
                  {gameType === 'missing' ? 'Pilih Level Angka Hilang' : 'Pilih Level Susun Angka'}
                </h2>
                <p className="text-slate-300 text-xs sm:text-sm font-semibold mt-1">
                  Sentuh nomor level untuk mulai bermain ({playMode === 'multiplayer' ? 'Multiplayer 2 Pemain' : 'Individu 1 Pemain'}).
                </p>

                {/* Pilihan Urutan (Khusus Susun Angka) */}
                {gameType === 'sort' && (
                  <div className="mt-3 inline-flex flex-wrap items-center justify-center gap-1.5 bg-[#061829]/90 border border-white/15 rounded-full p-1">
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
                              ? 'px-4 py-1 rounded-full bg-[#22d3ee] text-[#062138] font-extrabold text-xs sm:text-sm cursor-pointer'
                              : 'px-4 py-1 rounded-full text-slate-300 hover:text-white font-bold text-xs sm:text-sm cursor-pointer'
                          }
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Grid 8 Level */}
              <div className="grid grid-cols-4 gap-3 sm:gap-5 w-full max-w-3xl my-2">
                {(gameType === 'missing' ? MISSING_LEVELS : SORT_LEVELS).map((cfg) => {
                  const modeUnlocked = persisted.unlockedLevelByMode[gameType] || 1;
                  const modeStars = persisted.starsByMode[gameType] || {};
                  const maxLevels = gameType === 'missing' ? MISSING_LEVELS.length : SORT_LEVELS.length;
                  const unlockedMax = persisted.demoMode ? maxLevels : modeUnlocked;
                  const isUnlocked = cfg.level <= unlockedMax;
                  const isCurrentTarget = cfg.level === Math.min(modeUnlocked, maxLevels);
                  const starsEarned = modeStars[cfg.level] || 0;

                  return (
                    <button
                      key={cfg.level}
                      type="button"
                      onClick={() => {
                        if (!isUnlocked) {
                          playSoftGentleWrong();
                          return;
                        }
                        playBubblePop(600);
                        startLevel(cfg.level, gameType);
                      }}
                      className={`rounded-2xl p-2.5 sm:p-3.5 flex flex-col items-center justify-center transition ${
                        isCurrentTarget && isUnlocked
                          ? 'bg-[#22d3ee] text-[#062138] border-2 border-[#facc15] shadow-[0_0_18px_rgba(34,211,238,0.4)] hover:scale-105 cursor-pointer'
                          : isUnlocked
                          ? 'bg-[#16344f] hover:bg-[#1e4669] text-white border border-sky-400/40 hover:scale-105 cursor-pointer'
                          : 'bg-[#0e2438]/70 text-slate-500 border border-slate-700/60 cursor-not-allowed'
                      }`}
                    >
                      <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider opacity-80">
                        LEVEL #{cfg.level}
                      </span>
                      <span className="no-font-display font-bold text-2xl sm:text-3xl leading-tight">
                        {cfg.level}
                      </span>
                      <span className="text-[11px] font-bold opacity-85 mb-1">
                        {cfg.slotCount} Kotak
                      </span>
                      <div className="flex items-center justify-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <StarBadgeSVG key={s} earned={s <= starsEarned} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Footer Panel Level: Tombol Kembali & Mode Demo */}
              <div className="w-full flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    playBubblePop(460);
                    setScreen('playmode');
                  }}
                  className="bg-[#1e3a52] hover:bg-[#274b69] border border-slate-500/60 text-white font-bold text-xs sm:text-sm px-5 py-2 rounded-xl transition cursor-pointer"
                >
                  Kembali
                </button>

                <label className="inline-flex items-center gap-2 bg-[#061829]/85 border border-sky-400/30 rounded-full px-4 py-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={persisted.demoMode}
                    onChange={(e) => {
                      setPersisted((prev) => ({ ...prev, demoMode: e.target.checked }));
                      playBubblePop(520);
                    }}
                    className="w-4 h-4 accent-[#22d3ee] cursor-pointer"
                  />
                  <span className="font-bold text-xs sm:text-sm text-sky-200">
                    Mode Demo (Buka Semua Level)
                  </span>
                </label>
              </div>
            </section>
          )}

          {/* ===============================================================
              LANGKAH 4: ARENA BERMAIN (SUSUN ANGKA & ANGKA HILANG)
              =============================================================== */}
          {screen === 'gameplay' && (
            <section className="flex-1 min-h-0 flex flex-col items-center justify-between">
              {/* Baris Maskot Penyu + Balon Instruksi */}
              <div className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-4">
                <div
                  onClick={() => {
                    playBubblePop(540);
                    speakText(turtleText, false);
                  }}
                  title="Ketuk penyu untuk mendengar instruksi"
                  className="no-turtle-idle w-16 h-16 sm:w-20 sm:h-20 shrink-0 flex items-center justify-center cursor-pointer"
                >
                  <TurtleMascotSVG />
                </div>

                <div
                  className={`flex-1 bg-[#102f4c] border-2 rounded-2xl px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-3 transition ${
                    isHintActive ? 'border-[#facc15]' : 'border-[#38bdf8]/45'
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
                    className="shrink-0 w-9 h-9 rounded-full bg-[#22d3ee] hover:bg-[#67e8f9] text-[#062138] flex items-center justify-center transition cursor-pointer"
                  >
                    <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Papan Slot Atas & Pilihan Kartu Angka Bawah */}
              <div
                key={boardShakeKey}
                className={`w-full max-w-4xl space-y-3 sm:space-y-4 my-1 ${boardShakeKey > 0 ? 'no-shake' : ''}`}
              >
                {/* Slot Jawaban */}
                <div
                  className={
                    slotCount === 3
                      ? 'grid grid-cols-3 gap-3 sm:gap-5 max-w-xl mx-auto'
                      : slotCount === 4
                      ? 'grid grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto'
                      : 'grid grid-cols-5 gap-2.5 sm:gap-4 w-full'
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
                        className={`h-20 sm:h-24 lg:h-28 rounded-2xl border-2 flex flex-col items-center justify-center p-1.5 relative transition-all ${
                          isDragHover
                            ? 'scale-105 border-[#facc15] bg-[#1e4970]'
                            : isLocked && !isPreset
                            ? 'border-[#4ade80] bg-[#133b3a]'
                            : isWrong
                            ? 'border-[#fb7185] bg-[#3f1d2e]'
                            : 'border-dashed border-[#38bdf8]/60 bg-[#071929]/85'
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
                              className={`w-full h-full flex items-center justify-center ${
                                isLocked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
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
                            <span className="no-font-display font-bold text-3xl sm:text-4xl text-[#22d3ee] leading-none pointer-events-none">
                              ?
                            </span>
                            <span className="font-bold text-xs text-slate-400 mt-0.5 pointer-events-none">
                              Isi Angka
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="no-font-display font-bold text-2xl sm:text-3xl text-slate-400 leading-none pointer-events-none">
                              {i + 1}
                            </span>
                            <span className="font-bold text-xs text-slate-400 mt-0.5 pointer-events-none">
                              Slot
                            </span>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Pilihan Kartu Angka (card-{n}.svg) */}
                <div
                  className={
                    Math.max(unplacedCards.length, 3) <= 3
                      ? 'grid grid-cols-3 gap-3 sm:gap-5 max-w-xl mx-auto min-h-[80px] sm:min-h-[112px]'
                      : unplacedCards.length === 4
                      ? 'grid grid-cols-4 gap-3 sm:gap-4 max-w-3xl mx-auto min-h-[80px] sm:min-h-[112px]'
                      : 'grid grid-cols-5 gap-2.5 sm:gap-4 w-full min-h-[80px] sm:min-h-[112px]'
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
                        className={`w-full h-20 sm:h-24 lg:h-28 rounded-[18px] flex items-center justify-center relative cursor-grab active:cursor-grabbing transition-transform ${
                          isSelected ? '-translate-y-1.5 scale-105 ring-4 ring-[#facc15]' : ''
                        } ${isHintCard ? 'no-hint-pulse' : ''} ${
                          draggingCardId === cardObj.id ? 'opacity-35' : ''
                        }`}
                      >
                        {renderCardContent(cardObj, !isSelected, idx)}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tombol Bawah: Petunjuk & Cek Jawaban (Gaya tombol ungu-biru glossy Number Rush) */}
              <div className="w-full flex flex-wrap items-center justify-center gap-3 sm:gap-5 pt-1">
                <button
                  type="button"
                  onClick={handleTriggerHint}
                  className="no-font-display bg-gradient-to-b from-[#fde047] to-[#eab308] border-2 border-[#fef9c3] shadow-[0_5px_0_#a16207] text-[#062138] font-bold text-base sm:text-xl px-6 sm:px-8 py-2.5 rounded-2xl tracking-wide active:translate-y-1 transition cursor-pointer inline-flex items-center gap-2"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2a7 7 0 0 0-4 12.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26A7 7 0 0 0 12 2zm-2 18a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-1h-4v1z" />
                  </svg>
                  <span>Petunjuk</span>
                </button>

                <button
                  type="button"
                  onClick={handleCheckAnswer}
                  className="no-font-display bg-gradient-to-b from-[#a855f7] via-[#7e22ce] to-[#581c87] border-2 border-[#e9d5ff] shadow-[0_5px_0_#3b0764,0_0_20px_rgba(168,85,247,0.4)] text-white font-bold text-lg sm:text-xl px-9 sm:px-12 py-2.5 rounded-2xl tracking-wide active:translate-y-1 transition cursor-pointer"
                >
                  Cek Jawaban
                </button>
              </div>
            </section>
          )}
        </div>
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

      {/* POP-UP MODAL: GAME DIJEDA */}
      {showPauseModal && (
        <div className="fixed inset-0 z-50 bg-[#031322]/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-[#0b253c] border-2 border-[#38bdf8]/50 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] px-6 sm:px-8 py-7 text-center">
            <h2 className="no-font-display font-bold text-2xl sm:text-3xl text-white">Game Dijeda</h2>
            <p className="text-slate-300 font-semibold text-base sm:text-lg mt-1 mb-6">
              Mau lanjut bermain?
            </p>

            <div className="flex flex-col gap-3 max-w-xs mx-auto">
              <button
                type="button"
                onClick={() => {
                  playBubblePop(540);
                  setShowPauseModal(false);
                }}
                className="no-font-display bg-[#22d3ee] hover:bg-[#67e8f9] text-[#062138] font-bold text-lg py-3 rounded-2xl cursor-pointer transition"
              >
                Lanjut Bermain
              </button>

              <button
                type="button"
                onClick={() => {
                  playBubblePop(480);
                  startLevel(currentLevel, gameType);
                }}
                className="no-font-display bg-[#16344f] hover:bg-[#1e4669] border border-sky-400/40 text-white font-bold text-lg py-3 rounded-2xl cursor-pointer transition"
              >
                Ulangi Level
              </button>

              <button
                type="button"
                onClick={() => {
                  playBubblePop(460);
                  stopSpeech();
                  setShowPauseModal(false);
                  setScreen('modes');
                }}
                className="no-font-display bg-[#1e293b] hover:bg-[#334155] text-slate-200 font-bold text-lg py-3 rounded-2xl cursor-pointer transition"
              >
                Pilih Permainan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POP-UP MODAL: HEBAT SEKALI! */}
      {completeStars !== null && (
        <div className="fixed inset-0 z-50 bg-[#031322]/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0b253c] border-2 border-[#facc15] rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.65)] px-6 sm:px-8 py-7 text-center">
            <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-2">
              <TurtleMascotSVG celebrating />
            </div>

            <h2 className="no-font-display font-bold text-2xl sm:text-3xl text-[#facc15]">
              Hebat Sekali!
            </h2>

            <div className="flex items-center justify-center gap-3 my-3">
              {[1, 2, 3].map((s) => (
                <StarBadgeSVG key={s} earned={s <= completeStars} className="w-12 h-12 sm:w-14 sm:h-14" />
              ))}
            </div>

            <p className="text-slate-200 font-semibold text-sm sm:text-base mb-6">
              {playMode === 'multiplayer'
                ? `Pemain ${activePlayer} berhasil menyelesaikan level ini! Giliran Pemain ${activePlayer === 1 ? 2 : 1} berikutnya!`
                : 'Kamu berhasil menyelesaikan level ini!'}
            </p>

            <button
              type="button"
              onClick={() => {
                playBubblePop(580);
                if (playMode === 'multiplayer') {
                  setActivePlayer((prev) => (prev === 1 ? 2 : 1));
                }
                const maxLevels = gameType === 'missing' ? MISSING_LEVELS.length : SORT_LEVELS.length;
                if (currentLevel < maxLevels) {
                  startLevel(currentLevel + 1, gameType);
                } else {
                  setCompleteStars(null);
                  setScreen('levels');
                }
              }}
              className="no-font-display w-full bg-gradient-to-b from-[#a855f7] via-[#7e22ce] to-[#581c87] border-2 border-[#e9d5ff] shadow-[0_5px_0_#3b0764] text-white font-bold text-xl sm:text-2xl py-3 rounded-2xl cursor-pointer active:translate-y-1 transition"
            >
              Lanjut
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NumberOrderingGame;