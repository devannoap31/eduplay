import { apiClient } from '../../../../../services/api.client';
import { getStoredGameCode } from '../../../../../services/kiosk.service';
import { ClassRoom, Student } from '../types';

const MOCK_CLASSES: ClassRoom[] = [
  { id: 'tk-a', name: 'Kelas A', description: 'Kelompok A', styleKey: 'tk-a' },
  { id: 'tk-b', name: 'Kelas B', description: 'Kelompok B', styleKey: 'tk-b' },
  { id: 'paud', name: 'PAUD', description: 'Kelompok Bermain', styleKey: 'paud' },
  {
    id: 'gabungan',
    name: 'Kelas Gabungan',
    description: 'Acak Semua Kelas',
    isCombined: true,
    styleKey: 'gabungan',
  },
];

const MOCK_STUDENTS_BY_CLASS: Record<string, Student[]> = {
  'tk-a': [
    { id: 'tka-01', name: 'Aisyah', gender: 'P', classId: 'tk-a' },
    { id: 'tka-02', name: 'Faiz', gender: 'L', classId: 'tk-a' },
    { id: 'tka-03', name: 'Zahra', gender: 'P', classId: 'tk-a' },
    { id: 'tka-04', name: 'Rayyan', gender: 'L', classId: 'tk-a' },
    { id: 'tka-05', name: 'Nadia', gender: 'P', classId: 'tk-a' },
    { id: 'tka-06', name: 'Hafiz', gender: 'L', classId: 'tk-a' },
    { id: 'tka-07', name: 'Khadijah', gender: 'P', classId: 'tk-a' },
    { id: 'tka-08', name: 'Arkan', gender: 'L', classId: 'tk-a' },
    { id: 'tka-09', name: 'Salma', gender: 'P', classId: 'tk-a' },
    { id: 'tka-10', name: 'Zayd', gender: 'L', classId: 'tk-a' },
    { id: 'tka-11', name: 'Maryam', gender: 'P', classId: 'tk-a' },
    { id: 'tka-12', name: 'Danish', gender: 'L', classId: 'tk-a' },
  ],
  'tk-b': [
    { id: 'tkb-01', name: 'Alika', gender: 'P', classId: 'tk-b' },
    { id: 'tkb-02', name: 'Bilal', gender: 'L', classId: 'tk-b' },
    { id: 'tkb-03', name: 'Hana', gender: 'P', classId: 'tk-b' },
    { id: 'tkb-04', name: 'Rafa', gender: 'L', classId: 'tk-b' },
    { id: 'tkb-05', name: 'Syifa', gender: 'P', classId: 'tk-b' },
    { id: 'tkb-06', name: 'Fathan', gender: 'L', classId: 'tk-b' },
    { id: 'tkb-07', name: 'Naila', gender: 'P', classId: 'tk-b' },
    { id: 'tkb-08', name: 'Ibrahim', gender: 'L', classId: 'tk-b' },
    { id: 'tkb-09', name: 'Yasmin', gender: 'P', classId: 'tk-b' },
    { id: 'tkb-10', name: 'Gibran', gender: 'L', classId: 'tk-b' },
  ],
  paud: [
    { id: 'paud-01', name: 'Kiana', gender: 'P', classId: 'paud' },
    { id: 'paud-02', name: 'Zaki', gender: 'L', classId: 'paud' },
    { id: 'paud-03', name: 'Rania', gender: 'P', classId: 'paud' },
    { id: 'paud-04', name: 'Azka', gender: 'L', classId: 'paud' },
    { id: 'paud-05', name: 'Dina', gender: 'P', classId: 'paud' },
    { id: 'paud-06', name: 'Malik', gender: 'L', classId: 'paud' },
    { id: 'paud-07', name: 'Safiya', gender: 'P', classId: 'paud' },
    { id: 'paud-08', name: 'Kaysan', gender: 'L', classId: 'paud' },
    { id: 'paud-09', name: 'Humaira', gender: 'P', classId: 'paud' },
  ],
};

interface BackendGuidedClassDto {
  id: string;
  name: string;
  level: string;
  studentCount?: number;
}

interface BackendGuidedStudentDto {
  id: string;
  nickname: string | null;
  fullName?: string;
  gender?: string | null;
  class?: { id: string; name: string; level: string } | null;
}

function resolveClassStyleKey(level: string, name: string): ClassRoom['styleKey'] {
  const combined = `${level} ${name}`.toLowerCase();
  if (combined.includes('paud')) return 'paud';
  if (combined.includes('tk b') || combined.includes('kelas b')) return 'tk-b';
  return 'tk-a';
}

export const studentService = {
  /**
   * Mengambil daftar kelas aktif dari backend sesuai kode Game Center (x-game-code).
   * Jika sedang mode offline/mock tanpa kode akses, fallback ke data contoh lokal.
   */
  async getClasses(): Promise<ClassRoom[]> {
    const code = getStoredGameCode();
    if (code) {
      try {
        const list = (await apiClient.get('/games/guided-writing/classes', {
          headers: { 'x-game-code': code },
        })) as unknown as BackendGuidedClassDto[];

        if (Array.isArray(list) && list.length > 0) {
          const mapped: ClassRoom[] = list.map((cls) => ({
            id: cls.id,
            name: cls.name,
            level: cls.level,
            description: cls.level,
            styleKey: resolveClassStyleKey(cls.level, cls.name),
          }));

          if (mapped.length > 1) {
            mapped.push({
              id: 'gabungan',
              name: 'Kelas Gabungan',
              description: 'Acak Semua Kelas',
              isCombined: true,
              styleKey: 'gabungan',
            });
          }

          return mapped;
        }
      } catch {
        // Fallback ke mock jika backend tidak terjangkau
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 60));
    return MOCK_CLASSES.map((cls) => ({ ...cls }));
  },

  /**
   * Mengambil daftar murid berdasarkan classId dari backend (/games/guided-writing/students).
   * Fallback ke mock lokal jika tidak ada kode akses Game Center.
   */
  async getStudents(classId = 'tk-a'): Promise<Student[]> {
    const code = getStoredGameCode();
    if (code) {
      try {
        const list = (await apiClient.get('/games/guided-writing/students', {
          headers: { 'x-game-code': code },
          params: classId && classId !== 'gabungan' ? { classId } : undefined,
        })) as unknown as BackendGuidedStudentDto[];

        if (Array.isArray(list) && list.length > 0) {
          return list.map((item, idx) => ({
            id: item.id,
            name: item.nickname || item.fullName?.split(' ')[0] || `Siswa ${idx + 1}`,
            gender:
              item.gender === 'L' || item.gender === 'P'
                ? item.gender
                : idx % 2 === 0
                  ? 'P'
                  : 'L',
            classId: item.class?.id ?? classId,
          }));
        }
      } catch {
        // Fallback ke mock jika backend tidak terjangkau
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 90));
    if (classId === 'gabungan') {
      return [
        ...MOCK_STUDENTS_BY_CLASS['tk-a'],
        ...MOCK_STUDENTS_BY_CLASS['tk-b'],
        ...MOCK_STUDENTS_BY_CLASS['paud'],
      ].map((student) => ({ ...student }));
    }
    const list = MOCK_STUDENTS_BY_CLASS[classId] ?? MOCK_STUDENTS_BY_CLASS['tk-a'];
    return list.map((student) => ({ ...student }));
  },
};
