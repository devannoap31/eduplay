/**
 * gameLevels.ts — Pusat konfigurasi 5 babak permainan, daftar keranjang, daftar benda soal,
 * tantangan Pengenalan Warna, serta fungsi pengacakan soal seimbang.
 * Ngaruh langsung ke WelcomeScreen, LearningScreen, ColorSortScreen, dan useSortGame.
 */
import appleRedImg from '../assets/fruits/apple-red.webp'
import type {
  BasketConfig,
  ColorCountOption,
  ColorLearningChallenge,
  GameLevel,
  GameObjectItem,
  TeacherColorModeConfig,
} from '../types'
import { SHADOW_PAIRS, SHADOW_PAIR_MAP } from './shadowAssets'
import { SHAPE_ASSET_MAP } from './shapeAssets'

/** 4 keranjang warna dasar untuk Babak 1 mode 4 Warna. */
export const BASIC_COLOR_BASKETS: BasketConfig[] = [
  {
    id: 'red',
    targetKey: 'red',
    label: 'Merah',
    accentHex: '#EF4444',
    lightHex: '#FEE2E2',
    rimHex: '#DC2626',
    shadowHex: '#B91C1C',
    badgeBgClass: 'bg-red-500',
    ringClass: 'ring-red-400',
  },
  {
    id: 'yellow',
    targetKey: 'yellow',
    label: 'Kuning',
    accentHex: '#FACC15',
    lightHex: '#FEF9C3',
    rimHex: '#EAB308',
    shadowHex: '#CA8A04',
    badgeBgClass: 'bg-amber-500',
    ringClass: 'ring-yellow-400',
  },
  {
    id: 'blue',
    targetKey: 'blue',
    label: 'Biru',
    accentHex: '#3B82F6',
    lightHex: '#DBEAFE',
    rimHex: '#2563EB',
    shadowHex: '#1D4ED8',
    badgeBgClass: 'bg-blue-500',
    ringClass: 'ring-blue-400',
  },
  {
    id: 'green',
    targetKey: 'green',
    label: 'Hijau',
    accentHex: '#22C55E',
    lightHex: '#DCFCE7',
    rimHex: '#16A34A',
    shadowHex: '#15803D',
    badgeBgClass: 'bg-green-500',
    ringClass: 'ring-green-400',
  },
]

/** 6 keranjang warna pelangi (4 dasar + Oranye & Ungu) untuk Babak 1 mode 6 Warna. */
export const RAINBOW_COLOR_BASKETS: BasketConfig[] = [
  ...BASIC_COLOR_BASKETS,
  {
    id: 'orange',
    targetKey: 'orange',
    label: 'Oranye',
    accentHex: '#F97316',
    lightHex: '#FFEDD5',
    rimHex: '#EA580C',
    shadowHex: '#C2410C',
    badgeBgClass: 'bg-orange-500',
    ringClass: 'ring-orange-400',
  },
  {
    id: 'purple',
    targetKey: 'purple',
    label: 'Ungu',
    accentHex: '#A855F7',
    lightHex: '#F3E8FF',
    rimHex: '#9333EA',
    shadowHex: '#7E22CE',
    badgeBgClass: 'bg-purple-500',
    ringClass: 'ring-purple-400',
  },
]

export const ALL_COLOR_BASKETS: BasketConfig[] = [
  ...RAINBOW_COLOR_BASKETS,
  {
    id: 'pink',
    targetKey: 'pink',
    label: 'Pink',
    accentHex: '#EC4899',
    lightHex: '#FCE7F3',
    rimHex: '#DB2777',
    shadowHex: '#9D174D',
    badgeBgClass: 'bg-pink-500',
    ringClass: 'ring-pink-400',
  },
  {
    id: 'brown',
    targetKey: 'brown',
    label: 'Cokelat',
    accentHex: '#92400E',
    lightHex: '#FEF3C7',
    rimHex: '#78350F',
    shadowHex: '#451A03',
    badgeBgClass: 'bg-amber-800',
    ringClass: 'ring-amber-700',
  },
]

/** 4 slot bayangan bentuk klasik + 4 ruang bentuk tambahan untuk Babak 2 Tebak Bentuk. */
export const EXTRA_SHAPE_BASKETS: BasketConfig[] = [
  {
    id: 'rectangle',
    targetKey: 'rectangle',
    label: 'Persegi Panjang',
    accentHex: '#14B8A6',
    lightHex: '#CCFBF1',
    rimHex: '#0D9488',
    shadowHex: '#0F766E',
    badgeBgClass: 'bg-teal-500',
    ringClass: 'ring-teal-400',
    shapeKind: 'rectangle',
  },
  {
    id: 'oval',
    targetKey: 'oval',
    label: 'Oval',
    accentHex: '#F97316',
    lightHex: '#FFEDD5',
    rimHex: '#EA580C',
    shadowHex: '#C2410C',
    badgeBgClass: 'bg-orange-500',
    ringClass: 'ring-orange-400',
    shapeKind: 'oval',
  },
  {
    id: 'heart',
    targetKey: 'heart',
    label: 'Hati',
    accentHex: '#F43F5E',
    lightHex: '#FFE4E6',
    rimHex: '#E11D48',
    shadowHex: '#BE123C',
    badgeBgClass: 'bg-rose-500',
    ringClass: 'ring-rose-400',
    shapeKind: 'heart',
  },
  {
    id: 'diamond',
    targetKey: 'diamond',
    label: 'Belah Ketupat',
    accentHex: '#6366F1',
    lightHex: '#E0E7FF',
    rimHex: '#4F46E5',
    shadowHex: '#3730A3',
    badgeBgClass: 'bg-indigo-500',
    ringClass: 'ring-indigo-400',
    shapeKind: 'diamond',
  },
]

