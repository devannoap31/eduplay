import { apiClient, getApiErrorMessage } from './api.client';

export const GAME_CODE_STORAGE_KEY = 'tirtanusa_game_access_code';
export const GAME_CONTEXT_STORAGE_KEY = 'tirtanusa_game_access_context';

export interface KioskStudentDto {
  id: string;
  nickname: string | null;
  fullName?: string;
  studentNumber: string | null;
  avatarAsset: string | null;
  class?: { id: string; name: string; level: string } | null;
}

export interface VerifiedGameAccessContext {
  code: string;
  schoolId: string;
  schoolName: string;
  ownerName: string;
  ownerRole: string;
  enabledGameSlugs: string[];
  disabledGameSlugs: string[];
  students: KioskStudentDto[];
}

export function getStoredGameCode(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(GAME_CODE_STORAGE_KEY);
}

export function getStoredGameAccessContext(): VerifiedGameAccessContext | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(GAME_CONTEXT_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as VerifiedGameAccessContext;
  } catch {
    return null;
  }
}

export function clearGameAccessSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(GAME_CODE_STORAGE_KEY);
  localStorage.removeItem(GAME_CONTEXT_STORAGE_KEY);
}

export async function verifyGameAccessCode(rawCode: string): Promise<VerifiedGameAccessContext> {
  const code = rawCode.trim().toUpperCase();
  try {
    const context = (await apiClient.post('/game-access/verify', {
      code,
    })) as unknown as VerifiedGameAccessContext;
    localStorage.setItem(GAME_CODE_STORAGE_KEY, context.code);
    localStorage.setItem(GAME_CONTEXT_STORAGE_KEY, JSON.stringify(context));
    return context;
  } catch (err) {
    throw new Error(getApiErrorMessage(err, 'Kode unik tidak valid atau masa aktif sekolah habis'));
  }
}

// Legacy aliases kept so existing game imports keep working cleanly
export function captureKioskTokenFromUrl(): string | null {
  return getStoredGameCode();
}

export function getStoredKioskToken(): string | null {
  return getStoredGameCode();
}

export async function fetchKioskStudents(): Promise<KioskStudentDto[] | null> {
  const code = getStoredGameCode();
  if (!code) return null;

  try {
    const list = (await apiClient.get('/game-access/students', {
      headers: { 'x-game-code': code },
    })) as unknown as KioskStudentDto[];
    return Array.isArray(list) && list.length > 0 ? list : null;
  } catch {
    return null;
  }
}

export interface KioskPictureWordMatchQuestionDto {
  id: string;
  category: string;
  word: string;
  translation: string;
  imageUrl: string;
  sortOrder: number;
}

export async function fetchKioskPictureWordMatchQuestions(): Promise<
  KioskPictureWordMatchQuestionDto[]
> {
  const code = getStoredGameCode();
  if (!code) return [];

  try {
    const res = (await apiClient.get('/game-access/games/picture-word-match/questions', {
      headers: { 'x-game-code': code },
    })) as unknown as { questions?: KioskPictureWordMatchQuestionDto[] };
    return Array.isArray(res?.questions) ? res.questions : [];
  } catch {
    return [];
  }
}

export interface KioskGameResultPlayer {
  studentId: string;
  score: number;
  correctCount: number;
  missCount: number;
  details?: Record<string, unknown>;
}

export interface KioskGameResultParams {
  gameSlug: string;
  mode: 'INDIVIDUAL' | 'COOPERATIVE' | 'TEAM_BATTLE';
  durationSeconds: number;
  settings?: Record<string, unknown>;
  players: KioskGameResultPlayer[];
}

export async function submitKioskGameResult(params: KioskGameResultParams): Promise<boolean> {
  const code = getStoredGameCode();
  if (!code || params.players.length === 0) return false;

  const durationSec = Math.max(0, Math.round(params.durationSeconds));

  try {
    const headers = { 'x-game-code': code };
    const session = (await apiClient.post(
      '/game-access/sessions',
      {
        gameSlug: params.gameSlug,
        mode: params.mode,
        studentIds: params.players.map((p) => p.studentId),
        ...(params.settings ? { settings: params.settings } : {}),
      },
      { headers },
    )) as unknown as { id: string };

    await Promise.all(
      params.players.map((p) => {
        const total = p.correctCount + p.missCount;
        const accuracy = total > 0 ? Math.round((p.correctCount / total) * 100) : 0;
        const safeScore = Math.max(0, Math.round(p.score));
        return apiClient.post(
          `/game-access/sessions/${session.id}/scores`,
          {
            studentId: p.studentId,
            score: safeScore,
            accuracy,
            durationSec,
            ...(p.details ? { details: p.details } : {}),
          },
          { headers },
        );
      }),
    );

    await apiClient.patch(`/game-access/sessions/${session.id}/complete`, {}, { headers });
    return true;
  } catch {
    // Non-blocking: offline or expired code should not crash the game completion screen
    return false;
  }
}
