import { apiClient, KIOSK_TOKEN_STORAGE_KEY } from './api.client';

export interface KioskStudentDto {
  id: string;
  nickname: string | null;
  studentNumber: string | null;
  avatarAsset: string | null;
}

export function captureKioskTokenFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('kioskToken')?.trim();
  if (fromUrl) {
    localStorage.setItem(KIOSK_TOKEN_STORAGE_KEY, fromUrl);
    return fromUrl;
  }
  return localStorage.getItem(KIOSK_TOKEN_STORAGE_KEY);
}

export function getStoredKioskToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(KIOSK_TOKEN_STORAGE_KEY);
}

export async function fetchKioskStudents(): Promise<KioskStudentDto[] | null> {
  const token = captureKioskTokenFromUrl();
  if (!token) return null;

  try {
    const list = (await apiClient.get('/kiosk/students', {
      headers: { 'x-kiosk-token': token },
    })) as unknown as KioskStudentDto[];
    return Array.isArray(list) && list.length > 0 ? list : null;
  } catch {
    return null;
  }
}

export async function submitKioskGameResult(params: {
  gameSlug: string;
  mode: 'INDIVIDUAL' | 'COOPERATIVE' | 'TEAM_BATTLE';
  durationSeconds: number;
  players: Array<{
    studentId: string;
    score: number;
    correctCount: number;
    missCount: number;
  }>;
}): Promise<void> {
  const token = getStoredKioskToken();
  if (!token || params.players.length === 0) return;

  try {
    const headers = { 'x-kiosk-token': token };
    const session = (await apiClient.post(
      '/kiosk/game-sessions',
      {
        gameSlug: params.gameSlug,
        mode: params.mode,
        studentIds: params.players.map((p) => p.studentId),
      },
      { headers },
    )) as unknown as { id: string };

    await Promise.all(
      params.players.map((p) => {
        const total = p.correctCount + p.missCount;
        const accuracy = total > 0 ? Math.round((p.correctCount / total) * 100) : 0;
        return apiClient.post(
          `/kiosk/game-sessions/${session.id}/scores`,
          {
            studentId: p.studentId,
            score: p.score,
            accuracy,
            durationSec: params.durationSeconds,
          },
          { headers },
        );
      }),
    );

    await apiClient.patch(`/kiosk/game-sessions/${session.id}/complete`, {}, { headers });
  } catch {
    // Offline / static demo fallback: do not interrupt gameplay
  }
}
