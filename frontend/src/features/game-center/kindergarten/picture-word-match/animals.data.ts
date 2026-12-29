import { hasAsset, getAssetUrl } from '@/utils/asset.util';
import { ENV } from '@/config/env.config';
import type { KioskPictureWordMatchQuestionDto } from '../../../../services/kiosk.service';
import {
  AnimalCategory,
  BackgroundId,
  QuizQuestion,
  SpecificAnimalCategoryId,
  WordMatchItem,
} from './types';

/**
 * 30 verified animal assets in `frontend/src/assets/animals/`.
 * Each source file is a 1280x720 composited slide; `crop` extracts the animal portrait cleanly
 * without modifying or replacing any original asset files.
 */
export const ANIMALS_DATA: WordMatchItem[] = [
  // 1. Pets (5)
  {
    id: '01-cat',
    word: 'Cat',
    translation: 'Kucing',
    assetKey: 'animals/01_cat.webp',
    category: 'pets',
    crop: { cx: 0.5, cy: 0.375, widthFrac: 0.24 },
  },
  {
    id: '02-dog',
    word: 'Dog',
    translation: 'Anjing',
    assetKey: 'animals/02_dog.webp',
    category: 'pets',
    crop: { cx: 0.535, cy: 0.38, widthFrac: 0.22 },
  },
  {
    id: '03-rabbit',
    word: 'Rabbit',
    translation: 'Kelinci',
    assetKey: 'animals/03_rabbit.webp',
    category: 'pets',
    crop: { cx: 0.505, cy: 0.375, widthFrac: 0.24 },
  },
  {
    id: '04-hamster',
    word: 'Hamster',
    translation: 'Hamster',
    assetKey: 'animals/04_hamster.webp',
    category: 'pets',
    crop: { cx: 0.48, cy: 0.38, widthFrac: 0.21 },
  },
  {
    id: '05-parrot',
    word: 'Parrot',
    translation: 'Burung Beo',
    assetKey: 'animals/05_parrot.webp',
    category: 'pets',
    crop: { cx: 0.445, cy: 0.365, widthFrac: 0.21, clipInset: '20% 0% 47.5% 0%' },
  },

  // 2. Farm Animals (5)
  {
    id: '06-cow',
    word: 'Cow',
    translation: 'Sapi',
    assetKey: 'animals/06_cow.webp',
    category: 'farm',
    crop: { cx: 0.502, cy: 0.382, widthFrac: 0.2, clipInset: '22% 0% 47.5% 0%' },
  },
  {
    id: '07-goat',
    word: 'Goat',
    translation: 'Kambing',
    assetKey: 'animals/07_goat.webp',
    category: 'farm',
    crop: { cx: 0.555, cy: 0.385, widthFrac: 0.165, clipInset: '22% 0% 46% 47%' },
  },
  {
    id: '08-sheep',
    word: 'Sheep',
    translation: 'Domba',
    assetKey: 'animals/08_sheep.webp',
    category: 'farm',
    crop: { cx: 0.515, cy: 0.395, widthFrac: 0.19, clipInset: '26% 0% 46.5% 42%' },
  },
  {
    id: '09-horse',
    word: 'Horse',
    translation: 'Kuda',
    assetKey: 'animals/09_horse.webp',
    category: 'farm',
    crop: { cx: 0.495, cy: 0.385, widthFrac: 0.215, clipInset: '22.5% 0% 46% 0%' },
  },
  {
    id: '10-chicken',
    word: 'Chicken',
    translation: 'Ayam',
    assetKey: 'animals/10_chicken.webp',
    category: 'farm',
    crop: { cx: 0.485, cy: 0.398, widthFrac: 0.185, clipInset: '25.5% 0% 46% 0%' },
  },

  // 3. Wild Animals (5)
  {
    id: '11-lion',
    word: 'Lion',
    translation: 'Singa',
    assetKey: 'animals/11_lion.webp',
    category: 'wild',
    crop: { cx: 0.5, cy: 0.388, widthFrac: 0.215, clipInset: '22.5% 0% 45.5% 0%' },
  },
  {
    id: '12-elephant',
    word: 'Elephant',
    translation: 'Gajah',
    assetKey: 'animals/12_elephant.webp',
    category: 'wild',
    crop: { cx: 0.498, cy: 0.385, widthFrac: 0.215, clipInset: '23% 0% 46.5% 0%' },
  },
  {
    id: '13-giraffe',
    word: 'Giraffe',
    translation: 'Jerapah',
    assetKey: 'animals/13_giraffe.webp',
    category: 'wild',
    crop: { cx: 0.515, cy: 0.385, widthFrac: 0.195, clipInset: '23% 0% 46% 0%' },
  },
  {
    id: '14-monkey',
    word: 'Monkey',
    translation: 'Monyet',
    assetKey: 'animals/14_monkey.webp',
    category: 'wild',
    crop: { cx: 0.498, cy: 0.388, widthFrac: 0.215, clipInset: '23% 0% 45.5% 0%' },
  },
  {
    id: '15-tiger',
    word: 'Tiger',
    translation: 'Harimau',
    assetKey: 'animals/15_tiger.webp',
    category: 'wild',
    crop: { cx: 0.472, cy: 0.395, widthFrac: 0.2, clipInset: '24.5% 0% 45.5% 0%' },
  },

  // 4. Sea Animals (5)
  {
    id: '16-fish',
    word: 'Fish',
    translation: 'Ikan',
    assetKey: 'animals/16_fish.webp',
    category: 'sea',
    crop: { cx: 0.502, cy: 0.37, widthFrac: 0.215, clipInset: '24.5% 0% 50.2% 0%' },
  },
  {
    id: '17-dolphin',
    word: 'Dolphin',
    translation: 'Lumba-lumba',
    assetKey: 'animals/17_dolphin.webp',
    category: 'sea',
    crop: { cx: 0.5, cy: 0.36, widthFrac: 0.225, clipInset: '23% 0% 51.5% 0%' },
  },
  {
    id: '18-octopus',
    word: 'Octopus',
    translation: 'Gurita',
    assetKey: 'animals/18_octopus.webp',
    category: 'sea',
    crop: { cx: 0.5, cy: 0.38, widthFrac: 0.205, clipInset: '24.5% 0% 49.2% 0%' },
  },
  {
    id: '19-whale',
    word: 'Whale',
    translation: 'Paus',
    assetKey: 'animals/19_whale.webp',
    category: 'sea',
    crop: { cx: 0.502, cy: 0.372, widthFrac: 0.22, clipInset: '25% 0% 50.5% 0%' },
  },
  {
    id: '20-shark',
    word: 'Shark',
    translation: 'Hiu',
    assetKey: 'animals/20_shark.webp',
    category: 'sea',
    crop: { cx: 0.5, cy: 0.368, widthFrac: 0.225, clipInset: '25.5% 0% 52% 0%' },
  },

  // 5. Birds (5)
  {
    id: '21-eagle',
    word: 'Eagle',
    translation: 'Elang',
    assetKey: 'animals/21_eagle.webp',
    category: 'birds',
    crop: { cx: 0.515, cy: 0.39, widthFrac: 0.2, clipInset: '24% 0% 46% 0%' },
  },
  {
    id: '22-owl',
    word: 'Owl',
    translation: 'Burung Hantu',
    assetKey: 'animals/22_owl.webp',
    category: 'birds',
    crop: { cx: 0.495, cy: 0.378, widthFrac: 0.185, clipInset: '24% 0% 48.5% 0%' },
  },
  {
    id: '23-duck',
    word: 'Duck',
    translation: 'Bebek',
    assetKey: 'animals/23_duck.webp',
    category: 'birds',
    crop: { cx: 0.515, cy: 0.385, widthFrac: 0.195, clipInset: '23.5% 0% 46% 0%' },
  },
  {
    id: '24-penguin',
    word: 'Penguin',
    translation: 'Penguin',
    assetKey: 'animals/24_penguin.webp',
    category: 'birds',
    crop: { cx: 0.505, cy: 0.388, widthFrac: 0.195, clipInset: '24% 0% 46% 0%' },
  },
  {
    id: '25-flamingo',
    word: 'Flamingo',
    translation: 'Flamingo',
    assetKey: 'animals/25_flamingo.webp',
    category: 'birds',
    crop: { cx: 0.49, cy: 0.385, widthFrac: 0.195, clipInset: '23% 0% 46% 0%' },
  },

  // 6. Insects (5)
  {
    id: '26-butterfly',
    word: 'Butterfly',
    translation: 'Kupu-kupu',
    assetKey: 'animals/26_butterfly.webp',
    category: 'insects',
    crop: { cx: 0.492, cy: 0.405, widthFrac: 0.21, clipInset: '27.4% 0% 46% 0%' },
  },
  {
    id: '27-bee',
    word: 'Bee',
    translation: 'Lebah',
    assetKey: 'animals/27_bee.webp',
    category: 'insects',
    crop: { cx: 0.485, cy: 0.398, widthFrac: 0.195, clipInset: '26% 0% 46% 0%' },
  },
  {
    id: '28-ladybug',
    word: 'Ladybug',
    translation: 'Kepik',
    assetKey: 'animals/28_ladybug.webp',
    category: 'insects',
    crop: { cx: 0.495, cy: 0.41, widthFrac: 0.2, clipInset: '26.5% 0% 44.5% 0%' },
  },
  {
    id: '29-ant',
    word: 'Ant',
    translation: 'Semut',
    assetKey: 'animals/29_ant.webp',
    category: 'insects',
    crop: { cx: 0.5, cy: 0.41, widthFrac: 0.215, clipInset: '26.5% 0% 44% 0%' },
  },
  {
    id: '30-grasshopper',
    word: 'Grasshopper',
    translation: 'Belalang',
    assetKey: 'animals/30_grasshopper.webp',
    category: 'insects',
    crop: { cx: 0.5, cy: 0.41, widthFrac: 0.215, clipInset: '26.5% 0% 45% 0%' },
  },
];