export const SHAPE_BASKETS: BasketConfig[] = [
  {
    id: 'circle',
    targetKey: 'circle',
    label: 'Lingkaran',
    accentHex: '#EC4899',
    lightHex: '#FCE7F3',
    rimHex: '#DB2777',
    shadowHex: '#9D174D',
    badgeBgClass: 'bg-pink-500',
    ringClass: 'ring-pink-400',
    shapeKind: 'circle',
  },
  {
    id: 'triangle',
    targetKey: 'triangle',
    label: 'Segitiga',
    accentHex: '#F59E0B',
    lightHex: '#FEF3C7',
    rimHex: '#D97706',
    shadowHex: '#B45309',
    badgeBgClass: 'bg-amber-500',
    ringClass: 'ring-amber-400',
    shapeKind: 'triangle',
  },
  {
    id: 'square',
    targetKey: 'square',
    label: 'Persegi',
    accentHex: '#0EA5E9',
    lightHex: '#E0F2FE',
    rimHex: '#0284C7',
    shadowHex: '#0369A1',
    badgeBgClass: 'bg-sky-500',
    ringClass: 'ring-sky-400',
    shapeKind: 'square',
  },
  {
    id: 'star',
    targetKey: 'star',
    label: 'Bintang',
    accentHex: '#8B5CF6',
    lightHex: '#EDE9FE',
    rimHex: '#7C3AED',
    shadowHex: '#5B21B6',
    badgeBgClass: 'bg-violet-500',
    ringClass: 'ring-violet-400',
    shapeKind: 'star',
  },
]

export const ALL_BUILTIN_SHAPE_BASKETS: BasketConfig[] = [
  ...SHAPE_BASKETS,
  ...EXTRA_SHAPE_BASKETS,
]

/** 4 slot bayangan bawaan (awal) untuk Babak 3 Tebak Bayangan sebelum diacak ulang per ronde. */
export const SHADOW_DEFAULT_BASKETS: BasketConfig[] = SHADOW_PAIRS.slice(0, 4).map((pair) => ({
  id: `shadow-slot-${pair.key}`,
  targetKey: pair.key,
  label: pair.name,
  accentHex: '#38BDF8',
  lightHex: '#F0F9FF',
  rimHex: '#0EA5E9',
  shadowHex: '#0284C7',
  badgeBgClass: 'bg-sky-500',
  ringClass: 'ring-amber-300',
  shadowImageSrc: pair.shadowSrc,
}))

/** 3 keranjang habitat (Laut, Darat, Udara) untuk Babak 4 Tebak Tempat. */
export const HABITAT_BASKETS: BasketConfig[] = [
  {
    id: 'sea',
    targetKey: 'sea',
    label: 'Laut',
    accentHex: '#0284C7',
    lightHex: '#E0F2FE',
    rimHex: '#0369A1',
    shadowHex: '#075985',
    badgeBgClass: 'bg-sky-600',
    ringClass: 'ring-sky-400',
    habitatKind: 'sea',
  },
  {
    id: 'land',
    targetKey: 'land',
    label: 'Darat',
    accentHex: '#16A34A',
    lightHex: '#DCFCE7',
    rimHex: '#15803D',
    shadowHex: '#166534',
    badgeBgClass: 'bg-emerald-600',
    ringClass: 'ring-emerald-400',
    habitatKind: 'land',
  },
  {
    id: 'sky',
    targetKey: 'sky',
    label: 'Udara',
    accentHex: '#8B5CF6',
    lightHex: '#EDE9FE',
    rimHex: '#7C3AED',
    shadowHex: '#5B21B6',
    badgeBgClass: 'bg-violet-500',
    ringClass: 'ring-violet-400',
    habitatKind: 'sky',
  },
]

/** Pilihan tombol 4 Warna / 6 Warna di bagian atas ColorSortScreen saat mode warna. */
export const COLOR_COUNT_OPTIONS: { count: ColorCountOption; label: string; swatches: string[] }[] = [
  {
    count: 4,
    label: '4 Warna',
    swatches: ['#EF4444', '#FACC15', '#3B82F6', '#22C55E'],
  },
  {
    count: 6,
    label: '6 Warna',
    swatches: ['#EF4444', '#FACC15', '#3B82F6', '#22C55E', '#F97316', '#A855F7'],
  },
]

/** 4 tahap soal interaktif di LearningScreen (ketuk benda berwarna Merah, Kuning, Biru, Hijau). */
export const COLOR_LEARNING_CHALLENGES: ColorLearningChallenge[] = [
  {
    targetColor: 'red',
    targetLabel: 'Merah',
    accentHex: '#EF4444',
    bgHex: '#FEF2F2',
    promptText: 'Yuk cari yang warna MERAH!',
    choices: [
      { id: 'lc1-apple', name: 'Apel', color: 'red', colorLabel: 'Merah', variant: 'apple' },
      { id: 'lc1-banana', name: 'Pisang', color: 'yellow', colorLabel: 'Kuning', variant: 'banana' },
      { id: 'lc1-bag', name: 'Tas', color: 'blue', colorLabel: 'Biru', variant: 'bag' },
      { id: 'lc1-frog', name: 'Katak', color: 'green', colorLabel: 'Hijau', variant: 'frog' },
    ],
  },
  {
    targetColor: 'yellow',
    targetLabel: 'Kuning',
    accentHex: '#EAB308',
    bgHex: '#FEFCE8',
    promptText: 'Sekarang sentuh yang warna KUNING ya!',
    choices: [
      { id: 'lc2-ball', name: 'Bola', color: 'red', colorLabel: 'Merah', variant: 'ball' },
      { id: 'lc2-star', name: 'Bintang', color: 'yellow', colorLabel: 'Kuning', variant: 'star' },
      { id: 'lc2-whale', name: 'Paus', color: 'blue', colorLabel: 'Biru', variant: 'whale' },
      { id: 'lc2-leaf', name: 'Daun', color: 'green', colorLabel: 'Hijau', variant: 'leaf' },
    ],
  },
  {
    targetColor: 'blue',
    targetLabel: 'Biru',
    accentHex: '#3B82F6',
    bgHex: '#EFF6FF',
    promptText: 'Kalau yang warna BIRU, yang mana ya?',
    choices: [
      { id: 'lc3-strawberry', name: 'Stroberi', color: 'red', colorLabel: 'Merah', variant: 'strawberry' },
      { id: 'lc3-cup', name: 'Gelas', color: 'yellow', colorLabel: 'Kuning', variant: 'cup' },
      { id: 'lc3-umbrella', name: 'Payung', color: 'blue', colorLabel: 'Biru', variant: 'umbrella' },
      { id: 'lc3-shoes', name: 'Sepatu', color: 'green', colorLabel: 'Hijau', variant: 'shoes' },
    ],
  },
  {
    targetColor: 'green',
    targetLabel: 'Hijau',
    accentHex: '#22C55E',
    bgHex: '#F0FDF4',
    promptText: 'Terakhir, sentuh yang warna HIJAU!',
    choices: [
      { id: 'lc4-apple', name: 'Apel', color: 'red', colorLabel: 'Merah', variant: 'apple' },
      { id: 'lc4-banana', name: 'Pisang', color: 'yellow', colorLabel: 'Kuning', variant: 'banana' },
      { id: 'lc4-whale', name: 'Paus', color: 'blue', colorLabel: 'Biru', variant: 'whale' },
      { id: 'lc4-frog', name: 'Katak', color: 'green', colorLabel: 'Hijau', variant: 'frog' },
    ],
  },
]

