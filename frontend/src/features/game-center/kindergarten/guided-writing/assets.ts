import {
  getAssetUrl,
  getBackgroundAssetUrl,
  getGameAssetUrl,
  getImageAssetUrl,
} from '@/utils/asset.util';
import { GuidedWritingMode, NumberAssetEntry, Student } from './types';

export const ARABIC_NUMBERS_META: Record<
  number,
  {
    garisFileName: string;
    fileName: string;
    arabName: string;
    arabLatin: string;
    speechText: string;
  }
> = {
  1: {
    garisFileName: '12.webp',
    fileName: '1-waahidun.webp',
    arabName: 'واحد',
    arabLatin: 'Wahidun',
    speechText: 'Wahidun',
  },
  2: {
    garisFileName: '13.webp',
    fileName: '2-itsnaani.webp',
    arabName: 'اثنان',
    arabLatin: 'Itsnaani',
    speechText: 'Itsnani',
  },
  3: {
    garisFileName: '14.webp',
    fileName: '3-tsalaatsatun.webp',
    arabName: 'ثلاثة',
    arabLatin: 'Tsalaatsatun',
    speechText: 'Tsalatsatun',
  },
  4: {
    garisFileName: '15.webp',
    fileName: "4-arba'atun.webp",
    arabName: 'أربعة',
    arabLatin: "Arba'atun",
    speechText: 'Arbaatun',
  },
  5: {
    garisFileName: '16.webp',
    fileName: '5-khamsatun.webp',
    arabName: 'خمسة',
    arabLatin: 'Khamsatun',
    speechText: 'Khamsatun',
  },
  6: {
    garisFileName: '17.webp',
    fileName: '6-sittatun.webp',
    arabName: 'ستة',
    arabLatin: 'Sittatun',
    speechText: 'Sittatun',
  },
  7: {
    garisFileName: '18.webp',
    fileName: "7-sab'atun.webp",
    arabName: 'سبعة',
    arabLatin: "Sab'atun",
    speechText: 'Sabatun',
  },
  8: {
    garisFileName: '19.webp',
    fileName: '8-tsamaaniyatun.webp',
    arabName: 'ثمانية',
    arabLatin: 'Tsamaaniyatun',
    speechText: 'Tsamaniyatun',
  },
  9: {
    garisFileName: '20.webp',
    fileName: "9-tis'atun.webp",
    arabName: 'تسعة',
    arabLatin: "Tis'atun",
    speechText: 'Tisatun',
  },
  10: {
    garisFileName: '21.webp',
    fileName: "10-'asyratun.webp",
    arabName: 'عشرة',
    arabLatin: "'Asyaratun",
    speechText: 'Asyaratun',
  },
};

export const NUMBER_ASSETS: Record<number, NumberAssetEntry> = Object.entries(
  ARABIC_NUMBERS_META,
).reduce<Record<number, NumberAssetEntry>>((acc, [key, meta]) => {
  const num = Number(key);
  acc[num] = {
    number: num,
    garis: getGameAssetUrl('kindergarten', 'guided-writing', `numbers/${meta.garisFileName}`),
    jadi: getGameAssetUrl('kindergarten', 'guided-writing', `numbers/${meta.fileName}`),
    arabName: meta.arabName,
    arabLatin: meta.arabLatin,
    speechText: meta.speechText,
  };
  return acc;
}, {});

export const HIJAIYAH_LETTERS_META: Record<
  number,
  { arabChar: string; latinName: string; speechText: string }
