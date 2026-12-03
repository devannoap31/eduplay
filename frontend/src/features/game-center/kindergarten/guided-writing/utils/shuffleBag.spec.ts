import { describe, it, expect } from 'vitest';
import { createNumberBag, drawNextNumber, pickRandomRemainingStudent } from './shuffleBag';
import { NUMBER_ASSETS } from '../assets';
import { NUMBER_LAYOUT } from '../constants';
import { Student } from '../types';

describe('GuidedWriting shuffleBag & assets', () => {
  it('creates a complete bag of numbers 1..10 without duplicates', () => {
    const bag = createNumberBag(1, 10);
    expect(bag).toHaveLength(10);
    expect([...bag].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('draws 1..10 without repetition per cycle and never repeats consecutively across cycles', () => {
    let bag: number[] = [];
    let last: number | null = null;
    const seenInCycle = new Set<number>();

    for (let i = 0; i < 200; i += 1) {
      const { nextNumber, remainingBag } = drawNextNumber(bag, last);
      expect(nextNumber).toBeGreaterThanOrEqual(1);
      expect(nextNumber).toBeLessThanOrEqual(10);
      expect(nextNumber).not.toBe(last);

      seenInCycle.add(nextNumber);
      if (remainingBag.length === 0) {
        expect(seenInCycle.size).toBe(10);
        seenInCycle.clear();
      }

      bag = remainingBag;
      last = nextNumber;
    }
  });

  it('picks random remaining student and returns null when all are done', () => {
    const students: Student[] = [
      { id: '1', name: 'Aisyah', gender: 'P' },
      { id: '2', name: 'Faiz', gender: 'L' },
      { id: '3', name: 'Zahra', gender: 'P' },
    ];

    const picked = pickRandomRemainingStudent(students, ['1', '3']);
    expect(picked?.id).toBe('2');

    const noneLeft = pickRandomRemainingStudent(students, ['1', '2', '3']);
    expect(noneLeft).toBeNull();
  });

  it('maps all 10 Arabic numbers with garis, jadi, arabName, arabLatin, and NUMBER_LAYOUT', () => {
    for (let n = 1; n <= 10; n += 1) {
      const asset = NUMBER_ASSETS[n];
      expect(asset).toBeDefined();
      expect(asset.garis).toBeTruthy();
      expect(asset.jadi).toBeTruthy();
      expect(asset.arabName).toBeTruthy();
      expect(asset.arabLatin).toBeTruthy();
      expect(NUMBER_LAYOUT[n]).toBeDefined();
    }
  });
});