/** Bank benda untuk Babak 1 Tebak Warna (4 warna & 6 warna pelangi). */
export const COLOR_BASIC_POOL: Omit<GameObjectItem, 'sorted'>[] = [
  { id: 'c-ball-red', name: 'Bola', spokenName: 'Bola Merah', correctSentence: 'Yey, betul! Bolanya warna merah!', targetKey: 'red', color: 'red', variant: 'ball', hint: 'Bola ini warnanya merah ya!' },
  { id: 'c-apple-red', name: 'Apel', spokenName: 'Apel Merah', correctSentence: 'Pintar! Apelnya warna merah!', targetKey: 'red', color: 'red', variant: 'apple', hint: 'Apel manis ini warnanya merah!' },
  { id: 'c-strawberry-red', name: 'Stroberi', spokenName: 'Stroberi Merah', correctSentence: 'Asyik! Stroberinya warna merah!', targetKey: 'red', color: 'red', variant: 'strawberry', hint: 'Stroberi segar ini warnanya merah!' },
  { id: 'c-cherry-red', name: 'Ceri', spokenName: 'Ceri Merah', correctSentence: 'Hebat! Cerinya warna merah!', targetKey: 'red', color: 'red', variant: 'cherry', hint: 'Buah ceri ini warnanya merah!' },
  { id: 'c-watermelon-slice-red', name: 'Semangka', spokenName: 'Semangka Merah', correctSentence: 'Yey! Daging semangka ini warna merah!', targetKey: 'red', color: 'red', variant: 'watermelon-slice', hint: 'Daging buah semangka ini warnanya merah!' },
  { id: 'c-grape-red', name: 'Anggur Merah', spokenName: 'Anggur Merah', correctSentence: 'Pintar! Anggurnya warna merah!', targetKey: 'red', color: 'red', variant: 'grape', hint: 'Buah anggur ini warnanya merah!' },
  { id: 'c-pomegranate-red', name: 'Delima', spokenName: 'Delima Merah', correctSentence: 'Hebat! Buah delimanya warna merah!', targetKey: 'red', color: 'red', variant: 'pomegranate', hint: 'Buah delima ini warnanya merah!' },
  { id: 'c-raspberry-red', name: 'Raspberi', spokenName: 'Raspberi Merah', correctSentence: 'Asyik! Raspberinya warna merah!', targetKey: 'red', color: 'red', variant: 'raspberry', hint: 'Buah raspberi ini warnanya merah!' },
  { id: 'c-redcurrant-red', name: 'Beri Merah', spokenName: 'Beri Merah', correctSentence: 'Keren! Beri merah ini warnanya merah!', targetKey: 'red', color: 'red', variant: 'red-currant', hint: 'Buah beri ini warnanya merah!' },
  { id: 'c-cup-yellow', name: 'Gelas', spokenName: 'Gelas Kuning', correctSentence: 'Hebat! Gelasnya warna kuning!', targetKey: 'yellow', color: 'yellow', variant: 'cup', hint: 'Gelas lucu ini warnanya kuning!' },
  { id: 'c-banana-yellow', name: 'Pisang', spokenName: 'Pisang Kuning', correctSentence: 'Yey! Pisangnya warna kuning!', targetKey: 'yellow', color: 'yellow', variant: 'banana', hint: 'Pisang manis ini warnanya kuning!' },
  { id: 'c-pineapple-yellow', name: 'Nanas', spokenName: 'Nanas Kuning', correctSentence: 'Pintar! Nanasnya warna kuning!', targetKey: 'yellow', color: 'yellow', variant: 'pineapple', hint: 'Nanas segar ini warnanya kuning!' },
  { id: 'c-lemon-yellow', name: 'Lemon', spokenName: 'Lemon Kuning', correctSentence: 'Asyik! Lemonnya warna kuning!', targetKey: 'yellow', color: 'yellow', variant: 'lemon', hint: 'Buah lemon segar ini warnanya kuning!' },
  { id: 'c-pencil-yellow', name: 'Pensil', spokenName: 'Pensil Kuning', correctSentence: 'Pintar! Pensilnya warna kuning!', targetKey: 'yellow', color: 'yellow', variant: 'pencil', hint: 'Pensil gambar ini warnanya kuning!' },
  { id: 'c-star-yellow', name: 'Bintang', spokenName: 'Bintang Kuning', correctSentence: 'Keren! Bintangnya warna kuning!', targetKey: 'yellow', color: 'yellow', variant: 'star', hint: 'Bintang berkilau ini warnanya kuning!' },
  { id: 'c-bag-blue', name: 'Tas', spokenName: 'Tas Biru', correctSentence: 'Betul! Tasnya warna biru!', targetKey: 'blue', color: 'blue', variant: 'bag', hint: 'Tas sekolah ini warnanya biru!' },
  { id: 'c-whale-blue', name: 'Paus', spokenName: 'Paus Biru', correctSentence: 'Pintar! Pausnya warna biru!', targetKey: 'blue', color: 'blue', variant: 'whale', hint: 'Ikan paus lucu ini warnanya biru!' },
  { id: 'c-blueberry-blue', name: 'Blueberry', spokenName: 'Blueberry Biru', correctSentence: 'Yey! Blueberry ini warna biru!', targetKey: 'blue', color: 'blue', variant: 'blueberry', hint: 'Buah blueberry ini warnanya biru!' },
  { id: 'c-umbrella-blue', name: 'Payung', spokenName: 'Payung Biru', correctSentence: 'Asyik! Payungnya warna biru!', targetKey: 'blue', color: 'blue', variant: 'umbrella', hint: 'Payung ini warnanya biru!' },
  { id: 'c-shoes-green', name: 'Sepatu', spokenName: 'Sepatu Hijau', correctSentence: 'Hebat! Sepatunya warna hijau!', targetKey: 'green', color: 'green', variant: 'shoes', hint: 'Sepatu keren ini warnanya hijau!' },
  { id: 'c-frog-green', name: 'Katak', spokenName: 'Katak Hijau', correctSentence: 'Yey! Kataknya warna hijau!', targetKey: 'green', color: 'green', variant: 'frog', hint: 'Katak lucu ini warnanya hijau!' },
  { id: 'c-avocado-green', name: 'Alpukat', spokenName: 'Alpukat Hijau', correctSentence: 'Pintar! Alpukatnya warna hijau!', targetKey: 'green', color: 'green', variant: 'avocado', hint: 'Buah alpukat ini warnanya hijau!' },
  { id: 'c-apple-green', name: 'Apel Hijau', spokenName: 'Apel Hijau', correctSentence: 'Bagus! Apelnya warna hijau!', targetKey: 'green', color: 'green', variant: 'apple', hint: 'Apel segar ini warnanya hijau!' },
  { id: 'c-pear-green', name: 'Pir', spokenName: 'Pir Hijau', correctSentence: 'Hebat! Buah pirnya warna hijau!', targetKey: 'green', color: 'green', variant: 'pear', hint: 'Buah pir manis ini warnanya hijau!' },
  { id: 'c-watermelon-green', name: 'Semangka', spokenName: 'Semangka Hijau', correctSentence: 'Asyik! Kulit semangkanya warna hijau!', targetKey: 'green', color: 'green', variant: 'watermelon', hint: 'Kulit semangka utuh ini warnanya hijau!' },
  { id: 'c-guava-green', name: 'Jambu Biji', spokenName: 'Jambu Biji Hijau', correctSentence: 'Pintar! Jambu bijinya warna hijau!', targetKey: 'green', color: 'green', variant: 'guava', hint: 'Kulit jambu biji ini warnanya hijau!' },
]

