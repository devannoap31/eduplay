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
 * Mengambil item berikutnya dari shuffle bag (`min..max`, default `1..10`).
 * Memastikan item yang sama tidak muncul dua kali berturut-turut,
 * termasuk saat bag habis dan dikocok ulang.
 */
export function drawNextNumber(
  currentBag: number[],
  lastNumber: number | null,
  min = 1,
  max = 10,
): DrawnNumberResult {
  let bag = currentBag.length > 0 ? [...currentBag] : createNumberBag(min, max);

  if (lastNumber !== null && bag[0] === lastNumber) {
    if (bag.length > 1) {
      const swapIdx = 1 + Math.floor(Math.random() * (bag.length - 1));
      [bag[0], bag[swapIdx]] = [bag[swapIdx], bag[0]];
    } else {
      // Should only happen if a 1-item bag happened to match lastNumber
      bag = createNumberBag(min, max);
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

/**
 * Memilih maksimal `maxCount` murid berikutnya secara acak dari murid yang belum maju.
 * Jika mode multiplayer dan tersisa 1 murid ganjil, mengembalikan [1 murid] saja.
 */
export function pickRandomRemainingStudents(
  students: Student[],
  completedIds: string[],
  maxCount: number,
): Student[] {
  const completedSet = new Set(completedIds);
  const remaining = students.filter((s) => !completedSet.has(s.id));
  if (remaining.length === 0 || maxCount <= 0) return [];
  const shuffled = shuffleArray(remaining);
  return shuffled.slice(0, Math.min(maxCount, shuffled.length));
}

/**
 * Mengambil `count` item unik sekaligus dari shuffle bag (`min..max`, default `1..10`).
 */
export function drawNumberSequence(
  currentBag: number[],
  lastNumber: number | null,
  count: number,
  min = 1,
  max = 10,
): { numbers: number[]; remainingBag: number[]; lastNumber: number | null } {
  const totalUnique = Math.max(1, max - min + 1);
  const numbers: number[] = [];
  let bag = [...currentBag];
  let prev = lastNumber;

  for (let i = 0; i < count; i += 1) {
    let drawn = drawNextNumber(bag, prev, min, max);
    // Pastikan dalam satu rangkaian ronde tidak ada item kembar jika jumlah <= totalUnique
    let guard = 0;
    while (numbers.includes(drawn.nextNumber) && guard < totalUnique) {
      drawn = drawNextNumber(drawn.remainingBag, drawn.nextNumber, min, max);
      guard += 1;
    }
    numbers.push(drawn.nextNumber);
    bag = drawn.remainingBag;
    prev = drawn.nextNumber;
  }

  return {
    numbers,
    remainingBag: bag,
    lastNumber: prev,
  };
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
