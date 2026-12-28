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
  if (remote && remote.configurations.length > 0) {
    const mapped = mapper(remote.configurations, remote);
    if (mapped !== null) {
      return { data: mapped, source: 'backend' };
    }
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

  const sortMap = new Map<number, NumberOrderingSortLevelConfig>();
  fallbackSort.forEach((item) => sortMap.set(item.level, item));

  const missingMap = new Map<number, NumberOrderingMissingLevelConfig>();
  fallbackMissing.forEach((item) => missingMap.set(item.level, item));

  let hasCustomSort = false;
  let hasCustomMissing = false;

  for (const cfg of activeConfigs) {
    const parsedSort = parseSortConfig(cfg);
    if (parsedSort) {
      sortMap.set(parsedSort.level, parsedSort);
      hasCustomSort = true;
    }

    const parsedMissing = parseMissingConfig(cfg);
    if (parsedMissing) {
      missingMap.set(parsedMissing.level, parsedMissing);
      hasCustomMissing = true;
    }
  }

  if (!hasCustomSort && !hasCustomMissing) {
    return null;
  }

  return {
    sortLevels: Array.from(sortMap.values()).sort((a, b) => a.level - b.level),
    missingLevels: Array.from(missingMap.values()).sort((a, b) => a.level - b.level),
  };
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
