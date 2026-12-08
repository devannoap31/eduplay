import type {
  BasketConfig,
  ColorLearningChallenge,
  GameLevel,
  GameObjectItem,
} from '../types'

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

export const CATEGORY_BASKETS: BasketConfig[] = [
  {
    id: 'fruit',
    targetKey: 'fruit',
    label: 'Buah',
    accentHex: '#EF4444',
    lightHex: '#FEE2E2',
    rimHex: '#DC2626',
    shadowHex: '#B91C1C',
    badgeBgClass: 'bg-rose-500',
    ringClass: 'ring-rose-400',
    categoryKind: 'fruit',
  },
  {
    id: 'animal',
    targetKey: 'animal',
    label: 'Hewan',
    accentHex: '#22C55E',
    lightHex: '#DCFCE7',
    rimHex: '#16A34A',
    shadowHex: '#15803D',
    badgeBgClass: 'bg-emerald-500',
    ringClass: 'ring-emerald-400',
    categoryKind: 'animal',
  },
  {
    id: 'school',
    targetKey: 'school',
    label: 'Sekolah',
    accentHex: '#3B82F6',
    lightHex: '#DBEAFE',
    rimHex: '#2563EB',
    shadowHex: '#1D4ED8',
    badgeBgClass: 'bg-blue-500',
    ringClass: 'ring-blue-400',
    categoryKind: 'school',
  },
]

/**
 * Tantangan pengenalan warna campuran (setiap babak menampilkan 4 warna berbeda agar kontras dan mudah dijawab anak TK).
 */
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

const COLOR_BASIC_POOL: Omit<GameObjectItem, 'sorted'>[] = [
  { id: 'c-ball-red', name: 'Bola', spokenName: 'Bola Merah', correctSentence: 'Yeay, betul! Bolanya warna merah!', targetKey: 'red', color: 'red', variant: 'ball', hint: 'Bola ini warnanya merah ya!' },
  { id: 'c-apple-red', name: 'Apel', spokenName: 'Apel Merah', correctSentence: 'Pintar! Apelnya warna merah!', targetKey: 'red', color: 'red', variant: 'apple', hint: 'Apel manis ini warnanya merah!' },
  { id: 'c-strawberry-red', name: 'Stroberi', spokenName: 'Stroberi Merah', correctSentence: 'Asyik! Stroberinya warna merah!', targetKey: 'red', color: 'red', variant: 'strawberry', hint: 'Stroberi segar ini warnanya merah!' },
  { id: 'c-cup-yellow', name: 'Gelas', spokenName: 'Gelas Kuning', correctSentence: 'Hebat! Gelasnya warna kuning!', targetKey: 'yellow', color: 'yellow', variant: 'cup', hint: 'Gelas lucu ini warnanya kuning!' },
  { id: 'c-banana-yellow', name: 'Pisang', spokenName: 'Pisang Kuning', correctSentence: 'Yeay! Pisangnya warna kuning!', targetKey: 'yellow', color: 'yellow', variant: 'banana', hint: 'Pisang manis ini warnanya kuning!' },
  { id: 'c-star-yellow', name: 'Bintang', spokenName: 'Bintang Kuning', correctSentence: 'Keren! Bintangnya warna kuning!', targetKey: 'yellow', color: 'yellow', variant: 'star', hint: 'Bintang berkilau ini warnanya kuning!' },
  { id: 'c-bag-blue', name: 'Tas', spokenName: 'Tas Biru', correctSentence: 'Betul! Tasnya warna biru!', targetKey: 'blue', color: 'blue', variant: 'bag', hint: 'Tas sekolah ini warnanya biru!' },
  { id: 'c-whale-blue', name: 'Paus', spokenName: 'Paus Biru', correctSentence: 'Pintar! Pausnya warna biru!', targetKey: 'blue', color: 'blue', variant: 'whale', hint: 'Ikan paus lucu ini warnanya biru!' },
  { id: 'c-umbrella-blue', name: 'Payung', spokenName: 'Payung Biru', correctSentence: 'Asyik! Payungnya warna biru!', targetKey: 'blue', color: 'blue', variant: 'umbrella', hint: 'Payung ini warnanya biru!' },
  { id: 'c-shoes-green', name: 'Sepatu', spokenName: 'Sepatu Hijau', correctSentence: 'Hebat! Sepatunya warna hijau!', targetKey: 'green', color: 'green', variant: 'shoes', hint: 'Sepatu keren ini warnanya hijau!' },
  { id: 'c-frog-green', name: 'Katak', spokenName: 'Katak Hijau', correctSentence: 'Yeay! Kataknya warna hijau!', targetKey: 'green', color: 'green', variant: 'frog', hint: 'Katak lucu ini warnanya hijau!' },
  { id: 'c-leaf-green', name: 'Daun', spokenName: 'Daun Hijau', correctSentence: 'Bagus! Daunnya warna hijau!', targetKey: 'green', color: 'green', variant: 'leaf', hint: 'Daun segar ini warnanya hijau!' },
]

