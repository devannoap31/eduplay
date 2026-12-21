import React, { useCallback, useEffect, useState } from 'react';
import { Copy, KeyRound, Plus, UserPlus, Users } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';
import { RootClassesPage } from './RootClassesPage';

interface ClassItem {
  id: string;
  name: string;
  level: string;
  _count?: { students: number };
}

interface StudentItem {
  id: string;
  fullName: string;
  nickname: string | null;
  studentNumber: string | null;
  class?: { id: string; name: string; level: string } | null;
}

interface IssuedCodeBanner {
  label: string;
  studentName: string;
  code: string;
  expiresAt: string;
}

export const ClassesStudentsPage: React.FC = () => {
  const { user } = useAuthStore();
  const isAdmin = Boolean(user?.roles.includes('ROOT') || user?.roles.includes('SCHOOL_ADMIN'));

  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [issuedCode, setIssuedCode] = useState<IssuedCodeBanner | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);

  const [newClassName, setNewClassName] = useState('');
  const [newClassLevel, setNewClassLevel] = useState('TK B');
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentNick, setNewStudentNick] = useState('');
  const [newStudentNumber, setNewStudentNumber] = useState('');

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [classList, studentList] = await Promise.all([
        apiClient.get('/classes') as Promise<ClassItem[]>,
        apiClient.get('/students', {
          params: selectedClassId ? { classId: selectedClassId } : undefined,
        }) as Promise<StudentItem[]>,
      ]);
      setClasses(classList);
      setStudents(studentList);
      if (!selectedClassId && classList.length > 0) {
        setSelectedClassId(classList[0].id);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat data kelas dan siswa'));
    }
  }, [selectedClassId]);

  useEffect(() => {
    if (isAdmin) return;
    loadData();
  }, [isAdmin, loadData]);

  if (isAdmin) {
    return <RootClassesPage />;
  }

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/classes', {
        name: newClassName.trim(),
        level: newClassLevel.trim(),
      });
      setNewClassName('');
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menambah kelas'));
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/students', {
        classId: selectedClassId || undefined,
        fullName: newStudentName.trim(),
        nickname: newStudentNick.trim() || undefined,
        studentNumber: newStudentNumber.trim() || undefined,
      });
      setNewStudentName('');
      setNewStudentNick('');
      setNewStudentNumber('');
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menambah siswa'));
    }
  };

  const handleIssueCode = async (
    student: StudentItem,
    type: 'parent-codes' | 'quick-access-code',
  ) => {
    try {
      const res = (await apiClient.post(`/students/${student.id}/${type}`, {})) as {
        code: string;
        expiresAt: string;
      };
      setCodeCopied(false);
      setIssuedCode({
        label: type === 'parent-codes' ? 'Kode Penghubung Wali Murid' : 'Kode Quick Access Siswa',
        studentName: student.fullName,
        code: res.code,
        expiresAt: res.expiresAt,
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal membuat kode'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900">
          Manajemen Kelas &amp; Siswa
        </h1>
        <p className="text-sm text-slate-500">
          Kelola kelas, tambah profil siswa TK tanpa akun login, dan terbitkan kode wali/Quick Access.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700 break-words">
          {error}
        </div>
      )}

      {issuedCode && (
        <Card className="p-4 bg-emerald-50 border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase text-emerald-700">{issuedCode.label}</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5 break-words">
              Siswa: {issuedCode.studentName} &bull; Kode:{' '}
              <span className="font-mono text-base sm:text-lg tracking-wider sm:tracking-widest text-emerald-800 break-all">
                {issuedCode.code}
              </span>
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 w-full sm:w-auto shrink-0"
            onClick={() => {
              if (!navigator.clipboard?.writeText) return;
              void navigator.clipboard
                .writeText(issuedCode.code)
                .then(() => setCodeCopied(true))
                .catch(() => {
                  // Ignore clipboard permission errors on restricted contexts
                });
            }}
          >
            <Copy className="w-4 h-4 shrink-0" />
            <span>{codeCopied ? 'Tersalin!' : 'Salin Kode'}</span>
          </Button>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card className="p-4 sm:p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600 shrink-0" />
            <span>Tambah Kelas Baru</span>
          </h2>
          <form onSubmit={handleCreateClass} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
            <Input
              required
              placeholder="Nama (mis. TK A Bintang)"
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
            />
            <Input
              required
              placeholder="Jenjang (mis. TK A)"
              value={newClassLevel}
              onChange={(e) => setNewClassLevel(e.target.value)}
            />
            <Button type="submit" variant="primary" size="md" className="gap-1.5 w-full sm:col-span-2 xl:col-span-1">
              <Plus className="w-4 h-4 shrink-0" />
              <span>Tambah</span>
            </Button>
          </form>

          <div className="flex flex-wrap gap-2 pt-2">
            {classes.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedClassId(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors text-left cursor-pointer ${
                  selectedClassId === c.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {c.name} ({c._count?.students ?? 0})
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-4 sm:p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Tambah Siswa (TK Tanpa Akun)</span>
          </h2>
          <form onSubmit={handleCreateStudent} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Input
              required
              placeholder="Nama lengkap anak"
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
            />
            <Input
              placeholder="Nama panggilan (opsional)"
              value={newStudentNick}
              onChange={(e) => setNewStudentNick(e.target.value)}
            />
            <Input
              placeholder="No. absen (opsional)"
              value={newStudentNumber}
              onChange={(e) => setNewStudentNumber(e.target.value)}
            />
            <Button type="submit" variant="primary" size="md" className="gap-1.5 w-full">
              <Plus className="w-4 h-4 shrink-0" />
              <span>Simpan Siswa</span>
            </Button>
          </form>
        </Card>
      </div>

      <Card className="p-4 sm:p-5">
        <h2 className="font-bold text-slate-900 mb-4">Daftar Siswa ({students.length})</h2>
        {students.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada siswa pada kelas ini.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {students.map((stu) => (
              <div
                key={stu.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900 break-words">{stu.fullName}</span>
                    {stu.nickname && <Badge variant="primary" className="shrink-0">{stu.nickname}</Badge>}
                    {stu.studentNumber && (
                      <span className="text-xs text-slate-500 shrink-0">No. {stu.studentNumber}</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 break-words">
                    {stu.class?.name || 'Belum masuk kelas'}
                  </p>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap gap-2 w-full sm:w-auto shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1.5 flex-1 sm:flex-none justify-center"
                    onClick={() => handleIssueCode(stu, 'parent-codes')}
                  >
                    <KeyRound className="w-3.5 h-3.5 shrink-0" />
                    <span>Kode Wali</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1.5 flex-1 sm:flex-none justify-center"
                    onClick={() => handleIssueCode(stu, 'quick-access-code')}
                  >
                    <KeyRound className="w-3.5 h-3.5 shrink-0" />
                    <span>Kode Siswa</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
