export type GuidedWritingCategory = 'angka' | 'hijaiyah';

export interface GuidedWritingCatalogItem {
  number: number;
  arabChar: string;
  latinName: string;
  itemLabel: string;
}

export const GUIDED_WRITING_ANGKA_CATALOG: Record<number, GuidedWritingCatalogItem> = {
  1: { number: 1, arabChar: 'واحد', latinName: 'Wahidun', itemLabel: 'Angka 1 (Wahidun)' },
  2: { number: 2, arabChar: 'اثنان', latinName: 'Itsnaani', itemLabel: 'Angka 2 (Itsnaani)' },
  3: { number: 3, arabChar: 'ثلاثة', latinName: 'Tsalaatsatun', itemLabel: 'Angka 3 (Tsalaatsatun)' },
  4: { number: 4, arabChar: 'أربعة', latinName: "Arba'atun", itemLabel: "Angka 4 (Arba'atun)" },
  5: { number: 5, arabChar: 'خمسة', latinName: 'Khamsatun', itemLabel: 'Angka 5 (Khamsatun)' },
  6: { number: 6, arabChar: 'ستة', latinName: 'Sittatun', itemLabel: 'Angka 6 (Sittatun)' },
  7: { number: 7, arabChar: 'سبعة', latinName: "Sab'atun", itemLabel: "Angka 7 (Sab'atun)" },
  8: { number: 8, arabChar: 'ثمانية', latinName: 'Tsamaaniyatun', itemLabel: 'Angka 8 (Tsamaaniyatun)' },
  9: { number: 9, arabChar: 'تسعة', latinName: "Tis'atun", itemLabel: "Angka 9 (Tis'atun)" },
  10: { number: 10, arabChar: 'عشرة', latinName: "'Asyaratun", itemLabel: "Angka 10 ('Asyaratun)" },
};

export const GUIDED_WRITING_HIJAIYAH_CATALOG: Record<number, GuidedWritingCatalogItem> = {
  1: { number: 1, arabChar: 'ا', latinName: 'Alif', itemLabel: 'Huruf Alif' },
  2: { number: 2, arabChar: 'ب', latinName: 'Ba', itemLabel: 'Huruf Ba' },
  3: { number: 3, arabChar: 'ت', latinName: 'Ta', itemLabel: 'Huruf Ta' },
  4: { number: 4, arabChar: 'ث', latinName: 'Tsa', itemLabel: 'Huruf Tsa' },
  5: { number: 5, arabChar: 'ج', latinName: 'Jim', itemLabel: 'Huruf Jim' },
  6: { number: 6, arabChar: 'ح', latinName: 'Ha', itemLabel: 'Huruf Ha' },
  7: { number: 7, arabChar: 'خ', latinName: 'Kha', itemLabel: 'Huruf Kha' },
  8: { number: 8, arabChar: 'د', latinName: 'Dal', itemLabel: 'Huruf Dal' },
  9: { number: 9, arabChar: 'ذ', latinName: 'Dzal', itemLabel: 'Huruf Dzal' },
  10: { number: 10, arabChar: 'ر', latinName: 'Ra', itemLabel: 'Huruf Ra' },
  11: { number: 11, arabChar: 'ز', latinName: "Za'", itemLabel: "Huruf Za'" },
  12: { number: 12, arabChar: 'س', latinName: 'Sin', itemLabel: 'Huruf Sin' },
  13: { number: 13, arabChar: 'ش', latinName: 'Syin', itemLabel: 'Huruf Syin' },
  14: { number: 14, arabChar: 'ص', latinName: 'Shad', itemLabel: 'Huruf Shad' },
  15: { number: 15, arabChar: 'ض', latinName: 'Dhad', itemLabel: 'Huruf Dhad' },
  16: { number: 16, arabChar: 'ط', latinName: "Tha'", itemLabel: "Huruf Tha'" },
  17: { number: 17, arabChar: 'ظ', latinName: "Dza'", itemLabel: "Huruf Dza'" },
  18: { number: 18, arabChar: 'ع', latinName: "'Ain", itemLabel: "Huruf 'Ain" },
  19: { number: 19, arabChar: 'غ', latinName: 'Ghain', itemLabel: 'Huruf Ghain' },
  20: { number: 20, arabChar: 'ف', latinName: "Fa'", itemLabel: "Huruf Fa'" },
  21: { number: 21, arabChar: 'ق', latinName: 'Qaf', itemLabel: 'Huruf Qaf' },
  22: { number: 22, arabChar: 'ك', latinName: 'Kaf', itemLabel: 'Huruf Kaf' },
  23: { number: 23, arabChar: 'ل', latinName: 'Lam', itemLabel: 'Huruf Lam' },
  24: { number: 24, arabChar: 'م', latinName: 'Mim', itemLabel: 'Huruf Mim' },
  25: { number: 25, arabChar: 'ن', latinName: 'Nun', itemLabel: 'Huruf Nun' },
  26: { number: 26, arabChar: 'و', latinName: 'Wau', itemLabel: 'Huruf Wau' },
  27: { number: 27, arabChar: 'ه', latinName: "Ha'", itemLabel: "Huruf Ha'" },
  28: { number: 28, arabChar: 'ء', latinName: 'Hamzah', itemLabel: 'Huruf Hamzah' },
  29: { number: 29, arabChar: 'ي', latinName: "Ya'", itemLabel: "Huruf Ya'" },
  30: { number: 30, arabChar: 'لا', latinName: 'Lam Alif', itemLabel: 'Huruf Lam Alif' },
};

export const GUIDED_WRITING_TOTALS = {
  angka: 10,
  hijaiyah: 30,
} as const;

