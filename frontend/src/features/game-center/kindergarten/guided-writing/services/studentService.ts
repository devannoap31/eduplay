import { ClassRoom, Student } from '../types';
import { fetchKioskStudents } from '../../../../../services/kiosk.service';

const MOCK_CLASSES: ClassRoom[] = [
  { id: 'tk-a', name: 'Kelas A', description: 'Kelompok A' },
  { id: 'tk-b', name: 'Kelas B', description: 'Kelompok B' },
  { id: 'paud', name: 'PAUD', description: 'Kelompok Bermain' },
  { id: 'gabungan', name: 'Kelas Gabungan', description: 'Acak Semua Kelas', isCombined: true },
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

export const studentService = {
  /**
   * Mengambil daftar kelas yang tersedia (Kelas A, B, dan PAUD untuk mock frontend).
   * TODO: Ganti implementasi mock ini dengan pemanggilan API backend, misalnya:
   * const res = await apiClient.get<ClassRoom[]>('/classes');
   */
  async getClasses(): Promise<ClassRoom[]> {
    await new Promise((resolve) => setTimeout(resolve, 60));
    return MOCK_CLASSES.map((cls) => ({ ...cls }));
  },

  /**
   * Mengambil daftar murid berdasarkan classId.
   * TODO: Ganti implementasi mock ini dengan pemanggilan API backend, misalnya:
   * const res = await apiClient.get<Student[]>(`/classes/${classId}/students`);
   */
  async getStudents(classId = 'tk-a'): Promise<Student[]> {
    const kioskList = await fetchKioskStudents();
    if (kioskList && kioskList.length > 0) {
      return kioskList.map((item, idx) => ({
        id: item.id,
        name: item.nickname || `Siswa ${idx + 1}`,
        gender: idx % 2 === 0 ? 'P' : 'L',
        classId,
      }));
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
