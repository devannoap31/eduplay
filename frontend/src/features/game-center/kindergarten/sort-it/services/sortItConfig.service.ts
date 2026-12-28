/**
 * sortItConfig.service.ts — Layanan penyimpanan & sinkronisasi konfigurasi soal Sort It! per akun guru.
 * Menghubungkan SortItEditor (Dashboard) dengan SortItGame (Game Center / Kiosk) lewat backend API
 * serta fallback ke localStorage agar tetap aman dipakai saat offline.
 */
import { apiClient, TOKEN_STORAGE_KEY } from '@/services/api.client'
import { getStoredGameCode } from '@/services/kiosk.service'
import {
  DEFAULT_ADDITION_MODE_CONFIGS,
  getOperatorSpokenWord,
} from '../data/additionQuestions'
import { SORT_IT_ASSET_MAP } from '../data/assetCatalog'
import {
  ALL_BUILTIN_SHAPE_BASKETS,
  COLOR_BASIC_POOL,
  COLOR_RAINBOW_POOL,
  DEFAULT_COLOR_MODE_CONFIGS,
  GAME_LEVELS,
  HABITAT_POOL,
  SHAPE_BASKETS,
  SHAPE_POOL,
} from '../data/gameLevels'
import { SHADOW_PAIRS, type ShadowPairItem } from '../data/shadowAssets'
import type {
  BasketConfig,
  BuiltInShapeKind,
  GameLevel,
  GameObjectItem,
  HabitatKind,
  MathOperator,
  ShapeKind,
  SortColor,
  SortItAssetEntry,
  SortItCustomBankItem,
  SortItCustomShapeBasket,
  SortItCustomUploadedAsset,
  SortItDashboardConfig,
  TeacherAdditionModeConfig,
  TeacherColorModeConfig,
} from '../types'

const LOCAL_STORAGE_CONFIG_KEY = 'tirtanusa_sort_it_teacher_config_v1'

const COLOR_LABELS: Record<SortColor, string> = {
  red: 'merah',
  yellow: 'kuning',
  blue: 'biru',
  green: 'hijau',
  orange: 'oranye',
  purple: 'ungu',
  pink: 'merah muda',
  brown: 'cokelat',
}

const SHAPE_LABELS: Record<string, string> = {
  circle: 'lingkaran',
  triangle: 'segitiga',
  square: 'persegi',
  star: 'bintang',
  rectangle: 'persegi panjang',
  oval: 'oval',
  heart: 'hati',
  diamond: 'belah ketupat',
}

const CUSTOM_SHAPE_THEME: Record<
  SortColor,
  {
    accentHex: string
    lightHex: string
    rimHex: string
    shadowHex: string
    badgeBgClass: string
    ringClass: string
  }
> = {
  red: { accentHex: '#EF4444', lightHex: '#FEE2E2', rimHex: '#DC2626', shadowHex: '#B91C1C', badgeBgClass: 'bg-red-500', ringClass: 'ring-red-400' },
  yellow: { accentHex: '#FACC15', lightHex: '#FEF9C3', rimHex: '#EAB308', shadowHex: '#CA8A04', badgeBgClass: 'bg-amber-500', ringClass: 'ring-yellow-400' },
  blue: { accentHex: '#0EA5E9', lightHex: '#E0F2FE', rimHex: '#0284C7', shadowHex: '#0369A1', badgeBgClass: 'bg-sky-500', ringClass: 'ring-sky-400' },
  green: { accentHex: '#22C55E', lightHex: '#DCFCE7', rimHex: '#16A34A', shadowHex: '#15803D', badgeBgClass: 'bg-emerald-500', ringClass: 'ring-emerald-400' },
  orange: { accentHex: '#F97316', lightHex: '#FFEDD5', rimHex: '#EA580C', shadowHex: '#C2410C', badgeBgClass: 'bg-orange-500', ringClass: 'ring-orange-400' },
  purple: { accentHex: '#8B5CF6', lightHex: '#EDE9FE', rimHex: '#7C3AED', shadowHex: '#5B21B6', badgeBgClass: 'bg-violet-500', ringClass: 'ring-violet-400' },
  pink: { accentHex: '#EC4899', lightHex: '#FCE7F3', rimHex: '#DB2777', shadowHex: '#9D174D', badgeBgClass: 'bg-pink-500', ringClass: 'ring-pink-400' },
  brown: { accentHex: '#92400E', lightHex: '#FEF3C7', rimHex: '#78350F', shadowHex: '#451A03', badgeBgClass: 'bg-amber-800', ringClass: 'ring-amber-700' },
}

