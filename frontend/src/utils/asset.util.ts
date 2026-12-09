import { ENV } from '../config/env.config';

export type AssetStage = 'kindergarten' | 'elementary' | 'junior-high';
export type AssetAudioCategory = 'background-music' | 'sound-effects' | 'voice-instructions';
export type AssetBackgroundArea = 'landing' | 'dashboard' | 'games';
export type AssetImageCategory = 'illustrations' | 'decorations';

export interface GetAssetOptions {
  /** URL fallback when the requested asset key is not found. */
  fallback?: string;
}

/**
 * Vite eager asset registry for all local media stored in `src/assets`.
 * Vite automatically hashes & optimizes these files during production builds.
 */
const localAssetModules = import.meta.glob<string>(
  '../assets/**/*.{webp,png,jpg,jpeg,svg,gif,mp3,ogg,wav,mp4,webm}',
  {
    eager: true,
    import: 'default',
  },
);

const ASSETS_PREFIX = '../assets/';

/**
 * Normalized lookup map: relative path under `src/assets/` -> Vite resolved URL.
 */
const assetRegistry: Record<string, string> = Object.entries(localAssetModules).reduce<
  Record<string, string>
>((acc, [modulePath, resolvedUrl]) => {
  const normalizedKey = modulePath.startsWith(ASSETS_PREFIX)
    ? modulePath.slice(ASSETS_PREFIX.length)
    : modulePath;
  acc[normalizedKey] = resolvedUrl;
  return acc;
}, {});

/**
 * Normalizes a relative asset path by unifying slashes and stripping leading `./` or `/`.
 */
export function normalizeAssetPath(assetPath: string): string {
  return assetPath
    .trim()
    .replace(/\\/g, '/')
    .replace(/^(\.\/)+/, '')
    .replace(/^\/+/, '');
}

/**
 * Checks whether the input is already a valid external, data, or blob URL.
 */
export function isDirectAssetUrl(value: string): boolean {
  return (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('data:') ||
    value.startsWith('blob:')
  );
}

/**
 * Checks if a local asset exists in the Vite asset registry.
 */
export function hasAsset(assetPath: string): boolean {
  const cleanKey = normalizeAssetPath(assetPath);
  return Boolean(cleanKey && assetRegistry[cleanKey]);
}

/**
 * Returns all registered local asset paths relative to `src/assets/`.
 */
export function getRegisteredAssetKeys(): string[] {
  return Object.keys(assetRegistry).sort();
}

/**
 * Resolves a local asset URL from `src/assets/` by its relative path.
 * Components should always use this helper instead of direct imports or `/src/assets/...` strings
 * so future CDN migration only requires updating this single abstraction.
 *
 * @example
 * getAssetUrl("games/kindergarten/picture-word-match/animals/cat.svg")
 */
export function getAssetUrl(assetPath: string, options?: GetAssetOptions): string {
  const trimmed = assetPath.trim();
  if (!trimmed) {
    return options?.fallback ?? '';
  }

  if (isDirectAssetUrl(trimmed)) {
    return trimmed;
  }

  const normalizedKey = normalizeAssetPath(trimmed);
  const resolved = assetRegistry[normalizedKey];

  if (!resolved) {
    if (ENV.IS_DEV) {
      console.warn(`[TIRTANUSA Asset] Asset tidak ditemukan di src/assets/: "${normalizedKey}"`);
    }
    return options?.fallback ?? '';
  }

  return resolved;
}

/**
 * Helper for image assets under `src/assets/images/{category}/`.
 */
export function getImageAssetUrl(
  category: AssetImageCategory,
  fileName: string,
  options?: GetAssetOptions,
): string {
  return getAssetUrl(`images/${category}/${normalizeAssetPath(fileName)}`, options);
}

/**
 * Helper for background assets under `src/assets/backgrounds/{area}/`.
 */
export function getBackgroundAssetUrl(
  area: AssetBackgroundArea,
  fileName: string,
  options?: GetAssetOptions,
): string {
  return getAssetUrl(`backgrounds/${area}/${normalizeAssetPath(fileName)}`, options);
}

/**
 * Helper for audio assets under `src/assets/audio/{category}/`.
 */
export function getAudioAssetUrl(
  category: AssetAudioCategory,
  fileName: string,
  options?: GetAssetOptions,
): string {
  return getAssetUrl(`audio/${category}/${normalizeAssetPath(fileName)}`, options);
}

/**
 * Helper for video assets under `src/assets/video/`.
 */
export function getVideoAssetUrl(fileName: string, options?: GetAssetOptions): string {
  return getAssetUrl(`video/${normalizeAssetPath(fileName)}`, options);
}

/**
 * Helper for game-specific assets under `src/assets/games/{stage}/{gameSlug}/{subPath}`.
 */
export function getGameAssetUrl(
  stage: AssetStage,
  gameSlug: string,
  subPath: string,
  options?: GetAssetOptions,
): string {
  const cleanGame = normalizeAssetPath(gameSlug);
  const cleanSubPath = normalizeAssetPath(subPath);
  return getAssetUrl(`games/${stage}/${cleanGame}/${cleanSubPath}`, options);
}
