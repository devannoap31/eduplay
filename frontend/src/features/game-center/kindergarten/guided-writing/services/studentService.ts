import { Student } from '../types';

const MOCK_STUDENTS: Student[] = [
  { id: 'tk-01', name: 'Aisyah', gender: 'P' },
  { id: 'tk-02', name: 'Faiz', gender: 'L' },
  { id: 'tk-03', name: 'Zahra', gender: 'P' },
  { id: 'tk-04', name: 'Rayyan', gender: 'L' },
  { id: 'tk-05', name: 'Nadia', gender: 'P' },
  { id: 'tk-06', name: 'Hafiz', gender: 'L' },
  { id: 'tk-07', name: 'Khadijah', gender: 'P' },
  { id: 'tk-08', name: 'Arkan', gender: 'L' },
  { id: 'tk-09', name: 'Salma', gender: 'P' },
  { id: 'tk-10', name: 'Zayd', gender: 'L' },
  { id: 'tk-11', name: 'Maryam', gender: 'P' },
  { id: 'tk-12', name: 'Danish', gender: 'L' },
];

export const studentService = {
  /**
   * Mengambil daftar murid berdasarkan classId.
   * TODO: Ganti implementasi mock ini dengan pemanggilan API backend, misalnya:
   * const res = await apiClient.get<Student[]>(`/classes/${classId}/students`);
   */
  async getStudents(classId = 'tk-default'): Promise<Student[]> {
    void classId;
    await new Promise((resolve) => setTimeout(resolve, 120));
    return MOCK_STUDENTS.map((student) => ({ ...student }));
  },
};