const DEFAULT_ACTIVE_SHAPE_KEYS = SHAPE_BASKETS.map((b) => b.targetKey)

const HABITAT_PHRASES: Record<HabitatKind, string> = {
  sea: 'hidup di laut',
  land: 'berada di darat',
  sky: 'terbang di udara',
}

export function createDefaultSortItConfig(): SortItDashboardConfig {
  return {
    version: 1,
    customAssets: [],
    color: {
      drawCount4: 8,
      drawCount6: 10,
      selectedItemIds4: COLOR_BASIC_POOL.map((i) => i.id),
      selectedItemIds6: COLOR_RAINBOW_POOL.map((i) => i.id),
      extraItems4: [],
      extraItems6: [],
    },
    shape: {
      activeShapeKeys: [...DEFAULT_ACTIVE_SHAPE_KEYS],
      customShapes: [],
      drawCount: 8,
      selectedItemIds: SHAPE_POOL.map((i) => i.id),
      extraItems: [],
    },
    shadow: {
      drawCount: 6,
      selectedKeys: SHADOW_PAIRS.map((p) => p.key),
    },
    habitat: {
      drawCount: 9,
      selectedItemIds: HABITAT_POOL.map((i) => i.id),
      extraItems: [],
    },
    math: {
      operators: ['+'],
      easyRange: '1-5',
      hardRange: '1-10',
      questionLimit: 6,
      selectedFruitNames: [],
      customQuestions: [],
    },
  }
}

function clampCount(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback
  return Math.max(min, Math.min(max, Math.round(val)))
}

function cleanStringArray(val: unknown, fallback: string[]): string[] {
  if (!Array.isArray(val)) return fallback
  return val.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
}

function cleanCustomItems(val: unknown): SortItCustomBankItem[] {
  if (!Array.isArray(val)) return []
  return val.filter(
    (item): item is SortItCustomBankItem =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as SortItCustomBankItem).id === 'string' &&
      typeof (item as SortItCustomBankItem).assetId === 'string' &&
      typeof (item as SortItCustomBankItem).name === 'string' &&
      typeof (item as SortItCustomBankItem).targetKey === 'string'
  )
}

function cleanUploadedAssets(val: unknown): SortItCustomUploadedAsset[] {
  if (!Array.isArray(val)) return []
  return val
    .filter(
      (item): item is SortItCustomUploadedAsset =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as SortItCustomUploadedAsset).id === 'string' &&
        typeof (item as SortItCustomUploadedAsset).label === 'string' &&
        typeof (item as SortItCustomUploadedAsset).imageSrc === 'string' &&
        (item as SortItCustomUploadedAsset).imageSrc.startsWith('data:image/')
    )
    .slice(0, 30)
}

function cleanCustomShapes(val: unknown): SortItCustomShapeBasket[] {
  if (!Array.isArray(val)) return []
  const validSilhouettes: BuiltInShapeKind[] = [
    'circle',
    'triangle',
    'square',
    'star',
    'rectangle',
    'oval',
    'heart',
    'diamond',
  ]
  return val.filter(
    (item): item is SortItCustomShapeBasket =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as SortItCustomShapeBasket).key === 'string' &&
      typeof (item as SortItCustomShapeBasket).label === 'string' &&
      validSilhouettes.includes((item as SortItCustomShapeBasket).silhouette)
  )
}

