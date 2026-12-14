import React, { useCallback, useEffect, useState } from 'react';
import { BarChart3, ClipboardList, MessageSquarePlus, Plus } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';

interface QuizItem {
  id: string;
  title: string;
  description: string | null;
  _count?: { questions: number; attempts: number };
}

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

export const QuizzesReportsPage: React.FC = () => {
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [quizTitle, setQuizTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);

  const [obsStudentId, setObsStudentId] = useState('');
  const [obsNote, setObsNote] = useState('');

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [quizList, reportSummary, studentList] = await Promise.all([
        apiClient.get('/quizzes') as Promise<QuizItem[]>,
        apiClient.get('/reports/summary') as Promise<ReportSummary>,
        apiClient.get('/students') as Promise<StudentItem[]>,
      ]);
      setQuizzes(quizList);
      setSummary(reportSummary);
      setStudents(studentList);
      if (!obsStudentId && studentList.length > 0) {
        setObsStudentId(studentList[0].id);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat kuis dan laporan'));
    }
  }, [obsStudentId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSuccessMsg(null);
      await apiClient.post('/quizzes', {
        title: quizTitle.trim(),
        questions: [
          {
            prompt: prompt.trim(),
            options: [optA.trim(), optB.trim()],
            correctIndex: correctIdx,
          },
        ],
      });
      setQuizTitle('');
      setPrompt('');
      setOptA('');
      setOptB('');
      setSuccessMsg('Kuis berhasil dibuat!');
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal membuat kuis'));
    }
  };

  const handleCreateObservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!obsStudentId) return;
    try {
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
          Kuis, Observasi &amp; Laporan
        </h1>
        <p className="text-sm text-slate-500">
          Buat kuis cepat, catat observasi perkembangan anak TK, dan pantau ringkasan kelas.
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="p-4">
            <p className="text-xs font-bold text-slate-400 uppercase">Sesi Game</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{summary.totalGameSessions}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-bold text-slate-400 uppercase">Rata-rata Skor Game</p>
            <p className="text-2xl font-black text-indigo-600 mt-1">{summary.averageGameScore}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-bold text-slate-400 uppercase">Total Kuis</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{summary.totalQuizzes}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-bold text-slate-400 uppercase">Rata-rata Nilai Kuis</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">{summary.averageQuizScore}</p>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card className="p-4 sm:p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-indigo-600 shrink-0" />
            <span>Buat Kuis Cepat</span>
          </h2>
          <form onSubmit={handleCreateQuiz} className="space-y-2.5">
            <Input
              required
              placeholder="Judul kuis (mis. Berhitung 1-5)"
              value={quizTitle}
              onChange={(e) => setQuizTitle(e.target.value)}
            />
            <Input
              required
              placeholder="Pertanyaan soal"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Input
                required
                placeholder="Pilihan A"
                value={optA}
                onChange={(e) => setOptA(e.target.value)}
              />
              <Input
                required
                placeholder="Pilihan B"
                value={optB}
                onChange={(e) => setOptB(e.target.value)}
              />
            </div>
            <select
              value={correctIdx}
              onChange={(e) => setCorrectIdx(Number(e.target.value))}
              className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
            >
              <option value={0}>Jawaban Benar: Pilihan A</option>
              <option value={1}>Jawaban Benar: Pilihan B</option>
            </select>
            <Button type="submit" variant="primary" size="md" className="gap-1.5 w-full sm:w-auto">
              <Plus className="w-4 h-4 shrink-0" />
              <span>Simpan Kuis</span>
            </Button>
          </form>
        </Card>

        <Card className="p-4 sm:p-5 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <MessageSquarePlus className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Catatan Observasi Guru (TK)</span>
          </h2>
          <form onSubmit={handleCreateObservation} className="space-y-2.5">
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
        </Card>
      </div>

      <Card className="p-4 sm:p-5">
        <h2 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-600 shrink-0" />
          <span>Daftar Kuis Aktif ({quizzes.length})</span>
        </h2>
        <div className="divide-y divide-slate-100">
          {quizzes.map((q) => (
            <div
              key={q.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <span className="font-bold text-sm text-slate-900 min-w-0 break-words">{q.title}</span>
              <Badge variant="primary" className="shrink-0 w-fit">
                {q._count?.questions ?? 0} soal &bull; {q._count?.attempts ?? 0} dikerjakan
              </Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
