import { describe, expect, it } from 'vitest';
import {
  calculateAccuracy,
  findTargetBubble,
  generateMathQuestion,
  pickSpawnBubbleValue,
} from './math.generator';
import { MOCK_STUDENTS } from './students.mock';
import type { BubbleEntity } from './types';
import { WAVE_CONFIGS } from './wave.config';

describe('Number Rush logic', () => {
  it('contains exact 20 mock students', () => {
    expect(MOCK_STUDENTS).toHaveLength(20);
    expect(MOCK_STUDENTS[0].name).toBe('Aditya Pratama');
    expect(MOCK_STUDENTS[19].name).toBe('Zidan Prakoso');
  });

  it('configures progressive speeds across 3 waves with 10 targets each', () => {
    expect(WAVE_CONFIGS[1].targetPops).toBe(10);
    expect(WAVE_CONFIGS[2].targetPops).toBe(10);
    expect(WAVE_CONFIGS[3].targetPops).toBe(10);
    expect(WAVE_CONFIGS[1].riseSpeedPctPerSec).toBeLessThan(
      WAVE_CONFIGS[2].riseSpeedPctPerSec,
    );
    expect(WAVE_CONFIGS[2].riseSpeedPctPerSec).toBeLessThan(
      WAVE_CONFIGS[3].riseSpeedPctPerSec,
    );
  });

  it('generates answers strictly within 1..10 across all math modes with no negative subtraction', () => {
    for (const mode of ['number-shooting', 'addition', 'subtraction', 'mixed'] as const) {
      for (let i = 0; i < 60; i += 1) {
        const q = generateMathQuestion(mode);
        expect(q.answer).toBeGreaterThanOrEqual(1);
        expect(q.answer).toBeLessThanOrEqual(10);
        expect(Number.isInteger(q.answer)).toBe(true);
        if (q.kind === 'subtraction') {
          const match = q.prompt.match(/^(\d+)\s-\s(\d+)/);
          expect(match).not.toBeNull();
          if (match) {
            const left = Number(match[1]);
            const right = Number(match[2]);
            expect(left - right).toBe(q.answer);
            expect(left - right).toBeGreaterThanOrEqual(1);
          }
        }
      }
    }
  });

  it('targets only one active bubble matching the answer (closest to ocean surface)', () => {
    const bubbles: BubbleEntity[] = [
      {
        id: 'b-lower',
        value: 5,
        color: 'blue',
        xPct: 30,
        yPct: 75,
        sizeScale: 1,
        speedMultiplier: 1,
        swayDurationMs: 1800,
        status: 'active',
      },
      {
        id: 'b-higher',
        value: 5,
        color: 'green',
        xPct: 60,
        yPct: 40,
        sizeScale: 1,
        speedMultiplier: 1,
        swayDurationMs: 1800,
        status: 'active',
      },
      {
        id: 'b-targeted',
        value: 5,
        color: 'pink',
        xPct: 45,
        yPct: 25,
        sizeScale: 1,
        speedMultiplier: 1,
        swayDurationMs: 1800,
        status: 'targeted',
      },
    ];

    const selected = findTargetBubble(bubbles, 5);
    expect(selected?.id).toBe('b-higher');
  });

  it('guarantees spawning the target answer when no active bubble holds it', () => {
    const bubbles: BubbleEntity[] = [
      {
        id: 'b-1',
        value: 2,
        color: 'blue',
        xPct: 40,
        yPct: 60,
        sizeScale: 1,
        speedMultiplier: 1,
        swayDurationMs: 1800,
        status: 'active',
      },
    ];

    expect(pickSpawnBubbleValue(7, bubbles)).toBe(7);
  });

  it('computes accuracy percentage cleanly', () => {
    expect(calculateAccuracy(0, 0)).toBe(0);
    expect(calculateAccuracy(8, 2)).toBe(80);
    expect(calculateAccuracy(10, 0)).toBe(100);
  });
});
