import { BUBBLE_COLORS } from './assets';
import type { BubbleColor, BubbleEntity, MathMode, MathQuestion, QuestionKind } from './types';

let questionSeq = 0;

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function nextQuestionId(): string {
  questionSeq += 1;
  return `q-${Date.now()}-${questionSeq}`;
}

export function resolveQuestionKind(mode: MathMode): QuestionKind {
  if (mode !== 'mixed') {
    return mode;
  }
  const kinds: QuestionKind[] = ['number-shooting', 'addition', 'subtraction'];
  return kinds[randomInt(0, kinds.length - 1)];
}

/**
 * Generates a math challenge with an integer answer guaranteed to be in 1..10.
 */
export function generateMathQuestion(mode: MathMode, previousAnswer?: number): MathQuestion {
  const kind = resolveQuestionKind(mode);

  if (kind === 'number-shooting') {
    let target = randomInt(1, 10);
    if (previousAnswer !== undefined && target === previousAnswer) {
      target = ((target + randomInt(1, 8)) % 10) + 1;
    }
    return {
      id: nextQuestionId(),
      kind,
      prompt: `TEMBAK ANGKA ${target}!`,
      answer: target,
    };
  }

  if (kind === 'addition') {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const a = randomInt(1, 9);
      const b = randomInt(1, 10 - a);
      const answer = a + b;
      if (answer !== previousAnswer || attempt === 7) {
        return {
          id: nextQuestionId(),
          kind,
          prompt: `${a} + ${b} = ?`,
          answer,
        };
      }
    }
  }

  // Subtraction: a - b with answer guaranteed 1..9 (never 0 or negative)
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const a = randomInt(2, 10);
    const b = randomInt(1, a - 1);
    const answer = a - b;
    if (answer !== previousAnswer || attempt === 7) {
      return {
        id: nextQuestionId(),
        kind,
        prompt: `${a} - ${b} = ?`,
        answer,
      };
    }
  }

  // Fallback unreachable
  return {
    id: nextQuestionId(),
    kind: 'number-shooting',
    prompt: 'TEMBAK ANGKA 5!',
    answer: 5,
  };
}

/**
 * Picks a horizontal lane avoiding direct overlap with bubbles near the spawn bottom.
 */
export function pickBubbleLaneX(existingBubbles: BubbleEntity[], isCompactArena: boolean): number {
  const minX = isCompactArena ? 15 : 12;
  const maxX = isCompactArena ? 85 : 88;
  const nearBottom = existingBubbles.filter((b) => b.status === 'active' && b.yPct > 64);

  let bestX = randomInt(minX, maxX);
  let bestMinDist = -1;

  for (let i = 0; i < 10; i += 1) {
    const candidate = randomInt(minX, maxX);
    const minDist = nearBottom.reduce((closest, bubble) => {
      return Math.min(closest, Math.abs(bubble.xPct - candidate));
    }, 100);
    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      bestX = candidate;
    }
  }

  return bestX;
}

/**
 * Selects the next bubble value: guarantees the current target answer exists on screen,
 * otherwise mixes distinct values across 1..10.
 */
export function pickSpawnBubbleValue(
  targetAnswer: number,
  activeBubbles: BubbleEntity[],
): number {
  const activeReady = activeBubbles.filter(
    (b) => b.status === 'active' && b.yPct > 28,
  );
  const hasAnswerOnScreen = activeReady.some((b) => b.value === targetAnswer);

  if (!hasAnswerOnScreen) {
    return targetAnswer;
  }

  const counts = new Map<number, number>();
  for (const bubble of activeReady) {
    counts.set(bubble.value, (counts.get(bubble.value) ?? 0) + 1);
  }

  const leastUsed: number[] = [];
  let minCount = Number.POSITIVE_INFINITY;
  for (let n = 1; n <= 10; n += 1) {
    const count = counts.get(n) ?? 0;
    if (count < minCount) {
      minCount = count;
      leastUsed.length = 0;
      leastUsed.push(n);
    } else if (count === minCount) {
      leastUsed.push(n);
    }
  }

  return leastUsed[randomInt(0, leastUsed.length - 1)];
}

export function pickRandomBubbleColor(previousColor?: BubbleColor): BubbleColor {
  const pool = previousColor
    ? BUBBLE_COLORS.filter((c) => c !== previousColor)
    : BUBBLE_COLORS;
  return pool[randomInt(0, pool.length - 1)];
}

/**
 * Finds exactly ONE active bubble matching the target answer (closest to the surface).
 */
export function findTargetBubble(
  bubbles: BubbleEntity[],
  answer: number,
): BubbleEntity | undefined {
  return bubbles
    .filter((b) => b.status === 'active' && b.value === answer)
    .sort((a, b) => a.yPct - b.yPct)[0];
}

export function calculateAccuracy(correctCount: number, missCount: number): number {
  const total = correctCount + missCount;
  if (total === 0) return 0;
  return Math.round((correctCount / total) * 100);
}
