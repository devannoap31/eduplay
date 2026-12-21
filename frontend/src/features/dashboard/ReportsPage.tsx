import React, { useCallback, useEffect, useState } from 'react';
import { BarChart3, MessageSquarePlus, Plus } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';

interface ReportSummary {
  activeStudents: number;
  totalGameSessions: number;
  averageGameScore: number;
  totalQuizzes: number;
  totalQuizAttempts: number;
  averageQuizScore: number;
}

interface StudentItem {
  id: string;
  fullName: string;
}

export const ReportsPage: React.FC = () => {
  const { user } = useAuthStore();
  const isRoot = Boolean(user?.roles.includes('ROOT'));
  const isTkSchool = Boolean(!isRoot && user?.schoolContext?.schoolStage === 'TK');

  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [obsStudentId, setObsStudentId] = useState('');
  const [obsNote, setObsNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [reportSummary, studentList] = await Promise.all([
        apiClient.get('/reports/summary') as Promise<ReportSummary>,
        apiClient.get('/students') as Promise<StudentItem[]>,
      ]);
      setSummary(reportSummary);
      setStudents(studentList);
      if (!obsStudentId && studentList.length > 0) {
        setObsStudentId(studentList[0].id);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat laporan dan data siswa'));
    }
  }, [obsStudentId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateObservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!obsStudentId) return;
    try {
      setError(null);
      setSuccessMsg(null);
      await apiClient.post(`/tk/students/${obsStudentId}/observations`, {
        category: 'Perkembangan Belajar',
        note: obsNote.trim(),
        isShared: true,
      });
      setObsNote('');
      setSuccessMsg('Catatan observasi guru disimpan dan dibagikan ke wali murid.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menyimpan observasi'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900">
          Laporan &amp; Observasi
        </h1>
        <p className="text-sm text-slate-500">
          {isTkSchool
            ? 'Pantau perkembangan anak dari sesi Game Center dan catat observasi untuk wali murid.'
            : 'Pantau statistik Game Center, hasil kuis, dan catat observasi perkembangan siswa.'}
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700 break-words">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-700 break-words">
          {successMsg}
        </div>
      )}

      {summary && (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 ${
            isTkSchool ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
          }`}
        >
          <Card className="p-4">
            <p className="text-xs font-bold text-slate-400 uppercase">Siswa Aktif</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{summary.activeStudents}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-bold text-slate-400 uppercase">Sesi Game Center</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{summary.totalGameSessions}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-bold text-slate-400 uppercase">Rata-rata Skor Game</p>
            <p className="text-2xl font-black text-indigo-600 mt-1">{summary.averageGameScore}</p>
          </Card>
          {!isTkSchool && (
            <Card className="p-4">
              <p className="text-xs font-bold text-slate-400 uppercase">Rata-rata Nilai Kuis</p>
              <p className="text-2xl font-black text-emerald-600 mt-1">
                {summary.averageQuizScore}
              </p>
            </Card>
          )}
        </div>
      )}

      <Card className="p-4 sm:p-5 space-y-4">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <MessageSquarePlus className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>Catatan Observasi Perkembangan Siswa</span>
        </h2>
        {students.length === 0 ? (
          <p className="text-sm text-slate-500">
            Belum ada data siswa yang dapat diberi catatan observasi.
          </p>
        ) : (
          <form onSubmit={handleCreateObservation} className="space-y-3">
            <select
              value={obsStudentId}
              onChange={(e) => setObsStudentId(e.target.value)}
              className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
              required
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName}
                </option>
              ))}
            </select>
            <Input
              required
              placeholder="Catatan perkembangan anak (terlihat oleh wali murid)"
              value={obsNote}
              onChange={(e) => setObsNote(e.target.value)}
            />
            <Button type="submit" variant="primary" size="md" className="gap-1.5 w-full sm:w-auto">
              <Plus className="w-4 h-4 shrink-0" />
              <span>Simpan Catatan</span>
            </Button>
          </form>
        )}
      </Card>

      <Card className="p-4 sm:p-5 flex items-center gap-3 bg-slate-50 border-slate-200">
        <BarChart3 className="w-5 h-5 text-indigo-600 shrink-0" />
        <p className="text-xs sm:text-sm text-slate-600 font-medium">
          {isTkSchool
            ? 'Catatan observasi yang disimpan otomatis muncul pada Portal Wali Murid siswa terkait.'
            : `Total kuis aktif: ${summary?.totalQuizzes ?? 0} • Total pengerjaan kuis: ${summary?.totalQuizAttempts ?? 0}.`}
        </p>
      </Card>
    </div>
  );
};
