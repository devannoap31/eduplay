import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Gamepad2,
  MessageSquarePlus,
  Plus,
  RefreshCw,
  Star,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';

interface GameBreakdownItem {
  gameId: string;
  slug: string;
  title: string;
  category: string;
  sessionsCount: number;
  scoresCount: number;
  averageScore: number;
}

interface ReportSummary {
  activeStudents: number;
  totalGameSessions: number;
  totalGameScores?: number;
  averageGameScore: number;
  totalQuizzes: number;
  totalQuizAttempts: number;
  averageQuizScore: number;
  gameBreakdown?: GameBreakdownItem[];
}

interface GameScoreDetails {
  level?: number;
  stars?: number;
  bestStars?: number;
  attempts?: number;
  gameType?: string;
  playMode?: string;
}

interface GameScoreItem {
  id: string;
  score: number;
  accuracy: number | null;
  durationSec: number | null;
  details: GameScoreDetails | null;
  createdAt: string;
  student: {
    id: string;
    fullName: string;
    nickname: string | null;
    studentNumber: string | null;
    class: { id: string; name: string; level: string } | null;
  } | null;
  session: {
    id: string;
    mode: string;
    status: string;
    startedAt: string | null;
    endedAt: string | null;
    game: { slug: string; title: string; category: string };
  };
}

interface StudentItem {
  id: string;
  fullName: string;
}

interface GameOption {
  slug: string;
  title: string;
}

function formatGameTypeLabel(details: GameScoreDetails | null): string | null {
  if (!details?.gameType) return null;
  if (details.gameType === 'sort') return 'Urutkan Angka';
  if (details.gameType === 'missing') return 'Angka Hilang';
  return details.gameType;
}