export function resolveGuidedWritingItem(
  mode: GuidedWritingCategory,
  itemKey: string,
): GuidedWritingCatalogItem | null {
  const match = new RegExp(`^${mode}-(\\d+)$`).exec(itemKey.trim().toLowerCase());
  if (!match) return null;
  const num = Number(match[1]);
  const table =
    mode === 'hijaiyah' ? GUIDED_WRITING_HIJAIYAH_CATALOG : GUIDED_WRITING_ANGKA_CATALOG;
  return table[num] ?? null;
}

export interface GuidedWritingProgressRecord {
  id: string;
  mode: GuidedWritingCategory;
  itemKey: string;
  itemNumber: number | null;
  itemLabel: string;
  arabChar: string | null;
  playMode: string;
  score: number;
  accuracy: number | null;
  durationSec: number | null;
  durationMs: number | null;
  strokeCount: number | null;
  coverage: number | null;
  createdAt: Date;
}

export interface GuidedWritingStudentProgressSummary {
  totalAttempts: number;
  angkaCompletedCount: number;
  angkaTotal: number;
  hijaiyahCompletedCount: number;
  hijaiyahTotal: number;
  averageScore: number;
  averageAccuracy: number;
  totalDurationSec: number;
  lastPlayedAt: Date | null;
  completedAngkaNumbers: number[];
  completedHijaiyahNumbers: number[];
  recentRecords: GuidedWritingProgressRecord[];
}

export function buildGuidedWritingProgressSummary(
  scores: Array<{
    id: string;
    score: number;
    accuracy: number | null;
    durationSec: number | null;
    details: unknown;
    createdAt: Date;
    session?: { mode?: string } | null;
  }>,
): GuidedWritingStudentProgressSummary {
  const angkaSet = new Set<number>();
  const hijaiyahSet = new Set<number>();

  let scoreSum = 0;
  let accuracySum = 0;
  let accuracyCount = 0;
  let totalDurationSec = 0;

  const recentRecords: GuidedWritingProgressRecord[] = scores.map((row) => {
    const details =
      row.details && typeof row.details === 'object' && !Array.isArray(row.details)
        ? (row.details as Record<string, unknown>)
        : {};

    const rawMode = details.mode === 'hijaiyah' ? 'hijaiyah' : 'angka';
    const rawItemNumber =
      typeof details.itemNumber === 'number' && Number.isFinite(details.itemNumber)
        ? details.itemNumber
        : null;
    const rawItemKey =
      typeof details.itemKey === 'string' && details.itemKey.trim()
        ? details.itemKey.trim()
        : rawItemNumber !== null
          ? `${rawMode}-${rawItemNumber}`
          : `${rawMode}-0`;

    const catalogItem = resolveGuidedWritingItem(rawMode, rawItemKey);
    const itemNumber = rawItemNumber ?? catalogItem?.number ?? null;

    if (itemNumber !== null && details.completed !== false) {
      if (rawMode === 'hijaiyah' && itemNumber >= 1 && itemNumber <= 30) {
        hijaiyahSet.add(itemNumber);
      } else if (rawMode === 'angka' && itemNumber >= 1 && itemNumber <= 10) {
        angkaSet.add(itemNumber);
      }
    }

    scoreSum += row.score;
    if (typeof row.accuracy === 'number' && Number.isFinite(row.accuracy)) {
      accuracySum += row.accuracy;
      accuracyCount += 1;
    }
    if (typeof row.durationSec === 'number' && Number.isFinite(row.durationSec)) {
      totalDurationSec += row.durationSec;
    }

    return {
      id: row.id,
      mode: rawMode,
      itemKey: rawItemKey,
      itemNumber,
      itemLabel:
        typeof details.itemLabel === 'string' && details.itemLabel.trim()
          ? details.itemLabel
          : catalogItem?.itemLabel ?? rawItemKey,
      arabChar:
        typeof details.arabChar === 'string'
          ? details.arabChar
          : catalogItem?.arabChar ?? null,
      playMode:
        typeof details.playMode === 'string'
          ? details.playMode
          : row.session?.mode === 'COOPERATIVE'
            ? 'multiplayer'
            : 'individual',
      score: row.score,
      accuracy: row.accuracy,
      durationSec: row.durationSec,
      durationMs:
        typeof details.durationMs === 'number' ? details.durationMs : null,
      strokeCount:
        typeof details.strokeCount === 'number' ? details.strokeCount : null,
      coverage:
        typeof details.coverage === 'number' ? details.coverage : null,
      createdAt: row.createdAt,
    };
  });

  const completedAngkaNumbers = Array.from(angkaSet).sort((a, b) => a - b);
  const completedHijaiyahNumbers = Array.from(hijaiyahSet).sort((a, b) => a - b);

  return {
    totalAttempts: scores.length,
    angkaCompletedCount: completedAngkaNumbers.length,
    angkaTotal: GUIDED_WRITING_TOTALS.angka,
    hijaiyahCompletedCount: completedHijaiyahNumbers.length,
    hijaiyahTotal: GUIDED_WRITING_TOTALS.hijaiyah,
    averageScore: scores.length > 0 ? Math.round(scoreSum / scores.length) : 0,
    averageAccuracy:
      accuracyCount > 0 ? Math.round((accuracySum / accuracyCount) * 10) / 10 : 0,
    totalDurationSec,
    lastPlayedAt: scores[0]?.createdAt ?? null,
    completedAngkaNumbers,
    completedHijaiyahNumbers,
    recentRecords: recentRecords.slice(0, 30),
  };
}
