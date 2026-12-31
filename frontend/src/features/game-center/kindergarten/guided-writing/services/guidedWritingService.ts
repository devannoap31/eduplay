import { apiClient } from '../../../../../services/api.client';
import { getStoredGameCode } from '../../../../../services/kiosk.service';
import { GuidedWritingResult } from '../types';

const submittedResultsBuffer: GuidedWritingResult[] = [];
const roundSessionPromises = new Map<string, Promise<string | undefined>>();

export const guidedWritingService = {
  /**
   * Mengirim metrik hasil menulis murid ke backend (/games/guided-writing/results).
   * Menggunakan kode akses Game Center (x-game-code) jika aktif, dan tetap aman
   * berjalan offline dengan fallback buffer lokal.
   */
  async submitResult(result: GuidedWritingResult): Promise<void> {
    submittedResultsBuffer.push(result);
    const code = getStoredGameCode();
    if (!code) {
      if (import.meta.env.DEV) {
        console.info('[GuidedWriting] submitResult (offline/mock):', result);
      }
      return;
    }

    const roundId = result.clientRoundId?.trim();
    const postResult = async (sessionId?: string): Promise<string | undefined> => {
      try {
        const res = (await apiClient.post(
          '/games/guided-writing/results',
          {
            studentId: result.studentId,
            classId: result.classId,
            sessionId: sessionId ?? result.sessionId,
            clientRoundId: roundId,
            playMode: result.playMode ?? 'individual',
            mode: result.mode,
            itemKey: result.itemKey,
            questionIndex: result.questionIndex,
            totalQuestions: result.totalQuestions,
            completed: result.completed,
            durationMs: Math.round(result.durationMs),
            strokeCount: Math.max(1, Math.round(result.strokeCount)),
            coverage: result.coverage,
            finishedAt: result.finishedAt,
          },
          { headers: { 'x-game-code': code } },
        )) as unknown as { sessionId?: string };

        return res?.sessionId;
      } catch (err) {
        if (import.meta.env.DEV) {
          console.warn('[GuidedWriting] submitResult gagal (non-blocking):', err);
        }
        return undefined;
      }
    };

    if (!roundId) {
      await postResult();
      return;
    }

    const existingPromise = roundSessionPromises.get(roundId);
    if (!existingPromise) {
      const createdPromise = postResult();
      roundSessionPromises.set(roundId, createdPromise);
      await createdPromise;
      return;
    }

    const existingSessionId = await existingPromise;
    await postResult(existingSessionId);
  },

  /**
   * Hanya untuk inspeksi lokal selama pengembangan/mock.
   * Catatan skor ini TIDAK dihapus saat daftar giliran murid di-reset.
   */
  getSubmittedResults(): readonly GuidedWritingResult[] {
    return submittedResultsBuffer;
  },
};