export const COLOR_RAINBOW_POOL: Omit<GameObjectItem, 'sorted'>[] = [
  ...COLOR_BASIC_POOL,
  { id: 'c-orange-orange', name: 'Jeruk', spokenName: 'Jeruk Oranye', correctSentence: 'Pintar! Jeruknya warna oranye!', targetKey: 'orange', color: 'orange', variant: 'orange', hint: 'Jeruk segar ini warnanya oranye!' },
  { id: 'c-mango-orange', name: 'Mangga', spokenName: 'Mangga Oranye', correctSentence: 'Asyik! Mangganya warna oranye!', targetKey: 'orange', color: 'orange', variant: 'mango', hint: 'Mangga manis ini warnanya oranye!' },
  { id: 'c-peach-orange', name: 'Persik', spokenName: 'Persik Oranye', correctSentence: 'Hebat! Buah persiknya warna oranye!', targetKey: 'orange', color: 'orange', variant: 'peach', hint: 'Buah persik lembut ini warnanya oranye!' },
  { id: 'c-persimmon-orange', name: 'Kesemek', spokenName: 'Kesemek Oranye', correctSentence: 'Pintar! Buah kesemeknya warna oranye!', targetKey: 'orange', color: 'orange', variant: 'persimmon', hint: 'Buah kesemek ini warnanya oranye!' },
  { id: 'c-papaya-orange', name: 'Pepaya', spokenName: 'Pepaya Oranye', correctSentence: 'Asyik! Buah pepayanya warna oranye!', targetKey: 'orange', color: 'orange', variant: 'papaya', hint: 'Daging buah pepaya ini warnanya oranye!' },
  { id: 'c-carrot-orange', name: 'Wortel', spokenName: 'Wortel Oranye', correctSentence: 'Hebat! Wortelnya warna oranye!', targetKey: 'orange', color: 'orange', variant: 'carrot', hint: 'Wortel sehat ini warnanya oranye!' },
  { id: 'c-grape-purple', name: 'Anggur', spokenName: 'Anggur Ungu', correctSentence: 'Asyik! Anggurnya warna ungu!', targetKey: 'purple', color: 'purple', variant: 'grape', hint: 'Anggur manis ini warnanya ungu!' },
  { id: 'c-mangosteen-purple', name: 'Manggis', spokenName: 'Manggis Ungu', correctSentence: 'Pintar! Manggisnya warna ungu!', targetKey: 'purple', color: 'purple', variant: 'mangosteen', hint: 'Buah manggis ini kulitnya ungu!' },
  { id: 'c-passionfruit-purple', name: 'Markisa', spokenName: 'Markisa Ungu', correctSentence: 'Hebat! Buah markisanya warna ungu!', targetKey: 'purple', color: 'purple', variant: 'passion-fruit', hint: 'Kulit buah markisa ini warnanya ungu!' },
  { id: 'c-blackberry-purple', name: 'Blackberry', spokenName: 'Blackberry Ungu', correctSentence: 'Keren! Blackberry ini warnanya ungu!', targetKey: 'purple', color: 'purple', variant: 'blackberry', hint: 'Buah blackberry ini berwarna ungu gelap!' },
  { id: 'c-eggplant-purple', name: 'Terong', spokenName: 'Terong Ungu', correctSentence: 'Betul! Terongnya warna ungu!', targetKey: 'purple', color: 'purple', variant: 'eggplant', hint: 'Terong ini warnanya ungu!' },
]