> = {
  1: { arabChar: 'ا', latinName: 'Alif', speechText: 'Alif' },
  2: { arabChar: 'ب', latinName: 'Ba', speechText: 'Baa' },
  3: { arabChar: 'ت', latinName: 'Ta', speechText: 'Taa' },
  4: { arabChar: 'ث', latinName: 'Tsa', speechText: 'Tsaa' },
  5: { arabChar: 'ج', latinName: 'Jim', speechText: 'Jim' },
  6: { arabChar: 'ح', latinName: 'Ha', speechText: 'Haa' },
  7: { arabChar: 'خ', latinName: 'Kha', speechText: 'Kho' },
  8: { arabChar: 'د', latinName: 'Dal', speechText: 'Dal' },
  9: { arabChar: 'ذ', latinName: 'Dzal', speechText: 'Dzal' },
  10: { arabChar: 'ر', latinName: 'Ra', speechText: 'Ro' },
  11: { arabChar: 'ز', latinName: "Za'", speechText: 'Zai' },
  12: { arabChar: 'س', latinName: 'Sin', speechText: 'Sin' },
  13: { arabChar: 'ش', latinName: 'Syin', speechText: 'Syin' },
  14: { arabChar: 'ص', latinName: 'Shad', speechText: 'Shod' },
  15: { arabChar: 'ض', latinName: 'Dhad', speechText: 'Dhod' },
  16: { arabChar: 'ط', latinName: "Tha'", speechText: 'Tho' },
  17: { arabChar: 'ظ', latinName: "Dza'", speechText: 'Dzho' },
  18: { arabChar: 'ع', latinName: "'Ain", speechText: 'Ain' },
  19: { arabChar: 'غ', latinName: 'Ghain', speechText: 'Ghain' },
  20: { arabChar: 'ف', latinName: "Fa'", speechText: 'Fa' },
  21: { arabChar: 'ق', latinName: 'Qaf', speechText: 'Qof' },
  22: { arabChar: 'ك', latinName: 'Kaf', speechText: 'Kaf' },
  23: { arabChar: 'ل', latinName: 'Lam', speechText: 'Lam' },
  24: { arabChar: 'م', latinName: 'Mim', speechText: 'Mim' },
  25: { arabChar: 'ن', latinName: 'Nun', speechText: 'Nun' },
  26: { arabChar: 'و', latinName: 'Wau', speechText: 'Wau' },
  27: { arabChar: 'ه', latinName: "Ha'", speechText: 'Ha' },
  28: { arabChar: 'ء', latinName: 'Hamzah', speechText: 'Hamzah' },
  29: { arabChar: 'ي', latinName: "Ya'", speechText: 'Ya' },
  30: { arabChar: 'لا', latinName: 'Lam Alif', speechText: 'Lam Alif' },
};

export const HIJAIYAH_ASSETS: Record<number, NumberAssetEntry> = Object.entries(
  HIJAIYAH_LETTERS_META,
).reduce<Record<number, NumberAssetEntry>>((acc, [key, meta]) => {
  const idx = Number(key);
  acc[idx] = {
    number: idx,
    garis: getGameAssetUrl('kindergarten', 'guided-writing', `arabic-letters/kerang/${idx}.webp`),
    jadi: getGameAssetUrl('kindergarten', 'guided-writing', `arabic-letters/letters/${idx}.webp`),
    arabName: meta.arabChar,
    arabLatin: meta.latinName,
    speechText: meta.speechText,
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
    textboxBlue: getAssetUrl('icons/textbox-blue.svg'),
    textboxRed: getAssetUrl('icons/textbox-red.svg'),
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

export function getTracingAssetEntry(
  mode: GuidedWritingMode,
  itemId: number,
): NumberAssetEntry | undefined {
  return mode === 'hijaiyah' ? HIJAIYAH_ASSETS[itemId] : NUMBER_ASSETS[itemId];
}

export function getNumberAssetUrls(num: number): string[] {
  const entry = NUMBER_ASSETS[num];
  if (!entry) return [];
  return [entry.garis, entry.jadi];
}

export function getTracingAssetUrls(mode: GuidedWritingMode, itemId: number): string[] {
  const entry = getTracingAssetEntry(mode, itemId);
  if (!entry) return [];
  return [entry.garis, entry.jadi];
}
