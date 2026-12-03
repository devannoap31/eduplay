import { describe, it, expect } from 'vitest';
import { hasAsset } from '@/utils/asset.util';
import {
  ANIMAL_CATEGORIES,
  ANIMALS_DATA,
  GAME_BACKGROUNDS,
  ICON_ASSETS,
  buildQuestionsForCategory,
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
      }
    }
  });
});