/** Bank 34 benda bergambar .webp untuk Babak 2 Tebak Bentuk. */
export const SHAPE_POOL: Omit<GameObjectItem, 'sorted'>[] = [
  // Lingkaran (8 item)
  { id: 's-soccerball', name: 'Bola Sepak', spokenName: 'Bola Sepak Lingkaran', correctSentence: 'Yey! Bola sepak bentuknya lingkaran!', targetKey: 'circle', color: 'blue', shape: 'circle', variant: 'ball', imageSrc: SHAPE_ASSET_MAP.soccerball, hint: 'Bola sepak bulat tanpa sudut, bentuknya lingkaran!' },
  { id: 's-donut', name: 'Donat', spokenName: 'Donat Lingkaran', correctSentence: 'Yey! Donatnya bulat seperti lingkaran!', targetKey: 'circle', color: 'pink', shape: 'circle', variant: 'donut', imageSrc: SHAPE_ASSET_MAP.donut, hint: 'Donatnya bulat seperti lingkaran ya!' },
  { id: 's-clock', name: 'Jam', spokenName: 'Jam Lingkaran', correctSentence: 'Pintar! Jamnya berbentuk lingkaran!', targetKey: 'circle', color: 'blue', shape: 'circle', variant: 'clock', imageSrc: SHAPE_ASSET_MAP.clock, hint: 'Jam dinding ini bulat berbentuk lingkaran!' },
  { id: 's-coin', name: 'Koin', spokenName: 'Koin Lingkaran', correctSentence: 'Hebat! Koin ini berbentuk lingkaran!', targetKey: 'circle', color: 'yellow', shape: 'circle', variant: 'ball', imageSrc: SHAPE_ASSET_MAP.coin, hint: 'Koin emas ini bulat berbentuk lingkaran!' },
  { id: 's-button', name: 'Kancing', spokenName: 'Kancing Lingkaran', correctSentence: 'Asyik! Kancing ini berbentuk lingkaran!', targetKey: 'circle', color: 'blue', shape: 'circle', variant: 'ball', imageSrc: SHAPE_ASSET_MAP.button, hint: 'Kancing baju ini bulat berbentuk lingkaran!' },
  { id: 's-beachball', name: 'Bola Pantai', spokenName: 'Bola Pantai Lingkaran', correctSentence: 'Betul! Bola pantainya berbentuk lingkaran!', targetKey: 'circle', color: 'red', shape: 'circle', variant: 'ball', imageSrc: SHAPE_ASSET_MAP.beachball, hint: 'Bola pantai bulat ini bentuknya lingkaran!' },
  { id: 's-apple', name: 'Apel', spokenName: 'Apel Lingkaran', correctSentence: 'Pintar! Buah apel ini bulat seperti lingkaran!', targetKey: 'circle', color: 'red', shape: 'circle', variant: 'apple', imageSrc: SHAPE_ASSET_MAP.apple, hint: 'Buah apel merah ini berbentuk bulat lingkaran!' },
  { id: 's-orange', name: 'Jeruk', spokenName: 'Jeruk Lingkaran', correctSentence: 'Hebat! Buah jeruk ini bulat seperti lingkaran!', targetKey: 'circle', color: 'orange', shape: 'circle', variant: 'orange', imageSrc: SHAPE_ASSET_MAP.orange, hint: 'Buah jeruk oranye ini berbentuk bulat lingkaran!' },
  // Segitiga (7 item)
  { id: 's-pizza', name: 'Pizza', spokenName: 'Pizza Segitiga', correctSentence: 'Asyik! Pizzanya berbentuk segitiga!', targetKey: 'triangle', color: 'orange', shape: 'triangle', variant: 'pizza', imageSrc: SHAPE_ASSET_MAP.pizza, hint: 'Potongan pizza punya tiga sudut, bentuknya segitiga!' },
  { id: 's-watermelon', name: 'Semangka', spokenName: 'Potongan Semangka Segitiga', correctSentence: 'Pintar! Potongan semangka ini bentuknya segitiga!', targetKey: 'triangle', color: 'red', shape: 'triangle', variant: 'pizza', imageSrc: SHAPE_ASSET_MAP.watermelon, hint: 'Potongan semangka runcing ini bentuknya segitiga!' },
  { id: 's-sign', name: 'Rambu', spokenName: 'Rambu Segitiga', correctSentence: 'Hebat! Rambu jalan ini bentuknya segitiga!', targetKey: 'triangle', color: 'red', shape: 'triangle', variant: 'tent', imageSrc: SHAPE_ASSET_MAP.sign, hint: 'Papan rambu punya tiga sisi, bentuknya segitiga!' },
  { id: 's-tent', name: 'Tenda', spokenName: 'Tenda Segitiga', correctSentence: 'Keren! Tendanya berbentuk segitiga!', targetKey: 'triangle', color: 'yellow', shape: 'triangle', variant: 'tent', imageSrc: SHAPE_ASSET_MAP.tent, hint: 'Tenda kemah ini bentuknya segitiga!' },
  { id: 's-partyhat', name: 'Topi Pesta', spokenName: 'Topi Pesta Segitiga', correctSentence: 'Yey! Topi pesta ini bentuknya segitiga!', targetKey: 'triangle', color: 'blue', shape: 'triangle', variant: 'tent', imageSrc: SHAPE_ASSET_MAP.partyhat, hint: 'Topi pesta yang runcing ke atas bentuknya segitiga!' },
  { id: 's-ruler', name: 'Penggaris', spokenName: 'Penggaris Segitiga', correctSentence: 'Betul! Penggaris ini berbentuk segitiga!', targetKey: 'triangle', color: 'yellow', shape: 'triangle', variant: 'tent', imageSrc: SHAPE_ASSET_MAP.ruler, hint: 'Penggaris ini punya tiga sudut, bentuknya segitiga!' },
  { id: 's-chip', name: 'Keripik', spokenName: 'Keripik Segitiga', correctSentence: 'Yey! Keripik renyah ini berbentuk segitiga!', targetKey: 'triangle', color: 'yellow', shape: 'triangle', variant: 'pizza', imageSrc: SHAPE_ASSET_MAP.chip, hint: 'Keripik jagung ini punya tiga sudut seperti segitiga!' },
  // Persegi (11 item)
  { id: 's-gift', name: 'Kado', spokenName: 'Kado Persegi', correctSentence: 'Keren! Kadonya berbentuk persegi!', targetKey: 'square', color: 'blue', shape: 'square', variant: 'gift', imageSrc: SHAPE_ASSET_MAP.gift, hint: 'Kotak kado punya empat sisi sama, bentuknya persegi!' },
  { id: 's-window', name: 'Jendela', spokenName: 'Jendela Persegi', correctSentence: 'Pintar! Jendelanya berbentuk persegi!', targetKey: 'square', color: 'brown', shape: 'square', variant: 'window', imageSrc: SHAPE_ASSET_MAP.window, hint: 'Jendela ini bentuknya persegi!' },
  { id: 's-waffle', name: 'Wafel', spokenName: 'Wafel Persegi', correctSentence: 'Asyik! Wafel ini berbentuk persegi!', targetKey: 'square', color: 'orange', shape: 'square', variant: 'window', imageSrc: SHAPE_ASSET_MAP.waffle, hint: 'Kue wafel punya empat sisi sama panjang, bentuknya persegi!' },
  { id: 's-book', name: 'Buku', spokenName: 'Buku Persegi', correctSentence: 'Hebat! Buku ini berbentuk persegi!', targetKey: 'square', color: 'blue', shape: 'square', variant: 'book', imageSrc: SHAPE_ASSET_MAP.book, hint: 'Buku kotak ini bentuknya persegi!' },
  { id: 's-chessboard', name: 'Papan Catur', spokenName: 'Papan Catur Persegi', correctSentence: 'Keren! Papan catur bentuknya persegi!', targetKey: 'square', color: 'brown', shape: 'square', variant: 'window', imageSrc: SHAPE_ASSET_MAP.chessboard, hint: 'Papan kotak-kotak ini bentuknya persegi!' },
  { id: 's-note', name: 'Catatan', spokenName: 'Kertas Catatan Persegi', correctSentence: 'Betul! Kertas catatan ini bentuknya persegi!', targetKey: 'square', color: 'yellow', shape: 'square', variant: 'gift', imageSrc: SHAPE_ASSET_MAP.note, hint: 'Kertas catatan kotak ini bentuknya persegi!' },
  { id: 's-dice', name: 'Dadu', spokenName: 'Dadu Persegi', correctSentence: 'Hebat! Dadu permainan ini berbentuk kotak persegi!', targetKey: 'square', color: 'brown', shape: 'square', variant: 'gift', imageSrc: SHAPE_ASSET_MAP.dice, hint: 'Sisi-sisi dadu berbentuk kotak persegi!' },
  { id: 's-block', name: 'Balok', spokenName: 'Balok Persegi', correctSentence: 'Pintar! Balok warna ini berbentuk kotak persegi!', targetKey: 'square', color: 'red', shape: 'square', variant: 'gift', imageSrc: SHAPE_ASSET_MAP.block, hint: 'Balok kubus warna-warni ini berbentuk kotak persegi!' },
  { id: 's-box', name: 'Kotak', spokenName: 'Kotak Kardus Persegi', correctSentence: 'Asyik! Kotak kardus ini berbentuk persegi!', targetKey: 'square', color: 'brown', shape: 'square', variant: 'gift', imageSrc: SHAPE_ASSET_MAP.box, hint: 'Kotak kardus ini punya sisi kotak persegi!' },
  { id: 's-milk', name: 'Susu', spokenName: 'Kotak Susu Persegi', correctSentence: 'Yey! Kotak susu ini berbentuk kotak persegi!', targetKey: 'square', color: 'blue', shape: 'square', variant: 'gift', imageSrc: SHAPE_ASSET_MAP.milk, hint: 'Kemasan kotak susu ini berbentuk kotak persegi!' },
  { id: 's-tv', name: 'TV', spokenName: 'Layar TV Persegi', correctSentence: 'Keren! Layar televisi ini berbentuk kotak persegi!', targetKey: 'square', color: 'blue', shape: 'square', variant: 'window', imageSrc: SHAPE_ASSET_MAP.tv, hint: 'Layar TV ini berbentuk kotak persegi!' },
  // Bintang (8 item)
  { id: 's-starfish', name: 'Bintang Laut', spokenName: 'Bintang Laut', correctSentence: 'Keren! Bintang laut bentuknya bintang!', targetKey: 'star', color: 'red', shape: 'star', variant: 'starfish', imageSrc: SHAPE_ASSET_MAP.starfish, hint: 'Bintang laut punya lima sudut seperti bintang!' },
  { id: 's-starcookie', name: 'Kue Bintang', spokenName: 'Kue Bintang', correctSentence: 'Asyik! Kue ini bentuknya bintang!', targetKey: 'star', color: 'yellow', shape: 'star', variant: 'star', imageSrc: SHAPE_ASSET_MAP.starcookie, hint: 'Kue kering ini punya lima ujung seperti bintang!' },
  { id: 's-star', name: 'Bintang', spokenName: 'Bintang', correctSentence: 'Yey! Ini bentuknya bintang!', targetKey: 'star', color: 'yellow', shape: 'star', variant: 'star', imageSrc: SHAPE_ASSET_MAP.star, hint: 'Ini bentuknya bintang berkilau!' },
  { id: 's-wand', name: 'Tongkat Bintang', spokenName: 'Tongkat Bintang', correctSentence: 'Pintar! Di ujung tongkat ada bentuk bintang!', targetKey: 'star', color: 'yellow', shape: 'star', variant: 'star', imageSrc: SHAPE_ASSET_MAP.wand, hint: 'Lihat ujung tongkatnya berbentuk bintang ya!' },
  { id: 's-medal', name: 'Medali', spokenName: 'Medali Bintang', correctSentence: 'Hebat! Di medali ini ada bentuk bintang!', targetKey: 'star', color: 'red', shape: 'star', variant: 'star', imageSrc: SHAPE_ASSET_MAP.medal, hint: 'Medali juara ini bergambar bintang!' },
  { id: 's-starballoon', name: 'Balon Bintang', spokenName: 'Balon Bintang', correctSentence: 'Yey! Balon kuning ini berbentuk bintang!', targetKey: 'star', color: 'yellow', shape: 'star', variant: 'star', imageSrc: SHAPE_ASSET_MAP.starballoon, hint: 'Balon ini punya lima sudut seperti bintang!' },
  { id: 's-badge', name: 'Lencana', spokenName: 'Lencana Bintang', correctSentence: 'Keren! Lencana ini berbentuk bintang!', targetKey: 'star', color: 'yellow', shape: 'star', variant: 'star', imageSrc: SHAPE_ASSET_MAP.badge, hint: 'Lencana emas ini bersudut seperti bintang!' },
  { id: 's-starpillow', name: 'Bantal Bintang', spokenName: 'Bantal Bintang', correctSentence: 'Asyik! Bantal merah ini berbentuk bintang!', targetKey: 'star', color: 'red', shape: 'star', variant: 'star', imageSrc: SHAPE_ASSET_MAP.starpillow, hint: 'Bantal empuk merah ini bentuknya bintang!' },
]