const COLOR_RAINBOW_POOL: Omit<GameObjectItem, 'sorted'>[] = [
  ...COLOR_BASIC_POOL,
  { id: 'c-orange-orange', name: 'Jeruk', spokenName: 'Jeruk Oranye', correctSentence: 'Pintar! Jeruknya warna oranye!', targetKey: 'orange', color: 'orange', variant: 'orange', hint: 'Jeruk segar ini warnanya oranye!' },
  { id: 'c-carrot-orange', name: 'Wortel', spokenName: 'Wortel Oranye', correctSentence: 'Hebat! Wortelnya warna oranye!', targetKey: 'orange', color: 'orange', variant: 'carrot', hint: 'Wortel sehat ini warnanya oranye!' },
  { id: 'c-grape-purple', name: 'Anggur', spokenName: 'Anggur Ungu', correctSentence: 'Asyik! Anggurnya warna ungu!', targetKey: 'purple', color: 'purple', variant: 'grape', hint: 'Anggur manis ini warnanya ungu!' },
  { id: 'c-eggplant-purple', name: 'Terong', spokenName: 'Terong Ungu', correctSentence: 'Betul! Terongnya warna ungu!', targetKey: 'purple', color: 'purple', variant: 'eggplant', hint: 'Terong ini warnanya ungu!' },
]

const SHAPE_POOL: Omit<GameObjectItem, 'sorted'>[] = [
  { id: 's-donut', name: 'Donat', spokenName: 'Donat Lingkaran', correctSentence: 'Yeay! Donatnya bulat seperti lingkaran!', targetKey: 'circle', color: 'red', shape: 'circle', variant: 'donut', hint: 'Donatnya bulat seperti lingkaran ya!' },
  { id: 's-clock', name: 'Jam', spokenName: 'Jam Lingkaran', correctSentence: 'Pintar! Jamnya berbentuk lingkaran!', targetKey: 'circle', color: 'blue', shape: 'circle', variant: 'clock', hint: 'Jam dinding ini bentuknya lingkaran!' },
  { id: 's-ball', name: 'Bola', spokenName: 'Bola Lingkaran', correctSentence: 'Betul! Bolanya berbentuk lingkaran!', targetKey: 'circle', color: 'yellow', shape: 'circle', variant: 'ball', hint: 'Bola bulat ini bentuknya lingkaran!' },
  { id: 's-pizza', name: 'Pizza', spokenName: 'Pizza Segitiga', correctSentence: 'Asyik! Pizzanya berbentuk segitiga!', targetKey: 'triangle', color: 'orange', shape: 'triangle', variant: 'pizza', hint: 'Potongan pizza punya tiga sudut, bentuknya segitiga!' },
  { id: 's-tent', name: 'Tenda', spokenName: 'Tenda Segitiga', correctSentence: 'Hebat! Tendanya berbentuk segitiga!', targetKey: 'triangle', color: 'green', shape: 'triangle', variant: 'tent', hint: 'Tenda kemah ini bentuknya segitiga!' },
  { id: 's-gift', name: 'Kado', spokenName: 'Kado Persegi', correctSentence: 'Keren! Kadonya berbentuk persegi!', targetKey: 'square', color: 'purple', shape: 'square', variant: 'gift', hint: 'Kotak kado punya empat sisi sama, bentuknya persegi!' },
  { id: 's-window', name: 'Jendela', spokenName: 'Jendela Persegi', correctSentence: 'Pintar! Jendelanya berbentuk persegi!', targetKey: 'square', color: 'blue', shape: 'square', variant: 'window', hint: 'Jendela ini bentuknya persegi!' },
  { id: 's-star', name: 'Bintang', spokenName: 'Bintang', correctSentence: 'Yeay! Ini bentuknya bintang!', targetKey: 'star', color: 'yellow', shape: 'star', variant: 'star', hint: 'Ini bentuknya bintang berkilau!' },
]

