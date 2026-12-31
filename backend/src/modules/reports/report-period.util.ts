export type ReportPeriodKey = 'latest_day' | '7d' | '30d' | 'all';

export interface ResolvedDateRange {
  empty: boolean;
  start: Date | null;
  end: Date | null;
  startDate: string | null;
  endDate: string | null;
  label: string;
}

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

const wibDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const indoDateFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function getWibDateKey(date: Date): string {
  return wibDateFormatter.format(date);
}

export function isValidDateKey(value: string | undefined): value is string {
  return Boolean(value && DATE_KEY_RE.test(value.trim()));
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const base = new Date(`${dateKey}T12:00:00.000+07:00`);
  base.setUTCDate(base.getUTCDate() + deltaDays);
  return getWibDateKey(base);
}

export function formatIndoDateKey(dateKey: string): string {
  return indoDateFormatter.format(new Date(`${dateKey}T12:00:00.000+07:00`));
}

export function parseWibDayStart(dateKey: string): Date {
  return new Date(`${dateKey}T00:00:00.000+07:00`);
}

export function parseWibDayEnd(dateKey: string): Date {
  return new Date(`${dateKey}T23:59:59.999+07:00`);
}

export function resolveReportDateRange(params: {
  period?: string;
  date?: string;
  startDate?: string;
  endDate?: string;
  latestActivityDate?: Date | null;
}): ResolvedDateRange {
  const rawDate = params.date?.trim();
  const rawStart = params.startDate?.trim();
  const rawEnd = params.endDate?.trim();

  if (isValidDateKey(rawDate)) {
    return {
      empty: false,
      start: parseWibDayStart(rawDate),
      end: parseWibDayEnd(rawDate),
      startDate: rawDate,
      endDate: rawDate,
      label: formatIndoDateKey(rawDate),
    };
  }

  if (isValidDateKey(rawStart) || isValidDateKey(rawEnd)) {
    let first = isValidDateKey(rawStart) ? rawStart : (rawEnd as string);
    let second = isValidDateKey(rawEnd) ? rawEnd : (rawStart as string);
    if (first > second) {
      [first, second] = [second, first];
    }
    return {
      empty: false,
      start: parseWibDayStart(first),
      end: parseWibDayEnd(second),
      startDate: first,
      endDate: second,
      label:
        first === second
          ? formatIndoDateKey(first)
          : `${formatIndoDateKey(first)} – ${formatIndoDateKey(second)}`,
    };
  }

  const todayKey = getWibDateKey(new Date());
  const period = params.period?.trim();

  if (period === 'latest_day') {
    if (!params.latestActivityDate) {
      return {
        empty: true,
        start: null,
        end: null,
        startDate: null,
        endDate: null,
        label: 'Belum ada aktivitas bermain',
      };
    }
    const latestKey = getWibDateKey(params.latestActivityDate);
    return {
      empty: false,
      start: parseWibDayStart(latestKey),
      end: parseWibDayEnd(latestKey),
      startDate: latestKey,
      endDate: latestKey,
      label: `Hari Terakhir (${formatIndoDateKey(latestKey)})`,
    };
  }

  if (period === '7d') {
    const startKey = shiftDateKey(todayKey, -6);
    return {
      empty: false,
      start: parseWibDayStart(startKey),
      end: parseWibDayEnd(todayKey),
      startDate: startKey,
      endDate: todayKey,
      label: `7 Hari Terakhir (${formatIndoDateKey(startKey)} – ${formatIndoDateKey(todayKey)})`,
    };
  }

  if (period === '30d') {
    const startKey = shiftDateKey(todayKey, -29);
    return {
      empty: false,
      start: parseWibDayStart(startKey),
      end: parseWibDayEnd(todayKey),
      startDate: startKey,
      endDate: todayKey,
      label: `1 Bulan Terakhir (${formatIndoDateKey(startKey)} – ${formatIndoDateKey(todayKey)})`,
    };
  }

  return {
    empty: false,
    start: null,
    end: null,
    startDate: null,
    endDate: null,
    label: 'Semua Waktu',
  };
}

export interface StudentGameBreakdownItem {
  slug: string;
  title: string;
  category: string;
  playCount: number;
  averageScore: number;
  bestScore: number;
  averageAccuracy: number | null;
  totalDurationSec: number;
  lastPlayedAt: Date;
}

export function buildStudentGameBreakdown(
  scores: Array<{
    score: number;
    accuracy: number | null;
    durationSec: number | null;
    createdAt: Date;
    session?: {
      game?: { slug: string; title: string; category: string } | null;
    } | null;
  }>,
): StudentGameBreakdownItem[] {
  const bySlug = new Map<
    string,
    {
      slug: string;
      title: string;
      category: string;
      playCount: number;
      scoreSum: number;
      bestScore: number;
      accuracySum: number;
      accuracyCount: number;
      totalDurationSec: number;
      lastPlayedAt: Date;
    }
  >();

  for (const row of scores) {
    const game = row.session?.game;
    if (!game) continue;

    let entry = bySlug.get(game.slug);
    if (!entry) {
      entry = {
        slug: game.slug,
        title: game.title,
        category: game.category,
        playCount: 0,
        scoreSum: 0,
        bestScore: 0,
        accuracySum: 0,
        accuracyCount: 0,
        totalDurationSec: 0,
        lastPlayedAt: row.createdAt,
      };
      bySlug.set(game.slug, entry);
    }

    entry.playCount += 1;
    entry.scoreSum += row.score;
    if (row.score > entry.bestScore) entry.bestScore = row.score;
    if (typeof row.accuracy === 'number' && Number.isFinite(row.accuracy)) {
      entry.accuracySum += row.accuracy;
      entry.accuracyCount += 1;
    }
    if (typeof row.durationSec === 'number' && Number.isFinite(row.durationSec)) {
      entry.totalDurationSec += row.durationSec;
    }
    if (row.createdAt > entry.lastPlayedAt) {
      entry.lastPlayedAt = row.createdAt;
    }
  }

  return Array.from(bySlug.values())
    .map((item) => ({
      slug: item.slug,
      title: item.title,
      category: item.category,
      playCount: item.playCount,
      averageScore: item.playCount > 0 ? Math.round(item.scoreSum / item.playCount) : 0,
      bestScore: item.bestScore,
      averageAccuracy:
        item.accuracyCount > 0
          ? Math.round((item.accuracySum / item.accuracyCount) * 10) / 10
          : null,
      totalDurationSec: item.totalDurationSec,
      lastPlayedAt: item.lastPlayedAt,
    }))
    .sort((a, b) => b.lastPlayedAt.getTime() - a.lastPlayedAt.getTime());
}