export const ANIMAL_CATEGORIES: AnimalCategory[] = [
  {
    id: 'all',
    name: 'Semua Hewan',
    indonesianLabel: 'Gabungan 6 Kategori',
    description: 'Tebak semua 30 hewan dari seluruh kategori!',
    questionCount: 30,
    maxScore: 300,
    previewAssetKey: 'animals/17_dolphin.webp',
    previewCrop: { cx: 0.5, cy: 0.36, widthFrac: 0.225, clipInset: '23% 0% 51.5% 0%' },
    badgeColor: 'from-cyan-500 to-blue-600',
  },
  {
    id: 'pets',
    name: 'Pets',
    indonesianLabel: 'Hewan Peliharaan',
    description: 'Cat, Dog, Rabbit, Hamster, Parrot',
    questionCount: 5,
    maxScore: 50,
    previewAssetKey: 'animals/01_cat.webp',
    previewCrop: { cx: 0.5, cy: 0.375, widthFrac: 0.24 },
    badgeColor: 'from-sky-400 to-cyan-500',
  },
  {
    id: 'farm',
    name: 'Farm Animals',
    indonesianLabel: 'Hewan Ternak',
    description: 'Cow, Goat, Sheep, Horse, Chicken',
    questionCount: 5,
    maxScore: 50,
    previewAssetKey: 'animals/06_cow.webp',
    previewCrop: { cx: 0.502, cy: 0.382, widthFrac: 0.2, clipInset: '22% 0% 47.5% 0%' },
    badgeColor: 'from-teal-400 to-emerald-500',
  },
  {
    id: 'wild',
    name: 'Wild Animals',
    indonesianLabel: 'Hewan Liar',
    description: 'Lion, Elephant, Giraffe, Monkey, Tiger',
    questionCount: 5,
    maxScore: 50,
    previewAssetKey: 'animals/11_lion.webp',
    previewCrop: { cx: 0.5, cy: 0.388, widthFrac: 0.215, clipInset: '22.5% 0% 45.5% 0%' },
    badgeColor: 'from-amber-400 to-orange-500',
  },
  {
    id: 'sea',
    name: 'Sea Animals',
    indonesianLabel: 'Hewan Laut',
    description: 'Fish, Dolphin, Octopus, Whale, Shark',
    questionCount: 5,
    maxScore: 50,
    previewAssetKey: 'animals/16_fish.webp',
    previewCrop: { cx: 0.502, cy: 0.37, widthFrac: 0.215, clipInset: '24.5% 0% 50.2% 0%' },
    badgeColor: 'from-blue-400 to-indigo-500',
  },
  {
    id: 'birds',
    name: 'Birds',
    indonesianLabel: 'Burung',
    description: 'Eagle, Owl, Duck, Penguin, Flamingo',
    questionCount: 5,
    maxScore: 50,
    previewAssetKey: 'animals/22_owl.webp',
    previewCrop: { cx: 0.495, cy: 0.378, widthFrac: 0.185, clipInset: '24% 0% 48.5% 0%' },
    badgeColor: 'from-violet-400 to-purple-500',
  },
  {
    id: 'insects',
    name: 'Insects',
    indonesianLabel: 'Serangga',
    description: 'Butterfly, Bee, Ladybug, Ant, Grasshopper',
    questionCount: 5,
    maxScore: 50,
    previewAssetKey: 'animals/26_butterfly.webp',
    previewCrop: { cx: 0.492, cy: 0.405, widthFrac: 0.21, clipInset: '27.4% 0% 46% 0%' },
    badgeColor: 'from-pink-400 to-rose-500',
  },
];