/**
 * Membentuk 1 ronde acak Babak 3 Tebak Bayangan (4–6 pasangan gambar & bayangan)
 * dengan urutan benda dan slot bayangan diacak terpisah agar tidak selalu sejajar.
 */
export function createShadowRound(
  exactCount?: number,
  customPairs = SHADOW_PAIRS
): {
  items: GameObjectItem[]
  baskets: BasketConfig[]
} {
  const pool = customPairs.length > 0 ? customPairs : SHADOW_PAIRS
  const rawCount =
    typeof exactCount === 'number' && exactCount > 0
      ? exactCount
      : 4 + Math.floor(Math.random() * 3) // 4 sampai 6 pasangan bayangan per ronde individual
  const count = Math.min(rawCount, pool.length)
  const chosenPairs = shuffleArray(pool).slice(0, count)

  const items: GameObjectItem[] = shuffleArray(chosenPairs).map((pair) => ({
    id: `sh-${pair.key}`,
    name: pair.name,
    spokenName: pair.name,
    correctSentence: `Yey! Ini bayangan ${pair.name}!`,
    targetKey: pair.key,
    color: pair.color,
    variant: 'star',
    imageSrc: pair.colorSrc,
    hint: pair.hint,
    sorted: false,
  }))

  const baskets: BasketConfig[] = shuffleArray(chosenPairs).map((pair) => ({
    id: `shadow-slot-${pair.key}`,
    targetKey: pair.key,
    label: pair.name,
    accentHex: '#38BDF8',
    lightHex: '#F0F9FF',
    rimHex: '#0EA5E9',
    shadowHex: '#0284C7',
    badgeBgClass: 'bg-sky-500',
    ringClass: 'ring-amber-300',
    shadowImageSrc: pair.shadowSrc,
  }))

  return { items, baskets }
}