function formatScoreTime(iso: string): string {
  return new Date(iso).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ReportsPage: React.FC = () => {
  const { user } = useAuthStore();
  const isRoot = Boolean(user?.roles.includes('ROOT'));
  const isTkSchool = Boolean(!isRoot && user?.schoolContext?.schoolStage === 'TK');

  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [games, setGames] = useState<GameOption[]>([]);
  const [scores, setScores] = useState<GameScoreItem[]>([]);
  const [selectedGameSlug, setSelectedGameSlug] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [loadingScores, setLoadingScores] = useState(true);

  const [obsStudentId, setObsStudentId] = useState('');
  const [obsNote, setObsNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadSummaryAndRefs = useCallback(async () => {
    try {
      setError(null);
      const [reportSummary, studentList, gameList] = await Promise.all([
        apiClient.get('/reports/summary') as Promise<ReportSummary>,
        apiClient.get('/students') as Promise<StudentItem[]>,
        apiClient.get('/games') as Promise<GameOption[]>,
      ]);
      setSummary(reportSummary);
      setStudents(studentList);
      setGames(gameList);
      setObsStudentId((prev) => prev || studentList[0]?.id || '');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat laporan dan data siswa'));
    }
  }, []);

  const loadGameScores = useCallback(async () => {
    setLoadingScores(true);
    try {
      const list = (await apiClient.get('/reports/game-scores', {
        params: {
          ...(selectedGameSlug ? { gameSlug: selectedGameSlug } : {}),
          ...(selectedStudentId ? { studentId: selectedStudentId } : {}),
          limit: 50,
        },
      })) as GameScoreItem[];
      setScores(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat riwayat skor Game Center'));
    } finally {
      setLoadingScores(false);
    }
  }, [selectedGameSlug, selectedStudentId]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiClient.get('/reports/summary') as Promise<ReportSummary>,
      apiClient.get('/students') as Promise<StudentItem[]>,
      apiClient.get('/games') as Promise<GameOption[]>,
    ])
      .then(([reportSummary, studentList, gameList]) => {
        if (!active) return;
        setSummary(reportSummary);
        setStudents(studentList);
        setGames(gameList);
        setObsStudentId((prev) => prev || studentList[0]?.id || '');
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Gagal memuat laporan dan data siswa'));
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    (apiClient.get('/reports/game-scores', {
      params: {
        ...(selectedGameSlug ? { gameSlug: selectedGameSlug } : {}),
        ...(selectedStudentId ? { studentId: selectedStudentId } : {}),
        limit: 50,
      },
    }) as Promise<GameScoreItem[]>)
      .then((list) => {
        if (!active) return;
        setScores(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Gagal memuat riwayat skor Game Center'));
      })
      .finally(() => {
        if (active) setLoadingScores(false);
      });
    return () => {
      active = false;
    };
  }, [selectedGameSlug, selectedStudentId]);

  const handleRefresh = () => {
    void loadSummaryAndRefs();
    void loadGameScores();
  };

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

  const breakdown = summary?.gameBreakdown ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleRefresh}
          className="gap-1.5 self-start sm:self-center"
        >
          <RefreshCw className={`w-4 h-4 ${loadingScores ? 'animate-spin' : ''}`} />
          <span>Muat Ulang</span>
        </Button>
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

      {/* Ringkasan per Game */}
      {breakdown.length > 0 && (
        <Card className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-indigo-600 shrink-0" />
              <span>Ringkasan per Game</span>
            </h2>
            {selectedGameSlug && (
              <button
                type="button"
                onClick={() => setSelectedGameSlug('')}
                className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
              >
                Tampilkan Semua Game
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {breakdown.map((item) => {
              const active = selectedGameSlug === item.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() =>
                    setSelectedGameSlug((prev) => (prev === item.slug ? '' : item.slug))
                  }
                  className={`text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                    active
                      ? 'bg-indigo-50 border-indigo-400 ring-2 ring-indigo-200'
                      : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-black text-sm text-slate-900 truncate">{item.title}</p>
                    <Badge variant="info" className="shrink-0">
                      {item.category}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>
                      {item.scoresCount} skor • {item.sessionsCount} sesi
                    </span>
                    <span className="font-black text-indigo-700">
                      Rata-rata {item.averageScore}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {/* Riwayat Skor Game Center */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600 shrink-0" />
            <span>Riwayat Skor Game Center</span>
          </h2>
          <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
            <select
              value={selectedGameSlug}
              onChange={(e) => setSelectedGameSlug(e.target.value)}
              aria-label="Filter game"
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold bg-white min-w-[180px]"
            >
              <option value="">Semua Game</option>
              {games.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.title}
                </option>
              ))}
            </select>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              aria-label="Filter siswa"
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold bg-white min-w-[180px]"
            >
              <option value="">Semua Siswa</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loadingScores ? (
          <p className="text-sm text-slate-500 py-4 text-center font-semibold">
            Memuat riwayat skor game...
          </p>
        ) : scores.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            Belum ada skor Game Center yang sesuai dengan filter ini.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3 font-extrabold">Siswa</th>
                  <th className="py-2.5 px-3 font-extrabold">Game</th>
                  <th className="py-2.5 px-3 font-extrabold">Detail</th>
                  <th className="py-2.5 px-3 font-extrabold text-right">Skor</th>
                  <th className="py-2.5 px-3 font-extrabold text-right">Akurasi</th>
                  <th className="py-2.5 px-3 font-extrabold text-right">Durasi</th>
                  <th className="py-2.5 pl-3 font-extrabold text-right">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scores.map((row) => {
                  const gameTypeLabel = formatGameTypeLabel(row.details);
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/80">
                      <td className="py-3 pr-3">
                        <p className="font-bold text-slate-900">
                          {row.student?.fullName ?? 'Siswa'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {row.student?.class?.name ?? '-'}
                          {row.student?.nickname ? ` • ${row.student.nickname}` : ''}
                        </p>
                      </td>
                      <td className="py-3 px-3">
                        <Badge variant="primary">{row.session.game.title}</Badge>
                        {gameTypeLabel && (
                          <p className="text-xs text-slate-500 mt-1">{gameTypeLabel}</p>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {row.details?.level ? (
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                            <span>Lv. {row.details.level}</span>
                            {typeof row.details.stars === 'number' && (
                              <span className="inline-flex items-center gap-0.5 text-amber-600">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                                {row.details.stars}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-black text-indigo-700">
                        {row.score}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-slate-700">
                        {row.accuracy !== null ? `${Math.round(row.accuracy)}%` : '-'}
                      </td>
                      <td className="py-3 px-3 text-right text-xs font-semibold text-slate-600">
                        {row.durationSec !== null ? `${row.durationSec} dtk` : '-'}
                      </td>
                      <td className="py-3 pl-3 text-right text-xs text-slate-500 whitespace-nowrap">
                        {formatScoreTime(row.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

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
