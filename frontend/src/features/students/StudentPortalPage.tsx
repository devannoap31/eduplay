import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle2, ClipboardList, Gamepad2, LogOut } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';

interface MaterialItem {
  id: string;
  title: string;
  description: string | null;
  type: string;
  subject?: { name: string };
}

interface QuizSummary {
  id: string;
  title: string;
  _count?: { questions: number };
}

interface ActiveQuiz {
  id: string;
  title: string;
  questions: Array<{ id: string; prompt: string; options: string[] }>;
}

export const StudentPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const { student, user, logout } = useAuthStore();
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuiz | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [quizResult, setQuizResult] = useState<{ score: number; correctCount: number; totalQuestions: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadContent() {
      try {
        const [matList, quizList] = await Promise.all([
          apiClient.get('/materials') as Promise<MaterialItem[]>,
          apiClient.get('/quizzes') as Promise<QuizSummary[]>,
        ]);
        if (active) {
          setMaterials(matList);
          setQuizzes(quizList);
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Gagal memuat materi belajar'));
      }
    }
    loadContent();
    return () => {
      active = false;
    };
  }, []);

  const handleOpenQuiz = async (quizId: string) => {
    try {
      setError(null);
      setQuizResult(null);
      const quiz = (await apiClient.get(`/quizzes/${quizId}`)) as ActiveQuiz;
      setActiveQuiz(quiz);
      setAnswers(new Array(quiz.questions.length).fill(0));
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal membuka kuis'));
    }
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    try {
      const res = (await apiClient.post(`/quizzes/${activeQuiz.id}/attempt`, {
        studentId: student?.id,
        answers,
      })) as { score: number; correctCount: number; totalQuestions: number };
      setQuizResult(res);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengirim jawaban kuis'));
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-sky-50 pb-12 overflow-x-hidden">
      <header className="bg-white border-b border-sky-100 px-3 sm:px-6 py-3.5 sm:py-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase text-sky-600">TIRTANUSA Siswa</p>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 break-words">
              Halo, {student?.nickname || user?.fullName || 'Siswa'}!
            </h1>
            {student?.class && (
              <p className="text-xs text-slate-500 break-words">
                {student.class.name} &bull; {student.schoolName}
              </p>
            )}
          </div>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto shrink-0">
            <Link to="/game-center" className="flex-1 sm:flex-none">
              <Button
                variant="kid"
                size="sm"
                className="gap-1.5 w-full sm:w-auto min-h-[40px] px-4 py-2 text-xs sm:text-sm rounded-xl border-2"
              >
                <Gamepad2 className="w-4 h-4 shrink-0" />
                <span>Game Center</span>
              </Button>
            </Link>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="gap-1 flex-1 sm:flex-none min-h-[40px] px-4 rounded-xl"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Keluar</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-3 sm:px-6 mt-5 sm:mt-6 space-y-6">
        {error && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800 break-words">
            {error}
          </div>
        )}

        {activeQuiz && (
          <Card className="p-4 sm:p-5 space-y-4 border-indigo-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-black text-slate-900 min-w-0 break-words">{activeQuiz.title}</h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => setActiveQuiz(null)}
              >
                Tutup
              </Button>
            </div>
            {quizResult ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start sm:items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                <p className="font-bold text-emerald-900 min-w-0 break-words">
                  Nilai Kamu: {quizResult.score} ({quizResult.correctCount}/{quizResult.totalQuestions} benar)
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeQuiz.questions.map((q, qIdx) => (
                  <div key={q.id} className="p-3 sm:p-4 rounded-2xl bg-slate-50 space-y-2.5">
                    <p className="font-bold text-sm text-slate-900 break-words">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => {
                            const next = [...answers];
                            next[qIdx] = oIdx;
                            setAnswers(next);
                          }}
                          className={`px-3 py-2.5 rounded-xl border text-left text-sm font-semibold transition-colors cursor-pointer break-words ${
                            answers[qIdx] === oIdx
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  className="w-full sm:w-auto"
                  onClick={handleSubmitQuiz}
                >
                  Kirim Jawaban Kuis
                </Button>
              </div>
            )}
          </Card>
        )}

        <section className="space-y-3">
          <h2 className="font-black text-slate-900 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Kuis Tersedia ({quizzes.length})</span>
          </h2>
          {quizzes.length === 0 ? (
            <Card className="p-4 sm:p-5 text-sm text-slate-500">Belum ada kuis aktif.</Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quizzes.map((q) => (
                <Card
                  key={q.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 break-words">{q.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{q._count?.questions ?? 0} soal</p>
                  </div>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    className="w-full sm:w-auto shrink-0"
                    onClick={() => handleOpenQuiz(q.id)}
                  >
                    Kerjakan
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="font-black text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600 shrink-0" />
            <span>Materi Belajar Tersedia ({materials.length})</span>
          </h2>

          {materials.length === 0 ? (
            <Card className="p-4 sm:p-6 text-sm text-slate-500">
              Belum ada materi belajar yang dipublikasikan untuk sekolah Anda.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {materials.map((m) => (
                <Card key={m.id} className="p-4 sm:p-5 space-y-1.5 min-w-0">
                  <p className="text-xs font-bold uppercase text-indigo-600 break-words">
                    {m.subject?.name || m.type}
                  </p>
                  <h3 className="font-bold text-slate-900 break-words">{m.title}</h3>
                  {m.description && (
                    <p className="text-sm text-slate-600 break-words">{m.description}</p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