const CATEGORY_POOL: Omit<GameObjectItem, 'sorted'>[] = [
  { id: 'k-apple', name: 'Apel', spokenName: 'Apel adalah Buah', correctSentence: 'Yeay, betul! Apel itu buah!', targetKey: 'fruit', color: 'red', category: 'fruit', variant: 'apple', hint: 'Apel bisa dimakan, masuk kelompok buah ya!' },
  { id: 'k-banana', name: 'Pisang', spokenName: 'Pisang adalah Buah', correctSentence: 'Pintar! Pisang itu buah-buahan!', targetKey: 'fruit', color: 'yellow', category: 'fruit', variant: 'banana', hint: 'Pisang manis masuk kelompok buah!' },
  { id: 'k-orange', name: 'Jeruk', spokenName: 'Jeruk adalah Buah', correctSentence: 'Asyik! Jeruk itu buah segar!', targetKey: 'fruit', color: 'orange', category: 'fruit', variant: 'orange', hint: 'Jeruk masuk kelompok buah!' },
  { id: 'k-grape', name: 'Anggur', spokenName: 'Anggur adalah Buah', correctSentence: 'Hebat! Anggur itu buah manis!', targetKey: 'fruit', color: 'purple', category: 'fruit', variant: 'grape', hint: 'Anggur masuk kelompok buah!' },
  { id: 'k-frog', name: 'Katak', spokenName: 'Katak adalah Hewan', correctSentence: 'Betul! Katak itu hewan!', targetKey: 'animal', color: 'green', category: 'animal', variant: 'frog', hint: 'Katak bisa melompat, masuk kelompok hewan!' },
  { id: 'k-whale', name: 'Paus', spokenName: 'Paus adalah Hewan', correctSentence: 'Pintar! Paus itu hewan laut!', targetKey: 'animal', color: 'blue', category: 'animal', variant: 'whale', hint: 'Paus berenang di laut, masuk kelompok hewan!' },
  { id: 'k-fish', name: 'Ikan', spokenName: 'Ikan adalah Hewan', correctSentence: 'Asyik! Ikan itu hewan!', targetKey: 'animal', color: 'orange', category: 'animal', variant: 'fish', hint: 'Ikan berenang di air, masuk kelompok hewan!' },
  { id: 'k-butterfly', name: 'Kupu-kupu', spokenName: 'Kupu-kupu adalah Hewan', correctSentence: 'Hebat! Kupu-kupu itu hewan!', targetKey: 'animal', color: 'purple', category: 'animal', variant: 'butterfly', hint: 'Kupu-kupu terbang cantik, masuk kelompok hewan!' },
  { id: 'k-bag', name: 'Tas', spokenName: 'Tas untuk Sekolah', correctSentence: 'Yeay! Tas dipakai ke sekolah!', targetKey: 'school', color: 'blue', category: 'school', variant: 'bag', hint: 'Tas dibawa saat berangkat ke sekolah!' },
  { id: 'k-book', name: 'Buku', spokenName: 'Buku untuk Sekolah', correctSentence: 'Pintar! Buku untuk belajar di sekolah!', targetKey: 'school', color: 'green', category: 'school', variant: 'book', hint: 'Buku dipakai belajar di sekolah!' },
  { id: 'k-pencil', name: 'Pensil', spokenName: 'Pensil untuk Sekolah', correctSentence: 'Betul! Pensil untuk menulis di sekolah!', targetKey: 'school', color: 'yellow', category: 'school', variant: 'pencil', hint: 'Pensil dipakai menulis di sekolah!' },
  { id: 'k-shoes', name: 'Sepatu', spokenName: 'Sepatu untuk Sekolah', correctSentence: 'Asyik! Sepatu dipakai ke sekolah!', targetKey: 'school', color: 'red', category: 'school', variant: 'shoes', hint: 'Sepatu dipakai saat ke sekolah!' },
]