export function normalizeSortItConfig(raw: unknown): SortItDashboardConfig {
  const def = createDefaultSortItConfig()
  if (!raw || typeof raw !== 'object') return def
  const r = raw as Partial<SortItDashboardConfig>

  const validOps: MathOperator[] = ['+', '-', '×', '÷']
  const parsedOps = Array.isArray(r.math?.operators)
    ? r.math.operators.filter((op): op is MathOperator => validOps.includes(op as MathOperator))
    : def.math.operators

  const parsedCustomShapes = cleanCustomShapes(r.shape?.customShapes)
  const parsedActiveShapeKeys = cleanStringArray(r.shape?.activeShapeKeys, def.shape.activeShapeKeys)

  return {
    version: 1,
    customAssets: cleanUploadedAssets(r.customAssets),
    color: {
      drawCount4: clampCount(r.color?.drawCount4, 4, 16, def.color.drawCount4),
      drawCount6: clampCount(r.color?.drawCount6, 6, 18, def.color.drawCount6),
      selectedItemIds4: cleanStringArray(r.color?.selectedItemIds4, def.color.selectedItemIds4),
      selectedItemIds6: cleanStringArray(r.color?.selectedItemIds6, def.color.selectedItemIds6),
      extraItems4: cleanCustomItems(r.color?.extraItems4),
      extraItems6: cleanCustomItems(r.color?.extraItems6),
    },
    shape: {
      activeShapeKeys:
        parsedActiveShapeKeys.length >= 2
          ? parsedActiveShapeKeys.slice(0, 4)
          : def.shape.activeShapeKeys,
      customShapes: parsedCustomShapes,
      drawCount: clampCount(r.shape?.drawCount, 2, 16, def.shape.drawCount),
      selectedItemIds: cleanStringArray(r.shape?.selectedItemIds, def.shape.selectedItemIds),
      extraItems: cleanCustomItems(r.shape?.extraItems),
    },
    shadow: {
      drawCount: clampCount(r.shadow?.drawCount, 3, 8, def.shadow.drawCount),
      selectedKeys: cleanStringArray(r.shadow?.selectedKeys, def.shadow.selectedKeys),
    },
    habitat: {
      drawCount: clampCount(r.habitat?.drawCount, 3, 12, def.habitat.drawCount),
      selectedItemIds: cleanStringArray(r.habitat?.selectedItemIds, def.habitat.selectedItemIds),
      extraItems: cleanCustomItems(r.habitat?.extraItems),
    },
    math: {
      operators: parsedOps.length > 0 ? parsedOps : ['+'],
      easyRange: '1-5',
      hardRange: r.math?.hardRange === '5-10' ? '5-10' : '1-10',
      questionLimit: clampCount(r.math?.questionLimit, 3, 12, def.math.questionLimit),
      selectedFruitNames: cleanStringArray(r.math?.selectedFruitNames, []),
      customQuestions: Array.isArray(r.math?.customQuestions)
        ? r.math.customQuestions
            .filter(
              (q) =>
                Boolean(q) &&
                typeof q === 'object' &&
                typeof q.leftCount === 'number' &&
                typeof q.rightCount === 'number' &&
                q.leftCount >= 1 &&
                q.rightCount >= 1
            )
            .map((q) => ({
              ...q,
              slotNumber:
                typeof q.slotNumber === 'number' && q.slotNumber >= 1
                  ? Math.round(q.slotNumber)
                  : null,
            }))
        : [],
    },
  }
}

export function getCachedLocalSortItConfig(): SortItDashboardConfig | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_CONFIG_KEY)
    if (!raw) return null
    return normalizeSortItConfig(JSON.parse(raw))
  } catch {
    return null
  }
}

export function setCachedLocalSortItConfig(config: SortItDashboardConfig): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(LOCAL_STORAGE_CONFIG_KEY, JSON.stringify(config))
  } catch {
    // Abaikan jika quota storage penuh
  }
}

export async function fetchTeacherSortItConfig(): Promise<SortItDashboardConfig> {
  try {
    const res = (await apiClient.get('/game-access/sort-it-config')) as unknown as {
      configData?: unknown
    } | null
    if (res?.configData) {
      const normalized = normalizeSortItConfig(res.configData)
      setCachedLocalSortItConfig(normalized)
      return normalized
    }
    return createDefaultSortItConfig()
  } catch {
    return getCachedLocalSortItConfig() ?? createDefaultSortItConfig()
  }
}

