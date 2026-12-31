export interface GameScoreDetails {
  level?: number;
  stars?: number;
  bestStars?: number;
  attempts?: number;
  gameType?: string;
  playMode?: string;
  mode?: 'angka' | 'hijaiyah';
  itemKey?: string;
  itemNumber?: number;
  itemLabel?: string;
  arabChar?: string;
  strokeCount?: number;
  coverage?: number;
  durationMs?: number;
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
  lastPlayedAt: string;
}

export interface GuidedWritingProgressSummary {
  totalAttempts: number;
  angkaCompletedCount: number;
  angkaTotal: number;
  hijaiyahCompletedCount: number;
  hijaiyahTotal: number;
  averageScore: number;
  averageAccuracy: number;
  totalDurationSec: number;
  lastPlayedAt: string | null;
  completedAngkaNumbers: number[];
  completedHijaiyahNumbers: number[];
}

export interface StudentReportScoreItem {
  id: string;
  score: number;
  accuracy: number | null;
  durationSec: number | null;
  details: GameScoreDetails | null;
  createdAt: string;
  session: {
    id?: string;
    mode: string;
    game: { slug: string; title: string; category: string };
  };
}

export interface StudentObservationItem {
  id: string;
  category: string;
  note: string;
  createdAt: string;
  teacher?: {
    user?: { id: string; fullName: string } | null;
  } | null;
}

export interface StudentReportData {
  student: {
    id: string;
    fullName: string;
    nickname: string | null;
    studentNumber?: string | null;
    gender?: string | null;
    school?: { id: string; name: string; stage?: string } | null;
    class?: { id: string; name: string; level: string } | null;
  };
  period: {
    startDate: string | null;
    endDate: string | null;
    label: string;
  };
  summary: {
    totalSessions: number;
    totalScores: number;
    averageScore: number;
    averageAccuracy: number | null;
    totalDurationSec: number;
  };
  gameBreakdown: StudentGameBreakdownItem[];
  guidedWritingProgress?: GuidedWritingProgressSummary;
  gameScores: StudentReportScoreItem[];
  observations: StudentObservationItem[];
  allObservations?: StudentObservationItem[];
  activeDateKeys?: string[];
}

export function getWibTodayKey(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const base = new Date(`${dateKey}T12:00:00.000+07:00`);
  base.setUTCDate(base.getUTCDate() + deltaDays);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(base);
}

export function formatScoreDateTime(iso: string): string {
  return new Date(iso).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatScoreTimeOnly(iso: string): string {
  return new Date(iso).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatIndoDateOnly(isoOrKey: string): string {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(isoOrKey)
    ? new Date(`${isoOrKey}T12:00:00.000+07:00`)
    : new Date(isoOrKey);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDurationCompact(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return '-';
  if (seconds < 60) return `${seconds} dtk`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem > 0 ? `${mins}m ${rem}d` : `${mins} mnt`;
}

export function formatGameDetailText(
  gameSlug: string | undefined,
  details: GameScoreDetails | null | undefined,
): string {
  if (!details) return '-';

  if (gameSlug === 'guided-writing' || details.gameType === 'guided-writing') {
    const label = details.itemLabel || details.itemKey || 'Latihan Menulis';
    const parts = [label];
    if (typeof details.strokeCount === 'number') {
      parts.push(`${details.strokeCount} goresan`);
    }
    return parts.join(' ');
  }

  const parts: string[] = [];
  if (details.gameType === 'sort') parts.push('Urutkan Angka');
  else if (details.gameType === 'missing') parts.push('Angka Hilang');
  else if (details.gameType) parts.push(details.gameType);

  if (typeof details.level === 'number') parts.push(`Level ${details.level}`);

  return parts.length > 0 ? parts.join(' ') : '-';
}

export function formatPlayModeLabel(mode: string | undefined): string {
  if (mode === 'COOPERATIVE') return 'Multiplayer';
  if (mode === 'TEAM_BATTLE') return 'Lomba Tim';
  return 'Individual';
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
