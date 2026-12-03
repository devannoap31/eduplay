import {
  getAssetUrl,
  getBackgroundAssetUrl,
  getGameAssetUrl,
  getImageAssetUrl,
} from '@/utils/asset.util';
import { NumberAssetEntry, Student } from './types';

export const ARABIC_NUMBERS_META: Record<
  number,
  { fileName: string; arabName: string; arabLatin: string }
> = {
  1: { fileName: '1-waahidun.webp', arabName: 'واحد', arabLatin: 'wahid' },
  2: { fileName: '2-itsnaani.webp', arabName: 'اثنان', arabLatin: 'itsnan' },
  3: { fileName: '3-tsalaatsatun.webp', arabName: 'ثلاثة', arabLatin: 'tsalatsah' },
  4: { fileName: "4-arba'atun.webp", arabName: 'أربعة', arabLatin: "arba'ah" },
  5: { fileName: '5-khamsatun.webp', arabName: 'خمسة', arabLatin: 'khamsah' },
  6: { fileName: '6-sittatun.webp', arabName: 'ستة', arabLatin: 'sittah' },
  7: { fileName: "7-sab'atun.webp", arabName: 'سبعة', arabLatin: "sab'ah" },
  8: { fileName: '8-tsamaaniyatun.webp', arabName: 'ثمانية', arabLatin: 'tsamaniyah' },
  9: { fileName: "9-tis'atun.webp", arabName: 'تسعة', arabLatin: "tis'ah" },
  10: { fileName: "10-'asyratun.webp", arabName: 'عشرة', arabLatin: "'asyrah" },
};

export const NUMBER_ASSETS: Record<number, NumberAssetEntry> = Object.entries(
  ARABIC_NUMBERS_META,
).reduce<Record<number, NumberAssetEntry>>((acc, [key, meta]) => {
  const num = Number(key);
  acc[num] = {
    number: num,
    garis: getGameAssetUrl('kindergarten', 'guided-writing', `numbers/${num}-garis.webp`),
    jadi: getGameAssetUrl('kindergarten', 'guided-writing', `numbers/${meta.fileName}`),
    arabName: meta.arabName,
    arabLatin: meta.arabLatin,
  };
  return acc;
}, {});

export const GUIDED_WRITING_ASSETS = {
  background: getBackgroundAssetUrl('games', 'bg-1.webp'),
  titleFrame: getImageAssetUrl('decorations', 'frame-tittle.webp'),
  menuAngka: getGameAssetUrl(
    'kindergarten',
    'guided-writing',
    'properti/menu-guidedwriting-angka.webp',
  ),
  menuHijaiyah: getGameAssetUrl(
    'kindergarten',
    'guided-writing',
    'properti/menu-guidedwriting-huruf.webp',
  ),
  frameContoh: getGameAssetUrl('kindergarten', 'guided-writing', 'properti/frame-contoh.webp'),
  frameNama: getGameAssetUrl('kindergarten', 'guided-writing', 'properti/frame-nama.webp'),
  icons: {
    home: getAssetUrl('icons/btn-home.svg'),
    back: getAssetUrl('icons/btn-back.svg'),
    soundOn: getAssetUrl('icons/btn-sound-on.svg'),
    soundOff: getAssetUrl('icons/btn-sound-off.svg'),
    settings: getAssetUrl('icons/btn-settings.svg'),
    studentList: getAssetUrl('icons/daftar-murid.svg'),
    close: getAssetUrl('icons/btn-close.svg'),
    btnMusic: getAssetUrl('icons/btn-music.svg'),
    btnPlay: getAssetUrl('icons/btn-play.svg'),
    framePlay: getAssetUrl('icons/frame-play.svg'),
    play: getAssetUrl('icons/play.svg'),
    frameNext: getAssetUrl('icons/frame-next.svg'),
    star: getAssetUrl('icons/simbol-star.svg'),
  },
  avatars: {
    male: [getAssetUrl('characters/people/anak-rambut-pendek.svg')],
    female: [
      getAssetUrl('characters/people/anak-jilbab.svg'),
      getAssetUrl('characters/people/anak-rambut-panjang.svg'),
    ],
  },
} as const;

/**
 * Deterministic hash mapping student id + gender to an avatar asset URL.
 */
export function getStudentAvatarUrl(studentId: string, gender: Student['gender']): string {
  const pool: readonly string[] =
    gender === 'L' ? GUIDED_WRITING_ASSETS.avatars.male : GUIDED_WRITING_ASSETS.avatars.female;
  if (pool.length === 0) return '';
  let hash = 0;
  for (let i = 0; i < studentId.length; i += 1) {
    hash = (hash * 31 + studentId.charCodeAt(i)) >>> 0;
  }
  return pool[hash % pool.length];
}

const decodedUrlCache = new Map<string, Promise<HTMLImageElement | null>>();

/**
 * Preloads an image and waits for `img.decode()` so transitions never flicker.
 */
export function preloadImage(url: string): Promise<HTMLImageElement | null> {
  if (!url) return Promise.resolve(null);
  const existing = decodedUrlCache.get(url);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => resolve(img))
          .catch(() => resolve(img));
      } else {
        resolve(img);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });

  decodedUrlCache.set(url, promise);
  return promise;
}

export function preloadImages(urls: string[]): Promise<(HTMLImageElement | null)[]> {
  const unique = Array.from(new Set(urls.filter(Boolean)));
  return Promise.all(unique.map((u) => preloadImage(u)));
}

export function getAllInitialAssetUrls(): string[] {
  return [
    GUIDED_WRITING_ASSETS.background,
    GUIDED_WRITING_ASSETS.titleFrame,
    GUIDED_WRITING_ASSETS.menuAngka,
    GUIDED_WRITING_ASSETS.menuHijaiyah,
    GUIDED_WRITING_ASSETS.frameContoh,
    GUIDED_WRITING_ASSETS.frameNama,
    ...Object.values(GUIDED_WRITING_ASSETS.icons),
    ...GUIDED_WRITING_ASSETS.avatars.male,
    ...GUIDED_WRITING_ASSETS.avatars.female,
  ];
}

export function getNumberAssetUrls(num: number): string[] {
  const entry = NUMBER_ASSETS[num];
  if (!entry) return [];
  return [entry.garis, entry.jadi];
}