export async function saveTeacherSortItConfig(
  config: SortItDashboardConfig
): Promise<SortItDashboardConfig> {
  const normalized = normalizeSortItConfig(config)
  setCachedLocalSortItConfig(normalized)
  const res = (await apiClient.put('/game-access/sort-it-config', {
    configData: normalized,
  })) as unknown as { configData?: unknown } | null
  if (res?.configData) {
    return normalizeSortItConfig(res.configData)
  }
  return normalized
}

export async function fetchRuntimeSortItConfig(): Promise<SortItDashboardConfig | null> {
  const gameCode = getStoredGameCode()
  if (gameCode) {
    try {
      const res = (await apiClient.get('/game-access/sort-it-config/kiosk', {
        headers: { 'x-game-code': gameCode },
      })) as unknown as { configData?: unknown } | null
      if (res?.configData) {
        const normalized = normalizeSortItConfig(res.configData)
        setCachedLocalSortItConfig(normalized)
        return normalized
      }
      return null
    } catch {
      // Fallback ke cache lokal jika offline
    }
  }

  if (typeof window !== 'undefined' && localStorage.getItem(TOKEN_STORAGE_KEY)) {
    try {
      const res = (await apiClient.get('/game-access/sort-it-config')) as unknown as {
        configData?: unknown
      } | null
      if (res?.configData) {
        return normalizeSortItConfig(res.configData)
      }
    } catch {
      // Abaikan
    }
  }

  return getCachedLocalSortItConfig()
}

function buildExtraSortItems(
  extraItems: readonly SortItCustomBankItem[],
  mode: 'color' | 'shape' | 'habitat',
  customShapeLabelMap?: ReadonlyMap<string, string>,
  customAssetMap?: ReadonlyMap<string, SortItAssetEntry>
): Omit<GameObjectItem, 'sorted'>[] {
  const result: Omit<GameObjectItem, 'sorted'>[] = []
  for (const extra of extraItems) {
    const entry = SORT_IT_ASSET_MAP[extra.assetId] ?? customAssetMap?.get(extra.assetId)
    if (!entry) continue

    if (mode === 'color') {
      const targetColor = extra.targetKey as SortColor
      const colorWord = COLOR_LABELS[targetColor] ?? extra.targetKey
      result.push({
        id: extra.id,
        name: extra.name,
        spokenName: `${extra.name} ${colorWord}`,
        correctSentence: `Hebat! ${extra.name} masuk keranjang ${colorWord}!`,
        targetKey: targetColor,
        color: targetColor,
        variant: entry.variant,
        imageSrc: entry.imageSrc,
        hint: `Cocokkan ${extra.name} dengan keranjang warna ${colorWord} ya!`,
      })
    } else if (mode === 'shape') {
      const targetShape = extra.targetKey as ShapeKind
      const shapeWord =
        customShapeLabelMap?.get(targetShape) ?? SHAPE_LABELS[targetShape] ?? extra.targetKey
      result.push({
        id: extra.id,
        name: extra.name,
        spokenName: `${extra.name} ${shapeWord}`,
        correctSentence: `Pintar! ${extra.name} cocok di bentuk ${shapeWord}!`,
        targetKey: targetShape,
        color: entry.defaultColor,
        shape: targetShape,
        variant: entry.variant,
        imageSrc: entry.imageSrc,
        hint: `Perhatikan bentuk ${extra.name}, cocokkan dengan bayangan ${shapeWord}!`,
      })
    } else {
      const targetHabitat = extra.targetKey as HabitatKind
      const habitatWord = HABITAT_PHRASES[targetHabitat] ?? 'ada di tempat ini'
      result.push({
        id: extra.id,
        name: extra.name,
        spokenName: `${extra.name}`,
        correctSentence: `Yey! ${extra.name} ${habitatWord}!`,
        targetKey: targetHabitat,
        color: entry.defaultColor,
        habitat: targetHabitat,
        variant: entry.variant,
        imageSrc: entry.imageSrc,
        hint: `Pikirkan di mana ${extra.name} berada: laut, darat, atau udara?`,
      })
    }
  }
  return result
}

