import { GuidedWritingResult } from '../types';

const submittedResultsBuffer: GuidedWritingResult[] = [];

export const guidedWritingService = {
  /**
   * Mengirim metrik hasil menulis murid ke backend.
   * Frontend hanya mengirim metrik mentah (tanpa penilaian & tanpa schoolId).
   * TODO: Ganti dengan panggilan API backend, misalnya:
   * await apiClient.post('/games/guided-writing/results', result);
   */
  async submitResult(result: GuidedWritingResult): Promise<void> {
    submittedResultsBuffer.push(result);
    if (import.meta.env.DEV) {
      console.info('[GuidedWriting] submitResult (mock):', result);
    }
  },

  /**
   * Hanya untuk inspeksi lokal selama pengembangan/mock.
   * Catatan skor ini TIDAK dihapus saat daftar giliran murid di-reset.
   */
  getSubmittedResults(): readonly GuidedWritingResult[] {
    return submittedResultsBuffer;
  },
};
