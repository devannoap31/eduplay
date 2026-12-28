import { describe, it, expect } from 'vitest';
import { hasAsset } from '@/utils/asset.util';
import {
  ANIMAL_CATEGORIES,
  ANIMALS_DATA,
  DECORATION_ASSETS,
  GAME_BACKGROUNDS,
  ICON_ASSETS,
  STUDENT_AVATAR_ASSETS,
  buildDynamicAnimalCategories,
  buildQuestionsForCategory,
  findAnimalByWord,
  getExpectedAnimalSoundFilename,
  mergeAnimalBankWithCustomQuestions,
  resolveAnimalSoundUrl,
  resolveStudentAvatarAssetKey,
} from './animals.data';

describe('Picture Word Match - Animals World Data & Assets', () => {
  it('contains 30 unique animals with 5 animals per specific category', () => {
    expect(ANIMALS_DATA).toHaveLength(30);

    const uniqueIds = new Set(ANIMALS_DATA.map((a) => a.id));
    const uniqueWords = new Set(ANIMALS_DATA.map((a) => a.word));
    expect(uniqueIds.size).toBe(30);
    expect(uniqueWords.size).toBe(30);

    const specificCategories = ANIMAL_CATEGORIES.filter((c) => c.id !== 'all');
    expect(specificCategories).toHaveLength(6);

    for (const category of specificCategories) {
      const items = ANIMALS_DATA.filter((a) => a.category === category.id);
      expect(items).toHaveLength(5);
      expect(category.questionCount).toBe(5);
      expect(category.maxScore).toBe(50);
    }

    const allCategory = ANIMAL_CATEGORIES.find((c) => c.id === 'all');
    expect(allCategory?.questionCount).toBe(30);
    expect(allCategory?.maxScore).toBe(300);
  });

  it('verifies every referenced animal, background, and icon asset exists in src/assets', () => {
    for (const animal of ANIMALS_DATA) {
      expect(hasAsset(animal.assetKey)).toBe(true);
    }

    for (const bg of GAME_BACKGROUNDS) {
      expect(hasAsset(`backgrounds/games/${bg.id}`)).toBe(true);
    }

    for (const iconPath of Object.values(ICON_ASSETS)) {
      expect(hasAsset(iconPath)).toBe(true);
    }

    for (const decoPath of Object.values(DECORATION_ASSETS)) {
      expect(hasAsset(decoPath)).toBe(true);
    }

    for (const avatarPath of Object.values(STUDENT_AVATAR_ASSETS)) {
      expect(hasAsset(avatarPath)).toBe(true);
    }

    expect(resolveStudentAvatarAssetKey('Aisyah Putri', 'stu-02')).toMatch(/characters\/people\/anak-/);
    expect(resolveStudentAvatarAssetKey('Aditya Pratama', 'stu-01')).toBe(
      STUDENT_AVATAR_ASSETS.boyShortHair,
    );
  });

  it('generates non-repeating randomized questions with 3 unique English options', () => {
    const allQuestions = buildQuestionsForCategory('all');
    expect(allQuestions).toHaveLength(30);

    const seenIds = new Set<string>();
    for (const q of allQuestions) {
      expect(seenIds.has(q.animal.id)).toBe(false);
      seenIds.add(q.animal.id);

      expect(q.options).toHaveLength(3);
      expect(new Set(q.options).size).toBe(3);
      expect(q.options).toContain(q.animal.word);
    }

    for (const cat of ANIMAL_CATEGORIES.filter((c) => c.id !== 'all')) {
      const catQuestions = buildQuestionsForCategory(cat.id);
      expect(catQuestions).toHaveLength(5);
      expect(new Set(catQuestions.map((q) => q.animal.id)).size).toBe(5);
      for (const q of catQuestions) {
        expect(q.animal.category).toBe(cat.id);
        expect(q.options).toHaveLength(3);
        expect(new Set(q.options).size).toBe(3);
        expect(q.options).toContain(q.animal.word);
        for (const optionWord of q.options) {
          expect(findAnimalByWord(optionWord)?.word).toBe(optionWord);
        }
      }
    }
  });

  it('resolves unique verified local animal audio assets for all 30 animals', () => {
    const resolvedUrls = new Set<string>();
    for (const animal of ANIMALS_DATA) {
      const matched = findAnimalByWord(animal.word.toLowerCase());
      expect(matched?.id).toBe(animal.id);
      expect(getExpectedAnimalSoundFilename(animal)).toMatch(/^\d{2}_[a-z]+\.wav$/);

      const audioUrl = resolveAnimalSoundUrl(animal);
      expect(audioUrl).toBeTruthy();
      resolvedUrls.add(audioUrl as string);
    }
    expect(resolvedUrls.size).toBe(30);
  });

  it('keeps all 30 built-in animals intact, prioritizes built-in over duplicate custom words, and merges unique custom words deterministically', () => {
    const merged = mergeAnimalBankWithCustomQuestions([
      {
        id: 'q-dup-builtin',
        category: 'pets',
        word: ' cat ',
        translation: 'Kucing Kustom',
        imageUrl: '/uploads/custom-cat.webp',
        sortOrder: 1,
      },
      {
        id: 'q-custom-b',
        category: 'wild',
        word: 'Panda',
        translation: 'Panda B',
        imageUrl: '/uploads/panda-b.webp',
        sortOrder: 20,
      },
      {
        id: 'q-custom-a',
        category: 'wild',
        word: ' panda ',
        translation: 'Panda A',
        imageUrl: '/uploads/panda-a.webp',
        sortOrder: 5,
      },
      {
        id: 'q-invalid-cat',
        category: 'unknown',
        word: 'Dragon',
        translation: 'Naga',
        imageUrl: '/uploads/dragon.webp',
        sortOrder: 1,
      },
    ]);

    expect(merged).toHaveLength(31);
    const builtInCat = merged.find((item) => item.word === 'Cat');
    expect(builtInCat?.id).toBe('01-cat');
    expect(builtInCat?.isCustom).toBeUndefined();
    expect(builtInCat?.assetKey).toBe('animals/01_cat.webp');

    const customPanda = merged.find((item) => item.word.toLowerCase() === 'panda');
    expect(customPanda?.id).toBe('custom-q-custom-a');
    expect(customPanda?.word).toBe('panda');
    expect(customPanda?.translation).toBe('Panda A');
    expect(customPanda?.isCustom).toBe(true);
    expect(customPanda?.imageUrl).toContain('/uploads/panda-a.webp');

    const categories = buildDynamicAnimalCategories(merged, 10);
    expect(categories.find((c) => c.id === 'all')?.questionCount).toBe(31);
    expect(categories.find((c) => c.id === 'all')?.maxScore).toBe(310);
    expect(categories.find((c) => c.id === 'wild')?.questionCount).toBe(6);
    expect(categories.find((c) => c.id === 'pets')?.questionCount).toBe(5);

    const wildQuestions = buildQuestionsForCategory('wild', merged);
    expect(wildQuestions).toHaveLength(6);
    expect(new Set(wildQuestions.map((q) => q.animal.word.toLowerCase())).size).toBe(6);
    for (const q of wildQuestions) {
      expect(q.options).toHaveLength(3);
      expect(new Set(q.options).size).toBe(3);
      expect(q.options).toContain(q.animal.word);
    }
  });
});
