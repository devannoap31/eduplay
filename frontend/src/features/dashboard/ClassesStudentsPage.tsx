import React, { useCallback, useEffect, useState } from 'react';
import { Copy, KeyRound, Plus, UserPlus, Users } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';

interface ClassItem {
  id: string;
  name: string;
  level: string;
  academicYear: string;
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
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [issuedCode, setIssuedCode] = useState<IssuedCodeBanner | null>(null);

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
    loadData();
  }, [loadData]);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/classes', {
        name: newClassName.trim(),
        level: newClassLevel.trim(),
        academicYear: '2026/2027',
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
        <h1 className="text-2xl font-black text-slate-900">Manajemen Kelas &amp; Siswa</h1>
        <p className="text-sm text-slate-500">
          Kelola kelas, tambah profil siswa TK tanpa akun login, dan terbitkan kode wali/Quick Access.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {issuedCode && (
        <Card className="p-4 bg-emerald-50 border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase text-emerald-700">{issuedCode.label}</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">
              Siswa: {issuedCode.studentName} &bull; Kode:{' '}
              <span className="font-mono text-lg tracking-widest text-emerald-800">
                {issuedCode.code}
              </span>
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => navigator.clipboard?.writeText(issuedCode.code)}
          >
            <Copy className="w-4 h-4" />
            <span>Salin Kode</span>
          </Button>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <span>Tambah Kelas Baru</span>
          </h2>
          <form onSubmit={handleCreateClass} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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
            <Button type="submit" variant="primary" size="md" className="gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Tambah</span>
            </Button>
          </form>

          <div className="flex flex-wrap gap-2 pt-2">
            {classes.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedClassId(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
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

        <Card className="p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-emerald-600" />
            <span>Tambah Siswa (TK Tanpa Akun)</span>
          </h2>
          <form onSubmit={handleCreateStudent} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
            <Button type="submit" variant="primary" size="md" className="gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Simpan Siswa</span>
            </Button>
          </form>
        </Card>
      </div>

      <Card className="p-5">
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
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{stu.fullName}</span>
                    {stu.nickname && <Badge variant="primary">{stu.nickname}</Badge>}
                    {stu.studentNumber && (
                      <span className="text-xs text-slate-500">No. {stu.studentNumber}</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{stu.class?.name || 'Belum masuk kelas'}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => handleIssueCode(stu, 'parent-codes')}
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Kode Wali</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => handleIssueCode(stu, 'quick-access-code')}
                  >
                    <KeyRound className="w-3.5 h-3.5" />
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
