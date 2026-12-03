import { Student } from '../types';

export interface DrawnNumberResult {
  nextNumber: number;
  remainingBag: number[];
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createNumberBag(min = 1, max = 10): number[] {
  const bag: number[] = [];
  for (let n = min; n <= max; n += 1) {
    bag.push(n);
  }
  return shuffleArray(bag);
}

/**
 * Mengambil angka berikutnya dari shuffle bag 1..10.
 * Memastikan angka yang sama tidak muncul dua kali berturut-turut,
 * termasuk saat bag habis dan dikocok ulang.
 */
export function drawNextNumber(
  currentBag: number[],
  lastNumber: number | null,
): DrawnNumberResult {
  let bag = currentBag.length > 0 ? [...currentBag] : createNumberBag(1, 10);

  if (lastNumber !== null && bag[0] === lastNumber) {
    if (bag.length > 1) {
      const swapIdx = 1 + Math.floor(Math.random() * (bag.length - 1));
      [bag[0], bag[swapIdx]] = [bag[swapIdx], bag[0]];
    } else {
      // Should only happen if a 1-item bag happened to match lastNumber
      bag = createNumberBag(1, 10);
      if (bag[0] === lastNumber && bag.length > 1) {
        [bag[0], bag[1]] = [bag[1], bag[0]];
      }
    }
  }

  const [nextNumber, ...remainingBag] = bag;
  return {
    nextNumber,
    remainingBag,
  };
}

/**
 * Memilih murid berikutnya secara acak dari daftar murid yang belum maju.
 */
export function pickRandomRemainingStudent(
  students: Student[],
  completedIds: string[],
): Student | null {
  const completedSet = new Set(completedIds);
  const remaining = students.filter((s) => !completedSet.has(s.id));
  if (remaining.length === 0) return null;
  const idx = Math.floor(Math.random() * remaining.length);
  return remaining[idx];
}

export function loadFromStorage<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode errors safely
  }
}

export function removeFromStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors safely
  }
}