/** Bank 12 benda (4 laut, 4 darat, 4 udara) untuk Babak 4 Tebak Tempat. */
export const HABITAT_POOL: Omit<GameObjectItem, 'sorted'>[] = [
  { id: 'h-whale', name: 'Paus', spokenName: 'Paus di Laut', correctSentence: 'Yey! Paus berenang di laut!', targetKey: 'sea', color: 'blue', habitat: 'sea', variant: 'whale', hint: 'Ikan paus hidup dan berenang di laut!' },
  { id: 'h-fish', name: 'Ikan', spokenName: 'Ikan di Laut', correctSentence: 'Pintar! Ikan berenang di laut!', targetKey: 'sea', color: 'orange', habitat: 'sea', variant: 'fish', hint: 'Ikan berenang di air laut!' },
  { id: 'h-octopus', name: 'Gurita', spokenName: 'Gurita di Laut', correctSentence: 'Asyik! Gurita hidup di laut!', targetKey: 'sea', color: 'purple', habitat: 'sea', variant: 'octopus', hint: 'Gurita bertentakel hidup di dalam laut!' },
  { id: 'h-ship', name: 'Kapal', spokenName: 'Kapal di Laut', correctSentence: 'Hebat! Kapal berlayar di laut!', targetKey: 'sea', color: 'red', habitat: 'sea', variant: 'ship', hint: 'Kapal berlayar di atas air laut!' },
  { id: 'h-car', name: 'Mobil', spokenName: 'Mobil di Darat', correctSentence: 'Betul! Mobil berjalan di darat!', targetKey: 'land', color: 'red', habitat: 'land', variant: 'car', hint: 'Mobil punya roda untuk berjalan di jalan darat!' },
  { id: 'h-cat', name: 'Kucing', spokenName: 'Kucing di Darat', correctSentence: 'Pintar! Kucing bermain di darat!', targetKey: 'land', color: 'orange', habitat: 'land', variant: 'cat', hint: 'Kucing berjalan di darat ya!' },
  { id: 'h-frog', name: 'Katak', spokenName: 'Katak di Darat', correctSentence: 'Asyik! Katak melompat di darat!', targetKey: 'land', color: 'green', habitat: 'land', variant: 'frog', hint: 'Katak melompat di darat!' },
  { id: 'h-bear', name: 'Beruang', spokenName: 'Beruang di Darat', correctSentence: 'Hebat! Beruang hidup di darat!', targetKey: 'land', color: 'brown', habitat: 'land', variant: 'bear', hint: 'Beruang berjalan di hutan darat!' },
  { id: 'h-plane', name: 'Pesawat', spokenName: 'Pesawat di Udara', correctSentence: 'Yey! Pesawat terbang di udara!', targetKey: 'sky', color: 'blue', habitat: 'sky', variant: 'plane', hint: 'Pesawat terbang tinggi di langit udara!' },
  { id: 'h-bird', name: 'Burung', spokenName: 'Burung di Udara', correctSentence: 'Pintar! Burung terbang di udara!', targetKey: 'sky', color: 'yellow', habitat: 'sky', variant: 'bird', hint: 'Burung mengepakkan sayap di udara!' },
  { id: 'h-butterfly', name: 'Kupu-kupu', spokenName: 'Kupu-kupu di Udara', correctSentence: 'Asyik! Kupu-kupu terbang di udara!', targetKey: 'sky', color: 'pink', habitat: 'sky', variant: 'butterfly', hint: 'Kupu-kupu terbang tinggi di udara!' },
  { id: 'h-balloon', name: 'Balon Udara', spokenName: 'Balon Udara di Langit', correctSentence: 'Keren! Balon udara melayang di udara!', targetKey: 'sky', color: 'purple', habitat: 'sky', variant: 'balloon', hint: 'Balon udara terbang melayang di langit!' },
]

