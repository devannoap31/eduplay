import React, { useCallback, useEffect, useState } from 'react';
import { BookMarked, Plus, UserCheck } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';

interface TeacherItem {
  id: string;
  specialty: string | null;
  user: { id: string; email: string | null; fullName: string };
}

interface SubjectItem {
  id: string;
  code: string;
  name: string;
  stage: string;
}

export const TeachersSubjectsPage: React.FC = () => {
  const { user } = useAuthStore();
  const isRoot = Boolean(user?.roles.includes('ROOT'));
  const isTkSchoolAdmin = Boolean(!isRoot && user?.schoolContext?.schoolStage === 'TK');

  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [teacherName, setTeacherName] = useState('');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');

  const [subjectCode, setSubjectCode] = useState('');
  const [subjectName, setSubjectName] = useState('');

  const loadData = useCallback(async () => {
    try {
      setError(null);
      if (isTkSchoolAdmin) {
        const teacherList = (await apiClient.get('/teachers')) as TeacherItem[];
        setTeachers(teacherList);
        setSubjects([]);
        return;
      }
      const [teacherList, subjectList] = await Promise.all([
        apiClient.get('/teachers') as Promise<TeacherItem[]>,
        apiClient.get('/subjects') as Promise<SubjectItem[]>,
      ]);
      setTeachers(teacherList);
      setSubjects(subjectList);
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          isTkSchoolAdmin
            ? 'Gagal memuat data guru'
            : 'Gagal memuat data guru dan mata pelajaran',
        ),
      );
    }
  }, [isTkSchoolAdmin]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/teachers', {
        fullName: teacherName.trim(),
        email: teacherEmail.trim(),
        password: teacherPassword,
      });
      setTeacherName('');
      setTeacherEmail('');
      setTeacherPassword('');
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menambah guru'));
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/subjects', {
        code: subjectCode.trim().toUpperCase(),
        name: subjectName.trim(),
      });
      setSubjectCode('');
      setSubjectName('');
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menambah mata pelajaran'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900">
          {isTkSchoolAdmin ? 'Guru' : 'Guru & Mata Pelajaran'}
        </h1>
        <p className="text-sm text-slate-500">
          {isTkSchoolAdmin
            ? 'Kelola akun guru sekolah.'
            : 'Kelola akun guru sekolah dan mata pelajaran dinamis.'}
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700 break-words">
          {error}
        </div>
      )}

      <div className={`grid grid-cols-1 gap-4 sm:gap-6 ${isTkSchoolAdmin ? '' : 'lg:grid-cols-2'}`}>
        <Card className="p-4 sm:p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-indigo-600 shrink-0" />
            <span>Tambah Akun Guru</span>
          </h2>
          <form onSubmit={handleCreateTeacher} autoComplete="off" className="space-y-2.5">
            <Input
              required
              name="new-teacher-name"
              autoComplete="off"
              placeholder="Nama lengkap guru"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
            />
            <Input
              type="email"
              required
              name="new-teacher-email"
              autoComplete="off"
              placeholder="Email guru"
              value={teacherEmail}
              onChange={(e) => setTeacherEmail(e.target.value)}
            />
            <Input
              type="password"
              required
              minLength={6}
              name="new-teacher-password"
              autoComplete="new-password"
              placeholder="Password awal (min. 6 karakter)"
              value={teacherPassword}
              onChange={(e) => setTeacherPassword(e.target.value)}
            />
            <Button type="submit" variant="primary" size="md" className="gap-1.5 w-full sm:w-auto">
              <Plus className="w-4 h-4 shrink-0" />
              <span>Tambah Guru</span>
            </Button>
          </form>

          <div className="divide-y divide-slate-100 pt-2">
            {teachers.map((t) => (
              <div key={t.id} className="py-2.5 min-w-0">
                <p className="font-bold text-sm text-slate-900 break-words">{t.user.fullName}</p>
                <p className="text-xs text-slate-500 break-all">{t.user.email}</p>
              </div>
            ))}
          </div>
        </Card>

        {!isTkSchoolAdmin && (
          <Card className="p-4 sm:p-5 space-y-4">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <BookMarked className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Mata Pelajaran Sekolah</span>
            </h2>
            <form
              onSubmit={handleCreateSubject}
              className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5"
            >
              <Input
                required
                placeholder="Kode (mis. SENI-TK)"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
              />
              <Input
                required
                placeholder="Nama mapel"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="gap-1.5 w-full sm:col-span-2 xl:col-span-1"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Tambah</span>
              </Button>
            </form>

            <div className="flex flex-wrap gap-2 pt-2">
              {subjects.map((s) => (
                <Badge key={s.id} variant="primary" className="max-w-full break-words whitespace-normal text-left">
                  {s.name} ({s.code})
                </Badge>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
