/**
 * types.ts — Pusat definisi tipe TypeScript untuk seluruh game Sort It!
 * Mengontrol bentuk data status layar, mode permainan, benda, keranjang, soal, dan ringkasan hasil
 * yang dipakai bersama oleh useSortGame, semua screen, dan komponen UI.
 */

/** Tahapan layar aktif (ngaruh ke screen mana yang dirender di SortItGame.tsx). */
export type GameState =
  | 'students'
  | 'colorMode'
  | 'additionMode'
  | 'playMode'
  | 'ready'
  | 'allDone'
  | 'welcome'
  | 'tutorial'
  | 'learning'
  | 'playing'
  | 'checking'
  | 'correct'
  | 'retry'
  | 'completed'

/** 5 mode babak permainan (ngaruh ke aturan main, keranjang, dan screen yang tampil). */
export type GameMode = 'color' | 'shape' | 'shadow' | 'habitat' | 'addition'

/** Pilihan jumlah warna di babak Tebak Warna (ngaruh ke jumlah keranjang & item soal). */
export type ColorCountOption = 4 | 6

/** Pilihan rentang angka di babak Tambah Buah (ngaruh ke batas penjumlahan soal). */
export type AdditionRangeOption = '1-5' | '1-10'

export type SortColor =
  | 'red'
  | 'yellow'
  | 'blue'
  | 'green'
  | 'orange'
  | 'purple'
  | 'pink'
  | 'brown'

export type ShapeKind = 'circle' | 'triangle' | 'square' | 'star'

export type CategoryKind = 'fruit' | 'animal' | 'school'

export type HabitatKind = 'sea' | 'land' | 'sky'

/** Daftar variasi gambar SVG/buah yang dikenali oleh ObjectIllustration.tsx. */
export type ObjectVariant =
  | 'ball'
  | 'cup'
  | 'bag'
  | 'shoes'
  | 'apple'
  | 'banana'
  | 'strawberry'
  | 'cherry'
  | 'lemon'
  | 'pineapple'
  | 'blueberry'
  | 'avocado'
  | 'mango'
  | 'mangosteen'
  | 'plum'
  | 'star'
  | 'starfish'
  | 'whale'
  | 'leaf'
  | 'frog'
  | 'umbrella'
  | 'orange'
  | 'carrot'
  | 'grape'
  | 'eggplant'
  | 'donut'
  | 'clock'
  | 'pizza'
  | 'tent'
  | 'gift'
  | 'window'
  | 'pencil'
  | 'book'
  | 'fish'
  | 'butterfly'
  | 'flower'
  | 'candy'
  | 'cookie'
  | 'bear'
  | 'octopus'
  | 'ship'
  | 'car'
  | 'cat'
  | 'plane'
  | 'bird'
  | 'balloon'

/** Ekspresi & animasi tubuh maskot Bimo di GameMascot.tsx. */
export type MascotMood = 'wave' | 'point' | 'happy' | 'encourage' | 'dance'

/** Struktur 1 benda yang ditebak anak di GameObject.tsx & ColorSortScreen.tsx. */
export interface GameObjectItem {
  id: string
  name: string
  spokenName: string
  correctSentence: string
  targetKey: string
  color: SortColor
  shape?: ShapeKind
  category?: CategoryKind
  habitat?: HabitatKind
  variant: ObjectVariant
  imageSrc?: string
  hint: string
  sorted: boolean
}

/** Konfigurasi target keranjang/slot bayangan (dipakai SortingBasket.tsx & ShapeShadowSlot.tsx). */
/** Pilihan jumlah pemain di Sort It!: Sendiri (1 pemain) atau Berdua (split-screen kiri & kanan). */
export type PlayMode = 'individual' | 'multiplayer'

/** Alias kompatibilitas untuk pilihan jumlah pemain di Tambah Buah. */
export type AdditionPlayMode = PlayMode

/** Ringkasan hasil per pemain saat Tambah Buah dimainkan dalam mode Multiplayer berdua. */
export interface MultiplayerPlayerSummary {
  student: SortStudent
  correctCount: number
  attemptCount: number
  bestStreak: number
  totalQuestions: number
}

/** Template 1 soal Tambah Buah yang nantinya bisa diisi/diedit guru dari Dashboard. */
export interface TeacherAdditionQuestionTemplate {
  id: string
  leftCount: number
  rightCount: number
  fruitVariant?: ObjectVariant
  choices?: number[]
}

/** Konfigurasi 1 kategori mode Tambah Buah (misal 1-5 atau 1-10) yang siap disesuaikan dari Dashboard guru. */
export interface TeacherAdditionModeConfig {
  range: AdditionRangeOption
  title: string
  subtitle: string
  questionLimit: number
  customQuestions?: TeacherAdditionQuestionTemplate[]
}

/** Konfigurasi 1 kategori mode Tebak Warna (4 Warna atau 6 Warna) yang siap disesuaikan dari Dashboard guru nanti. */
export interface TeacherColorModeConfig {
  colorCount: ColorCountOption
  title: string
  subtitle: string
  minDrawCount: number
  drawCount: number
  customItems?: Omit<GameObjectItem, 'sorted'>[]
}

export interface BasketConfig {
  id: string
  targetKey: string
  label: string
  accentHex: string
  lightHex: string
  rimHex: string
  shadowHex: string
  badgeBgClass: string
  ringClass: string
  shapeKind?: ShapeKind
  categoryKind?: CategoryKind
  habitatKind?: HabitatKind
  shadowImageSrc?: string
}

export interface LearningChoiceItem {
  id: string
  name: string
  color: SortColor
  colorLabel: string
  variant: ObjectVariant
}

export interface ColorLearningChallenge {
  targetColor: SortColor
  targetLabel: string
  accentHex: string
  bgHex: string
  promptText: string
  choices: LearningChoiceItem[]
}

/** Konfigurasi 1 babak permainan di WelcomeScreen dan data gameLevels.ts. */
export interface GameLevel {
  id: string
  mode: GameMode
  title: string
  subtitle: string
  badge: string
  iconVariant: ObjectVariant
  iconColor: SortColor
  iconImageSrc?: string
  minDrawCount?: number
  drawCount: number
  baskets: BasketConfig[]
  itemPool: Omit<GameObjectItem, 'sorted'>[]
}

/** Struktur 1 soal penjumlahan di AdditionScreen.tsx (dibuat di additionQuestions.ts). */
export interface AdditionQuestion {
  id: string
  leftCount: number
  rightCount: number
  answer: number
  choices: number[]
  fruitName: string
  fruitVariant: ObjectVariant
  fruitColor: SortColor
  fruitImageSrc: string
  displaySentence: string
  spokenQuestion: string
  spokenCorrect: string
  praiseLabel: string
  hint: string
  answered: boolean
}

/** Ringkasan statistik sesi untuk ditampilkan di ResultScreen.tsx saat babak selesai. */
export interface SessionSummary {
  activityName: string
  levelTitle: string
  levelIndex: number
  totalLevels: number
  totalObjects: number
  correctCount: number
  attemptCount: number
  bestStreak: number
  status: 'completed' | 'in_progress'
}

/** Profil murid yang bermain Sort It! (dari backend Kiosk atau daftar contoh offline). */
export interface SortStudent {
  id: string
  name: string
  fullName?: string
  className?: string
  avatarUrl: string
  isMock?: boolean
}
