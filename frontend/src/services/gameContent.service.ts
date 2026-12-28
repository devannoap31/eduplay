import { apiClient } from './api.client';

const GAME_CONTENT_CACHE_PREFIX = 'tirtanusa_game_content_';

export type GameStage = 'TK' | 'SD' | 'SMP';
export type GameModeType = 'INDIVIDUAL' | 'COOPERATIVE' | 'TEAM_BATTLE';
export type GameActiveStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';

export interface GameConfigurationDto {
  id: string;
  gameId: string;
  level: number;
  title: string;
  configData: Record<string, unknown>;
  difficulty: string;
  status: GameActiveStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface GameDetailDto {
  id: string;
  subjectId: string | null;
  slug: string;
  title: string;
  description: string | null;
  category: string;
  stage: GameStage;
  thumbnailUrl: string | null;
  supportedModes: GameModeType[];
  status: GameActiveStatus;
  configurations: GameConfigurationDto[];
  createdAt?: string;
  updatedAt?: string;
}

export interface NumberOrderingSortLevelConfig {
  level: number;
  label: string;
  slotCount: number;
  defaultOrder: 'asc' | 'desc';
  pools: number[][];
}

export interface NumberOrderingMissingLevelConfig {
  level: number;
  label: string;
  slotCount: number;
  missingCount: number;
  sequences: number[][];
  distractors: number[];
}

export interface NumberOrderingContentResult {
  sortLevels: NumberOrderingSortLevelConfig[];
  missingLevels: NumberOrderingMissingLevelConfig[];
  source: 'backend' | 'cache' | 'fallback';
  gameTitle?: string;
}

export interface SaveGameConfigurationItem {
  level: number;
  title: string;
  difficulty?: string;
  status?: GameActiveStatus;
  configData: Record<string, unknown>;
}

export const DEFAULT_NUMBER_ORDERING_SORT_LEVELS: NumberOrderingSortLevelConfig[] = [
  { level: 1, label: 'LEVEL 01', slotCount: 3, defaultOrder: 'asc', pools: [[1, 2, 3], [2, 3, 4], [3, 4, 5], [1, 3, 5]] },
  { level: 2, label: 'LEVEL 02', slotCount: 3, defaultOrder: 'desc', pools: [[4, 5, 6], [5, 6, 7], [2, 4, 6], [7, 8, 9]] },
  { level: 3, label: 'LEVEL 03', slotCount: 4, defaultOrder: 'asc', pools: [[1, 2, 3, 4], [2, 3, 4, 5], [4, 5, 6, 7], [6, 7, 8, 9]] },
  { level: 4, label: 'LEVEL 04', slotCount: 4, defaultOrder: 'desc', pools: [[2, 4, 6, 8], [1, 3, 5, 7], [3, 5, 7, 9], [5, 6, 7, 8]] },
  { level: 5, label: 'LEVEL 05', slotCount: 4, defaultOrder: 'asc', pools: [[3, 6, 8, 10], [7, 8, 9, 10], [2, 5, 8, 10], [4, 6, 9, 10]] },
  { level: 6, label: 'LEVEL 06', slotCount: 5, defaultOrder: 'asc', pools: [[1, 2, 3, 4, 5], [3, 4, 5, 6, 7], [6, 7, 8, 9, 10], [2, 4, 6, 8, 10]] },
  { level: 7, label: 'LEVEL 07', slotCount: 5, defaultOrder: 'desc', pools: [[1, 3, 5, 7, 9], [4, 5, 6, 7, 8], [8, 9, 10, 11, 12], [10, 11, 12, 13, 14]] },
  { level: 8, label: 'LEVEL 08', slotCount: 5, defaultOrder: 'asc', pools: [[11, 12, 13, 14, 15], [10, 12, 14, 16, 18], [15, 16, 17, 18, 19], [12, 14, 16, 18, 20]] },
];

export const DEFAULT_NUMBER_ORDERING_MISSING_LEVELS: NumberOrderingMissingLevelConfig[] = [
  { level: 1, label: 'LEVEL 01', slotCount: 3, missingCount: 1, sequences: [[1, 2, 3], [2, 3, 4], [3, 4, 5]], distractors: [6, 7, 8] },
  { level: 2, label: 'LEVEL 02', slotCount: 3, missingCount: 1, sequences: [[4, 5, 6], [5, 6, 7], [7, 8, 9]], distractors: [2, 3, 10] },
  { level: 3, label: 'LEVEL 03', slotCount: 4, missingCount: 2, sequences: [[1, 2, 3, 4], [2, 3, 4, 5], [3, 4, 5, 6]], distractors: [8, 9, 10] },
  { level: 4, label: 'LEVEL 04', slotCount: 4, missingCount: 2, sequences: [[5, 6, 7, 8], [6, 7, 8, 9], [7, 8, 9, 10]], distractors: [1, 2, 4] },
  { level: 5, label: 'LEVEL 05', slotCount: 4, missingCount: 2, sequences: [[2, 4, 6, 8], [1, 3, 5, 7], [4, 6, 8, 10]], distractors: [3, 5, 9] },
  { level: 6, label: 'LEVEL 06', slotCount: 5, missingCount: 2, sequences: [[1, 2, 3, 4, 5], [4, 5, 6, 7, 8], [6, 7, 8, 9, 10]], distractors: [11, 12, 3] },
  { level: 7, label: 'LEVEL 07', slotCount: 5, missingCount: 3, sequences: [[8, 9, 10, 11, 12], [10, 11, 12, 13, 14], [11, 12, 13, 14, 15]], distractors: [5, 7, 17] },
  { level: 8, label: 'LEVEL 08', slotCount: 5, missingCount: 3, sequences: [[12, 14, 16, 18, 20], [15, 16, 17, 18, 19], [16, 17, 18, 19, 20]], distractors: [10, 11, 13] },
];

function clearCachedGame(slug: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(`${GAME_CONTENT_CACHE_PREFIX}${slug}`);
  } catch {
    // Abaikan jika localStorage dibatasi
  }
}