/**
 * Konfigurasi default pilihan mode Tebak Warna (4 Warna & 6 Warna) sebelum masuk daftar murid.
 * Nantinya Dashboard guru dapat mengisi customItems, title, subtitle, maupun batas soal per mode.
 */
export const DEFAULT_COLOR_MODE_CONFIGS: TeacherColorModeConfig[] = [
  {
    colorCount: 4,
    title: '4 Warna',
    subtitle: 'Merah, Kuning, Biru, Hijau',
    minDrawCount: 5,
    drawCount: 8,
  },
  {
    colorCount: 6,
    title: '6 Warna',
    subtitle: 'Tambah Oranye & Ungu!',
    minDrawCount: 6,
    drawCount: 10,
  },
]

/** Mengembalikan konfigurasi Babak 1 sesuai pilihan 4 Warna atau 6 Warna serta override guru bila tersedia. */
export function getColorLevelByCount(
  colorCount: ColorCountOption,
  overrideConfig?: TeacherColorModeConfig
): GameLevel {
  const isRainbow = colorCount === 6
  const customItems = overrideConfig?.customItems
  const defaultMinDraw = isRainbow ? 6 : 5
  const defaultDraw = isRainbow ? 10 : 8

  const maxAvailable = customItems && customItems.length > 0 ? customItems.length : undefined
  const targetDraw = overrideConfig?.drawCount ?? defaultDraw
  const targetMinDraw = overrideConfig?.minDrawCount ?? defaultMinDraw
  const clampedDraw = maxAvailable ? Math.min(targetDraw, maxAvailable) : targetDraw
  const clampedMin = Math.min(
    clampedDraw,
    maxAvailable ? Math.min(targetMinDraw, maxAvailable) : targetMinDraw
  )

  return {
    id: 'color-basic',
    mode: 'color',
    title: 'Tebak Warna',
    subtitle: overrideConfig?.subtitle ?? (isRainbow ? '6 Warna Pelangi!' : '4 & 6 Warna Seru!'),
    badge: 'Babak 1',
    iconVariant: 'apple',
    iconColor: 'red',
    minDrawCount: clampedMin,
    drawCount: clampedDraw,
    baskets: isRainbow ? RAINBOW_COLOR_BASKETS : BASIC_COLOR_BASKETS,
    itemPool:
      customItems && customItems.length > 0
        ? customItems
        : isRainbow
          ? COLOR_RAINBOW_POOL
          : COLOR_BASIC_POOL,
  }
}

/** Daftar resmi 5 babak di Sort It! (ditampilkan di WelcomeScreen & dipakai useSortGame). */
export const GAME_LEVELS: GameLevel[] = [
  getColorLevelByCount(4),
  {
    id: 'shape-sort',
    mode: 'shape',
    title: 'Tebak Bentuk',
    subtitle: 'Tempel ke Bayangan Bentuk!',
    badge: 'Babak 2',
    iconVariant: 'pizza',
    iconColor: 'orange',
    iconImageSrc: SHAPE_ASSET_MAP.pizza,
    minDrawCount: 6,
    drawCount: 8,
    baskets: SHAPE_BASKETS,
    itemPool: SHAPE_POOL,
  },
  {
    id: 'shadow-sort',
    mode: 'shadow',
    title: 'Tebak Bayangan',
    subtitle: 'Cocokkan Gambar & Bayangannya!',
    badge: 'Babak 3',
    iconVariant: 'star',
    iconColor: 'orange',
    iconImageSrc: SHADOW_PAIR_MAP.cat.colorSrc,
    minDrawCount: 4,
    drawCount: 6,
    baskets: SHADOW_DEFAULT_BASKETS,
    itemPool: [],
  },
  {
    id: 'habitat-sort',
    mode: 'habitat',
    title: 'Tebak Tempat',
    subtitle: 'Laut, Darat, & Udara',
    badge: 'Babak 4',
    iconVariant: 'plane',
    iconColor: 'blue',
    minDrawCount: 6,
    drawCount: 9,
    baskets: HABITAT_BASKETS,
    itemPool: HABITAT_POOL,
  },
  {
    id: 'fruit-addition',
    mode: 'addition',
    title: 'Tambah Buah',
    subtitle: 'Hitung Buah 1–5 & 1–10!',
    badge: 'Babak 5',
    iconVariant: 'apple',
    iconColor: 'red',
    iconImageSrc: appleRedImg,
    drawCount: 6,
    baskets: [],
    itemPool: [],
  },
]

/** Mengacak urutan array menggunakan algoritma Fisher-Yates (dipakai acak soal, keranjang, & pilihan angka). */
export function shuffleArray<T>(list: readonly T[]): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/**
 * Mengambil soal secara merata dari tiap keranjang (round-robin teracak) sebanyak minDrawCount..drawCount,
 * supaya satu babak tidak didominasi 1 warna/bentuk saja.
 */
export function generateBalancedRandomizedItems(
  level: GameLevel,
  exactCount?: number
): GameObjectItem[] {
  const byTarget = new Map<string, Omit<GameObjectItem, 'sorted'>[]>()
  for (const basket of level.baskets) {
    byTarget.set(basket.targetKey, [])
  }
  for (const item of level.itemPool) {
    const group = byTarget.get(item.targetKey)
    if (group) group.push(item)
  }

  for (const [key, group] of byTarget.entries()) {
    byTarget.set(key, shuffleArray(group))
  }

  const minCount = level.minDrawCount ?? level.drawCount
  const targetCount =
    exactCount !== undefined
      ? exactCount
      : minCount < level.drawCount
        ? minCount + Math.floor(Math.random() * (level.drawCount - minCount + 1))
        : level.drawCount

  const chosen: Omit<GameObjectItem, 'sorted'>[] = []
  let roundIdx = 0
  while (chosen.length < targetCount) {
    let addedInRound = false
    for (const basket of shuffleArray(level.baskets)) {
      if (chosen.length >= targetCount) break
      const group = byTarget.get(basket.targetKey) ?? []
      if (roundIdx < group.length) {
        chosen.push(group[roundIdx])
        addedInRound = true
      }
    }
    if (!addedInRound) break
    roundIdx += 1
  }

  return shuffleArray(chosen).map((item) => ({
    ...item,
    sorted: false,
  }))
}