function getOperatorModeLabel(operators: readonly MathOperator[]): string {
  if (operators.length === 1) {
    switch (operators[0]) {
      case '-':
        return 'Kurang'
      case '×':
        return 'Kali'
      case '÷':
        return 'Bagi'
      default:
        return 'Tambah'
    }
  }
  return 'Hitung'
}

export interface ResolvedSortItRuntimeConfig {
  colorModes: TeacherColorModeConfig[]
  shapeLevel: GameLevel
  shadowPairs: ShadowPairItem[]
  shadowDrawCount: number
  habitatLevel: GameLevel
  additionModes: TeacherAdditionModeConfig[]
}

/** Mengubah konfigurasi Dashboard guru menjadi data permainan Sort It! yang siap pakai di runtime. */
export function buildRuntimeSortItOverrides(
  config: SortItDashboardConfig | null
): ResolvedSortItRuntimeConfig | null {
  if (!config) return null

  const customAssetMap = new Map<string, SortItAssetEntry>(
    (config.customAssets ?? []).map((ca) => [
      ca.id,
      {
        id: ca.id,
        label: ca.label,
        category: 'custom',
        imageSrc: ca.imageSrc,
        variant: 'ball',
        defaultColor: ca.defaultColor ?? 'blue',
      },
    ])
  )

  // 1. Tebak Warna (4 Warna & 6 Warna)
  const pool4Ids = new Set(config.color.selectedItemIds4)
  const base4 = COLOR_BASIC_POOL.filter((item) => pool4Ids.has(item.id))
  const items4 = [
    ...base4,
    ...buildExtraSortItems(config.color.extraItems4, 'color', undefined, customAssetMap),
  ]

  const pool6Ids = new Set(config.color.selectedItemIds6)
  const base6 = COLOR_RAINBOW_POOL.filter((item) => pool6Ids.has(item.id))
  const items6 = [
    ...base6,
    ...buildExtraSortItems(config.color.extraItems6, 'color', undefined, customAssetMap),
  ]

  const colorModes: TeacherColorModeConfig[] = [
    {
      ...DEFAULT_COLOR_MODE_CONFIGS[0],
      drawCount: config.color.drawCount4,
      minDrawCount: Math.min(config.color.drawCount4, 5),
      customItems: items4.length > 0 ? items4 : undefined,
    },
    {
      ...DEFAULT_COLOR_MODE_CONFIGS[1],
      drawCount: config.color.drawCount6,
      minDrawCount: Math.min(config.color.drawCount6, 6),
      customItems: items6.length > 0 ? items6 : undefined,
    },
  ]

  // 2. Tebak Bentuk (ruang bentuk dinamis + benda tercentang + tambahan guru)
  const defaultShapeLevel = GAME_LEVELS.find((l) => l.mode === 'shape') ?? GAME_LEVELS[1]
  const customShapeBaskets: BasketConfig[] = config.shape.customShapes.map((cs) => {
    const theme = CUSTOM_SHAPE_THEME[cs.color] ?? CUSTOM_SHAPE_THEME.blue
    return {
      id: cs.key,
      targetKey: cs.key,
      label: cs.label,
      ...theme,
      shapeKind: cs.silhouette,
    }
  })
  const allShapeBaskets = [...ALL_BUILTIN_SHAPE_BASKETS, ...customShapeBaskets]
  const activeKeySet = new Set(config.shape.activeShapeKeys.slice(0, 4))
  const activeShapeBaskets = allShapeBaskets.filter((b) => activeKeySet.has(b.targetKey)).slice(0, 4)
  const resolvedShapeBaskets =
    activeShapeBaskets.length >= 2 ? activeShapeBaskets : SHAPE_BASKETS
  const resolvedShapeKeySet = new Set(resolvedShapeBaskets.map((b) => b.targetKey))
  const customShapeLabelMap = new Map(
    resolvedShapeBaskets.map((b) => [b.targetKey, b.label.toLowerCase()])
  )

  const shapeIds = new Set(config.shape.selectedItemIds)
  const baseShapes = SHAPE_POOL.filter(
    (item) => shapeIds.has(item.id) && resolvedShapeKeySet.has(item.targetKey)
  )
  const extraShapeItems = buildExtraSortItems(
    config.shape.extraItems,
    'shape',
    customShapeLabelMap,
    customAssetMap
  ).filter((item) => resolvedShapeKeySet.has(item.targetKey))
  const combinedShapeItems = [...baseShapes, ...extraShapeItems]
  const finalShapeItems =
    combinedShapeItems.length > 0
      ? combinedShapeItems
      : SHAPE_POOL.filter((item) => resolvedShapeKeySet.has(item.targetKey))
  const clampedShapeDraw = Math.min(
    config.shape.drawCount,
    Math.max(1, finalShapeItems.length)
  )

  const shapeLevel: GameLevel = {
    ...defaultShapeLevel,
    baskets: resolvedShapeBaskets,
    minDrawCount: Math.min(clampedShapeDraw, Math.max(2, resolvedShapeBaskets.length)),
    drawCount: clampedShapeDraw,
    itemPool: finalShapeItems.length > 0 ? finalShapeItems : defaultShapeLevel.itemPool,
  }

  // 3. Tebak Bayangan
  const shadowKeySet = new Set(config.shadow.selectedKeys)
  const filteredShadowPairs = SHADOW_PAIRS.filter((pair) => shadowKeySet.has(pair.key))
  const shadowPairs = filteredShadowPairs.length > 0 ? filteredShadowPairs : SHADOW_PAIRS

  // 4. Tebak Tempat
  const defaultHabitatLevel = GAME_LEVELS.find((l) => l.mode === 'habitat') ?? GAME_LEVELS[3]
  const habitatIds = new Set(config.habitat.selectedItemIds)
  const baseHabitat = HABITAT_POOL.filter((item) => habitatIds.has(item.id))
  const habitatItems = [
    ...baseHabitat,
    ...buildExtraSortItems(config.habitat.extraItems, 'habitat', undefined, customAssetMap),
  ]
  const habitatLevel: GameLevel = {
    ...defaultHabitatLevel,
    minDrawCount: Math.min(config.habitat.drawCount, Math.max(3, habitatItems.length || 6)),
    drawCount: config.habitat.drawCount,
    itemPool: habitatItems.length > 0 ? habitatItems : defaultHabitatLevel.itemPool,
  }

  // 5. Berhitung Buah (+, -, ×, ÷ dan 1-5 vs 1-10 / 5-10)
  const ops = config.math.operators.length > 0 ? config.math.operators : (['+'] as MathOperator[])
  const opLabel = getOperatorModeLabel(ops)
  const opWords = ops.map((op) => getOperatorSpokenWord(op)).join(' / ')
  const hardRange = config.math.hardRange

  const additionModes: TeacherAdditionModeConfig[] = [
    {
      ...DEFAULT_ADDITION_MODE_CONFIGS[0],
      range: '1-5',
      title: `${opLabel} 1–5`,
      subtitle: `Operasi ${opWords} • Angka 1 sampai 5`,
      questionLimit: config.math.questionLimit,
      operators: ops,
      allowedFruitNames: config.math.selectedFruitNames,
      customQuestions: config.math.customQuestions.filter((q) => {
        const op = q.operator ?? '+'
        if (op === '×') return q.leftCount <= 5 && q.rightCount <= 5
        if (op === '÷') return q.rightCount <= 5 && q.leftCount / q.rightCount <= 5
        const val = op === '+' ? q.leftCount + q.rightCount : q.leftCount
        return val <= 5
      }),
    },
    {
      ...DEFAULT_ADDITION_MODE_CONFIGS[1],
      range: hardRange,
      title: `${opLabel} ${hardRange === '5-10' ? '5–10' : '1–10'}`,
      subtitle: `Operasi ${opWords} • Angka ${hardRange === '5-10' ? '5 sampai 10' : '1 sampai 10'}`,
      questionLimit: config.math.questionLimit,
      operators: ops,
      allowedFruitNames: config.math.selectedFruitNames,
      customQuestions: config.math.customQuestions,
    },
  ]

  return {
    colorModes,
    shapeLevel,
    shadowPairs,
    shadowDrawCount: config.shadow.drawCount,
    habitatLevel,
    additionModes,
  }
}
