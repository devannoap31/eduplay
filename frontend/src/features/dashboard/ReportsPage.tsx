import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  Calendar,
  CalendarClock,
  Gamepad2,
  Hash,
  RefreshCw,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { ReportFilterSelect } from '../reports/ReportFilterSelect';
import {
  formatDurationCompact,
  formatGameDetailText,
  formatIndoDateOnly,
  formatScoreTimeOnly,
  GameScoreDetails,
  getInitials,
} from '../reports/report-helpers';

type OverviewPeriod = 'latest_day' | '7d' | '30d';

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
  enabledGamesCount?: number;
  totalGameSessions: number;
  totalGameScores?: number;
  averageGameScore: number;
  latestActivityDate?: string | null;
  gameBreakdown?: GameBreakdownItem[];
}

interface GameScoreStudent {
  id: string;
  fullName: string;
  nickname: string | null;
  studentNumber: string | null;
  class: { id: string; name: string; level: string } | null;
}

interface GameScoreItem {
  id: string;
  score: number;
  accuracy: number | null;
  durationSec: number | null;
  details: GameScoreDetails | null;
  createdAt: string;
  student: GameScoreStudent | null;
  session: {
    id: string;
    mode: string;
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

const PERIOD_OPTIONS: Array<{ key: OverviewPeriod; label: string }> = [
  { key: 'latest_day', label: 'Hari Terakhir' },
  { key: '7d', label: '7 Hari' },
  { key: '30d', label: '1 Bulan' },
];

export const ReportsPage: React.FC = () => {
  const navigate = useNavigate();

  const [period, setPeriod] = useState<OverviewPeriod>('latest_day');
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [games, setGames] = useState<GameOption[]>([]);
  const [scores, setScores] = useState<GameScoreItem[]>([]);
  const [selectedGameSlug, setSelectedGameSlug] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [loadingScores, setLoadingScores] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [popupStudent, setPopupStudent] = useState<GameScoreStudent | null>(null);

  const loadData = useCallback(async () => {
    setLoadingScores(true);
    setError(null);
    try {
      const [reportSummary, studentList, gameList, scoreList] = await Promise.all([
        apiClient.get('/reports/summary', { params: { period } }) as Promise<ReportSummary>,
        apiClient.get('/students') as Promise<StudentItem[]>,
        apiClient.get('/games') as Promise<GameOption[]>,
        apiClient.get('/reports/game-scores', {
          params: {
            period,
            ...(selectedGameSlug ? { gameSlug: selectedGameSlug } : {}),
            ...(selectedStudentId ? { studentId: selectedStudentId } : {}),
            limit: 200,
          },
        }) as Promise<GameScoreItem[]>,
      ]);
      setSummary(reportSummary);
      setStudents(studentList);
      setGames(gameList);
      setScores(Array.isArray(scoreList) ? scoreList : []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat laporan Game Center'));
    } finally {
      setLoadingScores(false);
    }
  }, [period, selectedGameSlug, selectedStudentId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!popupStudent) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopupStudent(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [popupStudent]);

  const breakdown = summary?.gameBreakdown ?? [];
  const periodPillText =
    period === 'latest_day'
      ? summary?.latestActivityDate
        ? formatIndoDateOnly(summary.latestActivityDate)
        : 'Belum ada aktivitas'
      : period === '7d'
        ? '7 Hari Terakhir'
        : '1 Bulan Terakhir';

  return (
    <div className="space-y-4">
      {/* Header: Tetap "Laporan & Observasi Siswa" */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-600 shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-[#0284c7]" />
            <span>{periodPillText}</span>
          </div>
          <h1 className="text-2xl sm:text-[32px] font-extrabold tracking-tight text-slate-900 mt-2 leading-tight">
            Laporan &amp; Observasi <span className="text-[#0369a1]">Siswa</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-full bg-white border border-[#cfe0ec] p-1 shadow-xs">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setPeriod(opt.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  period === opt.key
                    ? 'bg-[#0e465a] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void loadData()}
            aria-label="Muat ulang laporan"
            className="p-2.5 rounded-full bg-white border border-[#cfe0ec] text-[#0e465a] hover:bg-[#e5f1f8] transition cursor-pointer shadow-xs"
          >
            <RefreshCw className={`w-4 h-4 ${loadingScores ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* RINGKASAN 4 Card: Latar soft ocean agar kontras dengan widget putih di bawah */}
      <div className="rounded-[26px] bg-gradient-to-br from-[#dfeef7] via-[#e6f3fa] to-[#deedf6] border border-[#c2dceb] p-4 shadow-[0_10px_28px_-12px_rgba(14,70,90,0.14)] space-y-2.5">
        <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#0e465a]/75 px-0.5">
          RINGKASAN
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Card 1: Siswa Aktif — Hero Card paling menarik + tombol pill cerah */}
          <Link
            to="/dashboard/reports/students"
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0e465a] via-[#13607d] to-[#0284c7] p-4 text-white shadow-[0_14px_28px_-8px_rgba(14,70,90,0.5)] transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_32px_-8px_rgba(2,132,199,0.55)] focus:outline-none focus:ring-2 focus:ring-[#0284c7]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 -right-6 h-24 w-24 rounded-full bg-white/12 blur-xs"
            />
            <div className="relative flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-sky-100">
                  SISWA AKTIF
                </p>
                <p className="text-3xl font-extrabold text-white mt-1 leading-none">
                  {summary?.activeStudents ?? 0}
                </p>
              </div>
              <span className="p-2 rounded-xl bg-white/18 text-white backdrop-blur-xs">
                <Users className="w-4 h-4" />
              </span>
            </div>
            <div className="relative mt-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-extrabold text-[#0e465a] shadow-sm group-hover:bg-sky-50 transition-colors">
                <span>Lihat Tracking Siswa</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>

          {/* Card 2: Total Games-Center Aktif */}
          <div className="rounded-2xl bg-white border border-sky-200/80 p-4 shadow-[0_8px_22px_-8px_rgba(2,132,199,0.18)] flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  GAMES-CENTER AKTIF
                </p>
                <p className="text-3xl font-extrabold text-slate-900 mt-1 leading-none">
                  {summary?.enabledGamesCount ?? 0}
                </p>
              </div>
              <span className="p-2 rounded-xl bg-sky-100 text-sky-700">
                <Gamepad2 className="w-4 h-4" />
              </span>
            </div>
            <p className="text-[11px] font-semibold text-slate-500 mt-3 truncate">
              Tersedia di Game Center
            </p>
          </div>

          {/* Card 3: Sesi Game Center */}
          <div className="rounded-2xl bg-white border border-emerald-200/80 p-4 shadow-[0_8px_22px_-8px_rgba(16,185,129,0.18)] flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  SESI GAME CENTER
                </p>
                <p className="text-3xl font-extrabold text-emerald-700 mt-1 leading-none">
                  {summary?.totalGameSessions ?? 0}
                </p>
              </div>
              <span className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                <CalendarClock className="w-4 h-4" />
              </span>
            </div>
            <p className="text-[11px] font-semibold text-slate-500 mt-3 truncate">
              {periodPillText}
            </p>
          </div>

          {/* Card 4: Rata-rata Skor Game */}
          <div className="rounded-2xl bg-white border border-indigo-200/80 p-4 shadow-[0_8px_22px_-8px_rgba(79,70,229,0.18)] flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  RATA-RATA SKOR
                </p>
                <p className="text-3xl font-extrabold text-indigo-700 mt-1 leading-none">
                  {summary?.averageGameScore ?? 0}
                </p>
              </div>
              <span className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                <Award className="w-4 h-4" />
              </span>
            </div>
            <p className="text-[11px] font-semibold text-slate-500 mt-3 truncate">
              Dari {summary?.totalGameScores ?? 0} skor tercatat
            </p>
          </div>
        </div>
      </div>

      {/* Widget 1 (ATAS): Ringkasan per Game — Lebar Penuh */}
      <div className="rounded-[24px] bg-white border border-[#d6e4ee] p-4 sm:p-5 shadow-[0_10px_28px_-12px_rgba(14,70,90,0.12)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-sky-100 text-[#0e465a]">
              <Gamepad2 className="w-4 h-4 shrink-0" />
            </span>
            <span>Ringkasan per Game</span>
          </h2>
          {selectedGameSlug && (
            <button
              type="button"
              onClick={() => setSelectedGameSlug('')}
              className="text-xs font-bold text-[#0e465a] hover:underline cursor-pointer"
            >
              Tampilkan Semua Game
            </button>
          )}
        </div>

        {breakdown.length === 0 ? (
          <div className="rounded-2xl bg-[#f5f9fc] p-6 text-center text-xs font-semibold text-slate-500">
            Belum ada aktivitas bermain pada periode ini.
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-3 max-h-[240px] overflow-y-auto pr-1">
            {breakdown.map((item) => {
              const active = selectedGameSlug === item.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() =>
                    setSelectedGameSlug((prev) => (prev === item.slug ? '' : item.slug))
                  }
                  className={`w-full sm:w-[calc(50%-0.375rem)] lg:w-[calc(33.333%-0.5rem)] text-left rounded-2xl px-4 py-3 transition cursor-pointer border ${
                    active
                      ? 'bg-[#0e465a] text-white border-[#0e465a] shadow-md'
                      : 'bg-[#f6fafd] border-[#d9e7f1] text-slate-900 hover:border-[#7eb9da]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-extrabold text-sm truncate">{item.title}</p>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                        active ? 'bg-white/20 text-white' : 'bg-white text-[#0e465a] border border-[#cde0ee]'
                      }`}
                    >
                      {item.category}
                    </span>
                  </div>
                  <div
                    className={`mt-2 flex items-center justify-between text-xs font-semibold ${
                      active ? 'text-sky-100' : 'text-slate-500'
                    }`}
                  >
                    <span>
                      {item.scoresCount} skor, {item.sessionsCount} sesi
                    </span>
                    <span className={`font-extrabold ${active ? 'text-white' : 'text-[#0e465a]'}`}>
                      Rata-rata {item.averageScore}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Widget 2 (BAWAH): Riwayat Skor Game Center — Lebar Penuh dengan Scroll Internal */}
      <div className="rounded-[24px] bg-white border border-[#d6e4ee] p-4 sm:p-5 shadow-[0_10px_28px_-12px_rgba(14,70,90,0.12)] flex flex-col">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100 shrink-0">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-indigo-100 text-indigo-700">
                <BarChart3 className="w-4 h-4 shrink-0" />
              </span>
              <span>Riwayat Skor Game Center</span>
            </h2>
            <p className="text-[11px] font-medium text-slate-500 mt-0.5">
              Klik nama anak untuk melihat profil &amp; detail laporan
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <ReportFilterSelect
              value={selectedGameSlug}
              onChange={setSelectedGameSlug}
              options={games.map((g) => ({ value: g.slug, label: g.title }))}
              allLabel="Semua Game"
              ariaLabel="Filter game"
              icon={<Gamepad2 className="w-3.5 h-3.5" />}
              className="min-w-[175px]"
            />
            <ReportFilterSelect
              value={selectedStudentId}
              onChange={setSelectedStudentId}
              options={students.map((s) => ({ value: s.id, label: s.fullName }))}
              allLabel="Semua Siswa"
              ariaLabel="Filter siswa"
              searchable
              searchPlaceholder="Ketik nama siswa..."
              icon={<Users className="w-3.5 h-3.5" />}
              className="min-w-[195px]"
            />
          </div>
        </div>

        <div className="mt-2 max-h-[380px] overflow-y-auto overflow-x-auto pr-1">
          {loadingScores ? (
            <p className="text-xs font-semibold text-slate-500 py-10 text-center">
              Memuat riwayat...
            </p>
          ) : scores.length === 0 ? (
            <p className="text-xs font-semibold text-slate-500 py-10 text-center">
              Belum ada riwayat skor pada periode ini.
            </p>
          ) : (
            <table className="w-full text-left text-sm min-w-[700px]">
              <thead className="sticky top-0 bg-white z-10">
                <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-400 font-extrabold">
                  <th className="py-2.5 pr-3">Siswa</th>
                  <th className="py-2.5 px-3">Game</th>
                  <th className="py-2.5 px-3">Detail</th>
                  <th className="py-2.5 px-3 text-right">Skor</th>
                  <th className="py-2.5 px-3 text-right">Akurasi</th>
                  <th className="py-2.5 px-3 text-right">Durasi</th>
                  <th className="py-2.5 pl-3 text-right">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scores.map((row) => {
                  const detailLabel = formatGameDetailText(row.session.game.slug, row.details);
                  return (
                    <tr
                      key={row.id}
                      className="odd:bg-white even:bg-[#f3f8fc] hover:bg-[#e6f2fa] transition-colors"
                    >
                      <td className="py-2.5 pr-3">
                        {row.student ? (
                          <button
                            type="button"
                            onClick={() => setPopupStudent(row.student)}
                            className="text-left group cursor-pointer focus:outline-none"
                          >
                            <p className="font-bold text-xs sm:text-sm text-slate-900 group-hover:text-[#0e6b8a] group-hover:underline">
                              {row.student.fullName}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {row.student.class?.name ?? '-'}
                            </p>
                          </button>
                        ) : (
                          <p className="font-bold text-xs text-slate-500">Siswa</p>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <Badge variant="info">{row.session.game.title}</Badge>
                      </td>
                      <td className="py-2.5 px-3 text-xs font-semibold text-[#0e465a]">
                        {detailLabel}
                      </td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-[#0e465a]">
                        {row.score}
                      </td>
                      <td className="py-2.5 px-3 text-right text-xs font-bold text-emerald-700">
                        {row.accuracy !== null ? `${Math.round(row.accuracy)}%` : '-'}
                      </td>
                      <td className="py-2.5 px-3 text-right text-xs font-medium text-slate-500">
                        {formatDurationCompact(row.durationSec)}
                      </td>
                      <td className="py-2.5 pl-3 text-right text-[11px] text-slate-500 whitespace-nowrap">
                        {formatScoreTimeOnly(row.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Pop-up Profil Singkat Siswa */}
      {popupStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Profil Singkat Siswa"
          onClick={() => setPopupStudent(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[28px] bg-white border border-[#d6e4ee] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#e5f1f8] border-b border-[#cde0ee] flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0e465a] to-[#0284c7] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                  {getInitials(popupStudent.nickname || popupStudent.fullName)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-slate-900 truncate">
                    {popupStudent.fullName}
                  </h3>
                  <p className="text-[11px] font-semibold text-[#0e6b8a]">
                    {popupStudent.class?.name ?? 'TK'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPopupStudent(null)}
                aria-label="Tutup pop-up profil"
                className="p-1.5 rounded-full text-slate-500 hover:bg-white/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <dl className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-[#f7fafc] px-4 text-xs">
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <dt className="font-bold text-slate-500 flex items-center gap-1">
                    <UserRound className="w-3.5 h-3.5" />
                    <span>Panggilan</span>
                  </dt>
                  <dd className="font-bold text-slate-800">{popupStudent.nickname || '-'}</dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <dt className="font-bold text-slate-500 flex items-center gap-1">
                    <Hash className="w-3.5 h-3.5" />
                    <span>No. Absen</span>
                  </dt>
                  <dd className="font-mono font-bold text-slate-800">
                    {popupStudent.studentNumber || '-'}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPopupStudent(null)}
                  className="rounded-full"
                >
                  Tutup
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    const targetId = popupStudent.id;
                    setPopupStudent(null);
                    navigate(`/dashboard/reports/students/${targetId}`);
                  }}
                  className="rounded-full bg-[#0e465a] hover:bg-[#093545] text-white text-xs font-bold px-4 py-2 inline-flex items-center gap-1.5 cursor-pointer transition"
                >
                  <span>Lihat Detail Laporan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