export const GAME_BACKGROUNDS: { id: BackgroundId; label: string }[] = [
  { id: 'bg-1.webp', label: 'Laut Cerah' },
  { id: 'bg-2.webp', label: 'Taman Karang' },
  { id: 'bg-3.webp', label: 'Anemon Biru' },
  { id: 'bg-4.webp', label: 'Samudra Luas' },
  { id: 'bg-5.webp', label: 'Pasir Kerang' },
];

export const ICON_ASSETS = {
  play: 'icons/btn-play.svg',
  home: 'icons/btn-home.svg',
  back: 'icons/btn-back.svg',
  previous: 'icons/btn-previous.svg',
  soundOn: 'icons/btn-sound-on.svg',
  soundOff: 'icons/btn-sound-off.svg',
  music: 'icons/btn-music.svg',
  settings: 'icons/btn-settings.svg',
  close: 'icons/btn-close.svg',
  studentList: 'icons/daftar-murid.svg',
  star: 'icons/simbol-star.svg',
  textboxBlue: 'icons/textbox-blue.svg',
  textboxRed: 'icons/textbox-red.svg',
  frameNext: 'icons/frame-next.svg',
  framePlay: 'icons/frame-play.svg',
  playGlyph: 'icons/play.svg',
} as const;

export const DECORATION_ASSETS = {
  titleFrame: 'images/decorations/frame-tittle.webp',
  bgmTheme: 'audio/background-music/theme-song.mp3',
} as const;