function readCachedGame(slug: string): GameDetailDto | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${GAME_CONTENT_CACHE_PREFIX}${slug}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameDetailDto;
    return parsed && typeof parsed === 'object' && Array.isArray(parsed.configurations)
      ? parsed
      : null;
  } catch {
    return null;
  }
}

function writeCachedGame(slug: string, game: GameDetailDto): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${GAME_CONTENT_CACHE_PREFIX}${slug}`, JSON.stringify(game));
  } catch {
    // Abaikan jika localStorage penuh / dibatasi
  }
}

function isPositiveInt(val: unknown): val is number {
  return typeof val === 'number' && Number.isInteger(val) && val > 0;
}

function isNumberArray(val: unknown): val is number[] {
  return Array.isArray(val) && val.length > 0 && val.every((item) => typeof item === 'number' && Number.isFinite(item));
}

function isNumberMatrix(val: unknown): val is number[][] {
  return Array.isArray(val) && val.length > 0 && val.every((row) => isNumberArray(row));
}

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function formatLevelLabel(level: number, rawLabel?: unknown): string {
  if (typeof rawLabel === 'string' && rawLabel.trim().length > 0) {
    return rawLabel.trim();
  }
  return `LEVEL ${String(level).padStart(2, '0')}`;
}

/**
 * Mengambil detail & konfigurasi level game dinamis dari backend (`GET /api/v1/games/:slug`).
 * Memakai ulang `apiClient` yang sudah ada. Mengembalikan `null` jika offline / error / tidak ditemukan.
 */
export async function fetchGameBySlug(slug: string): Promise<GameDetailDto | null> {
  try {
    const game = (await apiClient.get(`/games/${encodeURIComponent(slug)}`)) as unknown as GameDetailDto;
    if (!game || typeof game !== 'object') return null;
    const normalized: GameDetailDto = {
      ...game,
      configurations: Array.isArray(game.configurations) ? game.configurations : [],
    };
    if (normalized.configurations.length > 0) {
      writeCachedGame(slug, normalized);
    } else {
      // Backend aktif tetapi konfigurasi kosong (mis. setelah reset) -> bersihkan cache usang
      clearCachedGame(slug);
    }
    return normalized;
  } catch {
    return null;
  }
}

/**
 * Helper generik untuk mengambil daftar `GameConfiguration` dari backend dengan fallback lokal.
 */
export async function fetchGameConfigurations<T>(
  slug: string,
  mapper: (configurations: GameConfigurationDto[], game: GameDetailDto) => T | null,
  fallback: T,
): Promise<{ data: T; source: 'backend' | 'cache' | 'fallback' }> {
  const remote = await fetchGameBySlug(slug);
  if (remote) {
    if (remote.configurations.length > 0) {
      const mapped = mapper(remote.configurations, remote);
      if (mapped !== null) {
        return { data: mapped, source: 'backend' };
      }
    }
    // Server merespons namun belum ada konfigurasi -> gunakan fallback bawaan
    return { data: fallback, source: 'fallback' };
  }

  const cached = readCachedGame(slug);
  if (cached && cached.configurations.length > 0) {
    const mapped = mapper(cached.configurations, cached);
    if (mapped !== null) {
      return { data: mapped, source: 'cache' };
    }
  }

  return { data: fallback, source: 'fallback' };
}

function parseSortConfig(
  cfg: GameConfigurationDto,
): NumberOrderingSortLevelConfig | null {
  const raw = isRecord(cfg.configData) ? cfg.configData : null;
  if (!raw) return null;

  const sortSource = isRecord(raw.sort) ? raw.sort : raw;
  const pools = sortSource.pools;
  if (!isNumberMatrix(pools)) return null;

  const firstPoolLength = pools[0].length;
  const slotCount = isPositiveInt(sortSource.slotCount)
    ? sortSource.slotCount
    : firstPoolLength;
  const validPools = pools.filter((p) => p.length === slotCount);
  if (validPools.length === 0) return null;

  const defaultOrder: 'asc' | 'desc' =
    sortSource.defaultOrder === 'desc' ? 'desc' : 'asc';

  return {
    level: cfg.level,
    label: formatLevelLabel(cfg.level, sortSource.label ?? raw.label),
    slotCount,
    defaultOrder,
    pools: validPools,
  };
}

function parseMissingConfig(
  cfg: GameConfigurationDto,
): NumberOrderingMissingLevelConfig | null {
  const raw = isRecord(cfg.configData) ? cfg.configData : null;
  if (!raw) return null;

  const missingSource = isRecord(raw.missing) ? raw.missing : raw;
  const sequences = missingSource.sequences;
  if (!isNumberMatrix(sequences)) return null;

  const firstSeqLength = sequences[0].length;
  const slotCount = isPositiveInt(missingSource.slotCount)
    ? missingSource.slotCount
    : firstSeqLength;
  const validSequences = sequences.filter((s) => s.length === slotCount);
  if (validSequences.length === 0) return null;

  const rawMissingCount = missingSource.missingCount;
  const missingCount =
    isPositiveInt(rawMissingCount) && rawMissingCount < slotCount
      ? rawMissingCount
      : Math.max(1, Math.min(slotCount - 1, 1));

  const distractors = isNumberArray(missingSource.distractors)
    ? missingSource.distractors
    : [];

  return {
    level: cfg.level,
    label: formatLevelLabel(cfg.level, missingSource.label ?? raw.label),
    slotCount,
    missingCount,
    sequences: validSequences,
    distractors,
  };
}

function mergeNumberOrderingConfigs(
  configurations: GameConfigurationDto[],
  fallbackSort: NumberOrderingSortLevelConfig[],
  fallbackMissing: NumberOrderingMissingLevelConfig[],
): {
  sortLevels: NumberOrderingSortLevelConfig[];
  missingLevels: NumberOrderingMissingLevelConfig[];
} | null {
  const activeConfigs = configurations
    .filter((c) => c.status === 'ACTIVE' && isPositiveInt(c.level))
    .sort((a, b) => a.level - b.level);

  if (activeConfigs.length === 0) return null;

  const sortFromRemote: NumberOrderingSortLevelConfig[] = [];
  const missingFromRemote: NumberOrderingMissingLevelConfig[] = [];

  for (const cfg of activeConfigs) {
    const parsedSort = parseSortConfig(cfg);
    if (parsedSort) {
      sortFromRemote.push(parsedSort);
    }

    const parsedMissing = parseMissingConfig(cfg);
    if (parsedMissing) {
      missingFromRemote.push(parsedMissing);
    }
  }

  if (sortFromRemote.length === 0 && missingFromRemote.length === 0) {
    return null;
  }

  return {
    sortLevels:
      sortFromRemote.length > 0
        ? sortFromRemote.sort((a, b) => a.level - b.level)
        : fallbackSort,
    missingLevels:
      missingFromRemote.length > 0
        ? missingFromRemote.sort((a, b) => a.level - b.level)
        : fallbackMissing,
  };
}

function resolveDifficultyForLevel(level: number): 'EASY' | 'MEDIUM' | 'HARD' {
  if (level <= 3) return 'EASY';
  if (level <= 6) return 'MEDIUM';
  return 'HARD';
}

/**
 * Menyusun payload `configurations` kanonis untuk `PUT /api/v1/games/number-ordering/configurations`
 * agar 100% sinkron dengan parser `fetchNumberOrderingContent` dan tabel `game_configurations`.
 */
export function buildNumberOrderingConfigurationPayload(
  sortLevels: NumberOrderingSortLevelConfig[],
  missingLevels: NumberOrderingMissingLevelConfig[],
): SaveGameConfigurationItem[] {
  const sortByLevel = new Map<number, NumberOrderingSortLevelConfig>();
  sortLevels.forEach((lvl) => sortByLevel.set(lvl.level, lvl));

  const missingByLevel = new Map<number, NumberOrderingMissingLevelConfig>();
  missingLevels.forEach((lvl) => missingByLevel.set(lvl.level, lvl));

  const allLevels = Array.from(
    new Set([...sortByLevel.keys(), ...missingByLevel.keys()]),
  ).sort((a, b) => a - b);

  return allLevels.map((level) => {
    const sortCfg = sortByLevel.get(level);
    const missingCfg = missingByLevel.get(level);
    const label = formatLevelLabel(level, sortCfg?.label ?? missingCfg?.label);
    const configData: Record<string, unknown> = { label };

    if (sortCfg) {
      configData.sort = {
        slotCount: sortCfg.slotCount,
        defaultOrder: sortCfg.defaultOrder,
        pools: sortCfg.pools,
      };
    }

    if (missingCfg) {
      configData.missing = {
        slotCount: missingCfg.slotCount,
        missingCount: missingCfg.missingCount,
        sequences: missingCfg.sequences,
        distractors: missingCfg.distractors,
      };
    }

    return {
      level,
      title: label,
      difficulty: resolveDifficultyForLevel(level),
      status: 'ACTIVE',
      configData,
    };
  });
}

/**
 * Menyimpan konfigurasi level game ke backend (`PUT /api/v1/games/:slug/configurations`).
 */
export async function saveGameConfigurations(
  slug: string,
  configurations: SaveGameConfigurationItem[],
  replaceAll = true,
): Promise<GameDetailDto> {
  const updated = (await apiClient.put(
    `/games/${encodeURIComponent(slug)}/configurations`,
    { configurations, replaceAll },
  )) as unknown as GameDetailDto;

  if (updated && typeof updated === 'object') {
    const normalized: GameDetailDto = {
      ...updated,
      configurations: Array.isArray(updated.configurations) ? updated.configurations : [],
    };
    if (normalized.configurations.length > 0) {
      writeCachedGame(slug, normalized);
    } else {
      clearCachedGame(slug);
    }
    return normalized;
  }

  return updated;
}

/**
 * Mereset seluruh konfigurasi kustom game di backend (`DELETE /api/v1/games/:slug/configurations`).
 */
export async function resetGameConfigurations(slug: string): Promise<void> {
  await apiClient.delete(`/games/${encodeURIComponent(slug)}/configurations`);
  clearCachedGame(slug);
}

export async function saveNumberOrderingConfigurations(
  sortLevels: NumberOrderingSortLevelConfig[],
  missingLevels: NumberOrderingMissingLevelConfig[],
  slug = 'number-ordering',
): Promise<NumberOrderingContentResult> {
  const payload = buildNumberOrderingConfigurationPayload(sortLevels, missingLevels);
  const updated = await saveGameConfigurations(slug, payload, true);
  const merged = mergeNumberOrderingConfigs(
    updated.configurations,
    DEFAULT_NUMBER_ORDERING_SORT_LEVELS,
    DEFAULT_NUMBER_ORDERING_MISSING_LEVELS,
  );

  return {
    sortLevels: merged?.sortLevels ?? sortLevels,
    missingLevels: merged?.missingLevels ?? missingLevels,
    source: 'backend',
    gameTitle: updated.title,
  };
}

export async function resetNumberOrderingConfigurations(
  slug = 'number-ordering',
): Promise<void> {
  await resetGameConfigurations(slug);
}

/**
 * Mengambil konfigurasi level untuk game `number-ordering` (mode Urutkan Angka & Angka Hilang)
 * dari `GET /api/v1/games/number-ordering`, dengan cache lokal & fallback ke level bawaan.
 */
export async function fetchNumberOrderingContent(
  fallback: {
    sortLevels: NumberOrderingSortLevelConfig[];
    missingLevels: NumberOrderingMissingLevelConfig[];
  },
  slug = 'number-ordering',
): Promise<NumberOrderingContentResult> {
  const result = await fetchGameConfigurations(
    slug,
    (configurations) =>
      mergeNumberOrderingConfigs(
        configurations,
        fallback.sortLevels,
        fallback.missingLevels,
      ),
    fallback,
  );

  return {
    sortLevels: result.data.sortLevels.length > 0 ? result.data.sortLevels : fallback.sortLevels,
    missingLevels:
      result.data.missingLevels.length > 0 ? result.data.missingLevels : fallback.missingLevels,
    source: result.source,
  };
}