/**
 * Urutan petualangan bertahap:
 * 1. Tebak Warna Dasar -> 2. Tebak Bentuk -> 3. Tebak Kategori -> 4. Warna Pelangi
 */
export const GAME_LEVELS: GameLevel[] = [
  {
    id: 'color-basic',
    mode: 'color',
    title: 'Tebak Warna',
    subtitle: 'Merah, Kuning, Biru, Hijau',
    badge: 'Babak 1',
    iconVariant: 'apple',
    iconColor: 'red',
    drawCount: 8,
    baskets: BASIC_COLOR_BASKETS,
    itemPool: COLOR_BASIC_POOL,
  },
  {
    id: 'shape-sort',
    mode: 'shape',
    title: 'Tebak Bentuk',
    subtitle: 'Lingkaran, Segitiga, Persegi, Bintang',
    badge: 'Babak 2',
    iconVariant: 'pizza',
    iconColor: 'orange',
    drawCount: 8,
    baskets: SHAPE_BASKETS,
    itemPool: SHAPE_POOL,
  },
  {
    id: 'category-sort',
    mode: 'category',
    title: 'Tebak Kategori',
    subtitle: 'Buah, Hewan, & Sekolah',
    badge: 'Babak 3',
    iconVariant: 'butterfly',
    iconColor: 'purple',
    drawCount: 9,
    baskets: CATEGORY_BASKETS,
    itemPool: CATEGORY_POOL,
  },
  {
    id: 'color-rainbow',
    mode: 'color',
    title: 'Warna Pelangi',
    subtitle: '6 Warna Seru!',
    badge: 'Babak 4',
    iconVariant: 'grape',
    iconColor: 'purple',
    drawCount: 9,
    baskets: RAINBOW_COLOR_BASKETS,
    itemPool: COLOR_RAINBOW_POOL,
  },
]

export function shuffleArray<T>(list: readonly T[]): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function generateBalancedRandomizedItems(level: GameLevel): GameObjectItem[] {
  const byTarget = new Map<string, Omit<GameObjectItem, 'sorted'>[]>()
  for (const basket of level.baskets) {
    byTarget.set(basket.targetKey, [])
  }
  for (const item of level.itemPool) {
    const group = byTarget.get(item.targetKey)
    if (group) group.push(item)
  }

  const chosen: Omit<GameObjectItem, 'sorted'>[] = []
  for (const basket of shuffleArray(level.baskets)) {
    const group = shuffleArray(byTarget.get(basket.targetKey) ?? [])
    if (group.length > 0 && chosen.length < level.drawCount) {
      chosen.push(group[0])
    }
  }

  const chosenIds = new Set(chosen.map((i) => i.id))
  const remainingPool = shuffleArray(level.itemPool.filter((i) => !chosenIds.has(i.id)))
  for (const item of remainingPool) {
    if (chosen.length >= level.drawCount) break
    chosen.push(item)
  }

  return shuffleArray(chosen).map((item) => ({
    ...item,
    sorted: false,
  }))
}