export const STUDENT_AVATAR_ASSETS = {
  boyShortHair: 'characters/people/anak-rambut-pendek.svg',
  girlHijab: 'characters/people/anak-jilbab.svg',
  girlLongHair: 'characters/people/anak-rambut-panjang.svg',
} as const;

const FEMALE_FIRST_NAMES = new Set([
  'aisyah',
  'alya',
  'cahya',
  'dina',
  'farah',
  'hana',
  'intan',
  'nabila',
  'rania',
  'syifa',
]);

export function resolveStudentAvatarAssetKey(studentName: string, studentId: string): string {
  const firstName = studentName.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
  if (!FEMALE_FIRST_NAMES.has(firstName)) {
    return STUDENT_AVATAR_ASSETS.boyShortHair;
  }
  let hash = 0;
  for (let i = 0; i < studentId.length; i += 1) {
    hash = (hash * 31 + studentId.charCodeAt(i)) >>> 0;
  }
  return hash % 2 === 0 ? STUDENT_AVATAR_ASSETS.girlHijab : STUDENT_AVATAR_ASSETS.girlLongHair;
}

export function findAnimalByWord(
  word: string,
  pool: readonly WordMatchItem[] = ANIMALS_DATA,
): WordMatchItem | undefined {
  const normalized = word.trim().toLowerCase();
  return pool.find((animal) => animal.word.trim().toLowerCase() === normalized);
}

const VALID_SPECIFIC_CATEGORIES = new Set<SpecificAnimalCategoryId>([
  'pets',
  'farm',
  'wild',
  'sea',
  'birds',
  'insects',
]);

function isSpecificCategory(category: string): category is SpecificAnimalCategoryId {
  return VALID_SPECIFIC_CATEGORIES.has(category as SpecificAnimalCategoryId);
}

export function resolveBackendQuestionImageUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/uploads/')) {
    const apiOrigin = ENV.API_BASE_URL.replace(/\/api\/v1\/?$/, '');
    return `${apiOrigin}${trimmed}`;
  }
  return trimmed;
}

/**
 * Merges built-in ANIMALS_DATA with custom questions from backend deterministically:
 * 1. Built-in ANIMALS_DATA (30 items) are always kept intact.
 * 2. Custom questions whose normalized word matches any built-in item are ignored.
 * 3. Duplicate custom questions with the same normalized word keep only the first
 *    deterministic entry (ordered by sortOrder ASC, then id ASC).
 */
export function mergeAnimalBankWithCustomQuestions(
  customQuestions: readonly KioskPictureWordMatchQuestionDto[],
  builtInItems: readonly WordMatchItem[] = ANIMALS_DATA,
): WordMatchItem[] {
  const seenWords = new Set<string>(
    builtInItems.map((item) => item.word.trim().toLowerCase()),
  );

  const orderedCustom = [...customQuestions].sort((a, b) => {
    const orderDiff = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return a.id.localeCompare(b.id);
  });

  const mergedCustom: WordMatchItem[] = [];

  for (const q of orderedCustom) {
    const word = (q.word ?? '').trim();
    const translation = (q.translation ?? '').trim();
    const imageUrl = resolveBackendQuestionImageUrl(q.imageUrl ?? '');
    if (!word || !translation || !imageUrl || !isSpecificCategory(q.category)) {
      continue;
    }
    const normalizedWord = word.toLowerCase();
    if (seenWords.has(normalizedWord)) {
      continue;
    }
    seenWords.add(normalizedWord);
    mergedCustom.push({
      id: `custom-${q.id}`,
      word,
      translation,
      assetKey: '',
      imageUrl,
      isCustom: true,
      category: q.category,
    });
  }

  return [...builtInItems, ...mergedCustom];
}

export function buildDynamicAnimalCategories(
  pool: readonly WordMatchItem[],
  pointsPerCorrect = 10,
): AnimalCategory[] {
  return ANIMAL_CATEGORIES.map((category) => {
    const count =
      category.id === 'all'
        ? pool.length
        : pool.filter((item) => item.category === category.id).length;
    return {
      ...category,
      questionCount: count,
      maxScore: count * pointsPerCorrect,
    };
  });
}

const AUDIO_EXTENSIONS = ['wav', 'mp3', 'ogg', 'webm', 'm4a'] as const;

/**
 * Eagerly bundles local animal audio clips stored inside
 * `picture-word-match/assets/audio/` without modifying global files.
 */
const localAudioModules = import.meta.glob<string>(
  './assets/audio/*.{wav,mp3,ogg,webm,m4a}',
  {
    eager: true,
    import: 'default',
  },
);

const localAudioByFilename: Record<string, string> = Object.entries(localAudioModules).reduce<
  Record<string, string>
>((acc, [modulePath, resolvedUrl]) => {
  const filename = modulePath.split('/').pop();
  if (filename) {
    acc[filename.toLowerCase()] = resolvedUrl;
  }
  return acc;
}, {});

export function getExpectedAnimalSoundFilename(animal: WordMatchItem): string {
  return `${animal.id.replace('-', '_')}.wav`;
}

export function resolveAnimalSoundUrl(animal: WordMatchItem): string | null {
  const snakeKey = animal.id.replace('-', '_').toLowerCase();
  const wordKey = animal.word.toLowerCase().replace(/\s+/g, '_');

  for (const key of [snakeKey, wordKey]) {
    for (const ext of AUDIO_EXTENSIONS) {
      const localUrl = localAudioByFilename[`${key}.${ext}`];
      if (localUrl) {
        return localUrl;
      }
    }
  }

  const baseCandidates = [
    `audio/sound-effects/animals/${snakeKey}`,
    `audio/sound-effects/animals/${wordKey}`,
    `audio/sound-effects/${snakeKey}`,
    `audio/sound-effects/${wordKey}`,
  ];

  for (const base of baseCandidates) {
    for (const ext of AUDIO_EXTENSIONS) {
      const candidate = `${base}.${ext}`;
      if (hasAsset(candidate)) {
        return getAssetUrl(candidate);
      }
    }
  }
  return null;
}

export function resolveAnimalVoiceUrl(word: string): string | null {
  const matched = findAnimalByWord(word);
  const wordKey = word.trim().toLowerCase().replace(/\s+/g, '_');
  const snakeKey = matched ? matched.id.replace('-', '_') : wordKey;
  const baseCandidates = [
    `audio/voice-instructions/animals/${wordKey}`,
    `audio/voice-instructions/animals/${snakeKey}`,
    `audio/voice-instructions/${wordKey}`,
  ];

  for (const base of baseCandidates) {
    for (const ext of AUDIO_EXTENSIONS) {
      const candidate = `${base}.${ext}`;
      if (hasAsset(candidate)) {
        return getAssetUrl(candidate);
      }
    }
  }
  return null;
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Builds randomized, non-repeating questions for the selected category.
 * Each question has 3 unique English options in randomized order.
 */
export function buildQuestionsForCategory(
  categoryId: AnimalCategory['id'],
  animalPool: readonly WordMatchItem[] = ANIMALS_DATA,
): QuizQuestion[] {
  const pool =
    categoryId === 'all'
      ? [...animalPool]
      : animalPool.filter((animal) => animal.category === categoryId);

  const orderedAnimals = shuffleArray(pool);

  return orderedAnimals.map((animal) => {
    const sameCategoryDistractors = animalPool.filter(
      (candidate) => candidate.category === animal.category && candidate.id !== animal.id,
    );
    const fallbackDistractors = animalPool.filter((candidate) => candidate.id !== animal.id);
    const distractorSource =
      sameCategoryDistractors.length >= 2 ? sameCategoryDistractors : fallbackDistractors;

    const pickedDistractors = shuffleArray(distractorSource)
      .slice(0, 2)
      .map((item) => item.word);

    return {
      animal,
      options: shuffleArray([animal.word, ...pickedDistractors]),
    };
  });
}
