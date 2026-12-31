import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  CheckCircle2,
  Gamepad2,
  GraduationCap,
  Layers,
  MessageSquarePlus,
  Plus,
  Printer,
  Target,
} from 'lucide-react';
import { getAssetUrl } from '@/utils/asset.util';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ReportCalendarWidget } from './ReportCalendarWidget';
import { ReportFilterSelect } from './ReportFilterSelect';
import {
  formatDurationCompact,
  formatGameDetailText,
  formatIndoDateOnly,
  formatScoreTimeOnly,
  StudentReportData,
} from './report-helpers';

export type StudentCalendarMode = 'all' | '7d' | 'single' | 'range';

interface StudentReportViewProps {
  viewerRole: 'teacher' | 'parent';
  report: StudentReportData | null;
  loading: boolean;
  error: string | null;
  calendarMode: StudentCalendarMode;
  singleDate: string;
  startDate: string;
  endDate: string;
  onSelectPreset: (mode: 'all' | '7d') => void;
  onChangeSingleDate: (date: string) => void;
  onChangeRange: (start: string, end: string) => void;
  onBack?: () => void;
  backLabel?: string;
  onCreateObservation?: (payload: { category: string; note: string }) => Promise<void>;
  headerExtra?: React.ReactNode;
}

const OBSERVATION_CATEGORIES = [
  'Perkembangan Umum',
  'Belajar Menulis',
  'Berhitung & Logika',
  'Bahasa & Kosakata',
  'Motorik & Fokus',
];

export const StudentReportView: React.FC<StudentReportViewProps> = ({
  viewerRole,
  report,
  loading,
  error,
  calendarMode,
  singleDate,
  startDate,
  endDate,
  onSelectPreset,
  onChangeSingleDate,
  onChangeRange,
  onBack,
  backLabel = 'Kembali',
  onCreateObservation,
  headerExtra,
}) => {
  const [selectedGameSlug, setSelectedGameSlug] = useState('');
  const [obsCategory, setObsCategory] = useState(OBSERVATION_CATEGORIES[0]);
  const [obsNote, setObsNote] = useState('');
  const [obsSaving, setObsSaving] = useState(false);
  const [obsFeedback, setObsFeedback] = useState<string | null>(null);
  const [obsError, setObsError] = useState<string | null>(null);

  const logoUrl = getAssetUrl('branding/logo/eduplay-logo.svg');

  const breakdown = useMemo(() => report?.gameBreakdown ?? [], [report?.gameBreakdown]);

  useEffect(() => {
    if (selectedGameSlug && !breakdown.some((b) => b.slug === selectedGameSlug)) {
      setSelectedGameSlug('');
    }
  }, [breakdown, selectedGameSlug]);

  const filteredScores = useMemo(() => {
    const scores = report?.gameScores ?? [];
    if (!selectedGameSlug) return scores;
    return scores.filter((row) => row.session?.game?.slug === selectedGameSlug);
  }, [report?.gameScores, selectedGameSlug]);

  const handleSubmitObservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCreateObservation || !obsNote.trim()) return;
    setObsSaving(true);
    setObsError(null);
    setObsFeedback(null);
    try {
      await onCreateObservation({
        category: obsCategory,
        note: obsNote.trim(),
      });
      setObsNote('');
      setObsFeedback('Catatan observasi tersimpan.');
    } catch (err) {
      setObsError(err instanceof Error ? err.message : 'Gagal menyimpan catatan');
    } finally {
      setObsSaving(false);
    }
  };

  const displayedObservations = report?.observations ?? [];
  const gw = report?.guidedWritingProgress;
  const student = report?.student;

  const avgScore = report?.summary.averageScore ?? 0;
  const avgAccuracy = report?.summary.averageAccuracy;
  const scoreMeterPct = Math.max(0, Math.min(100, avgScore));

  return (
    <>
      {/* =========================================================
          TAMPILAN LAYAR (Bento Editorial TIRTANUSA — Guru & Wali)
         ========================================================= */}
      <div className="print:hidden space-y-5">
        {(onBack || headerExtra) && (
          <div className="flex flex-wrap items-center gap-2">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:border-sky-400 hover:text-[#0e465a] transition cursor-pointer shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{backLabel}</span>
              </button>
            )}
            {headerExtra}
          </div>
        )}

        {error && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_336px] gap-5 items-start">
          {/* KOLOM UTAMA KIRI */}
          <div className="space-y-4 min-w-0">
            {/* Header Bersih: Nama & Badge Kelas Menarik + Tombol Cetak PDF */}
            <div className="flex flex-wrap items-center justify-between gap-3.5">
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-[30px] font-extrabold tracking-tight text-slate-900 leading-tight truncate">
                  Laporan,{' '}
                  <span className="text-[#0369a1]">{student?.fullName ?? 'Memuat...'}</span>
                </h1>
                {student?.class?.name && (
                  <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#e1eff9] to-[#eef7fc] border border-[#bedcef] px-3 py-1 text-xs font-extrabold text-[#0e465a] shadow-2xs">
                    <GraduationCap className="w-3.5 h-3.5 text-[#0284c7] shrink-0" />
                    <span>{student.class.name}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                disabled={!report || loading}
                className="rounded-full bg-[#0e465a] hover:bg-[#093545] disabled:opacity-50 text-white text-xs font-bold px-4 py-2.5 inline-flex items-center gap-2 transition cursor-pointer shrink-0 shadow-[0_10px_22px_-8px_rgba(14,70,90,0.45)]"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak PDF</span>
              </button>
            </div>

            {/* RINGKASAN PERKEMBANGAN — Desain Rapi & Presisi Tanpa Teks Terpotong */}
            <div className="rounded-[24px] bg-gradient-to-br from-[#dfeef7] via-[#e7f4fb] to-[#dcecf6] border border-[#c2dceb] p-3.5 sm:p-4 shadow-[0_10px_26px_-14px_rgba(14,70,90,0.16)] space-y-2.5">
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#0e465a]/75 px-0.5">
                RINGKASAN PERKEMBANGAN
              </p>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
                {/* Spotlight Utama: Rata-rata Skor + Meter Bar */}
                <div className="lg:col-span-5 relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#0e465a] via-[#13607d] to-[#0284c7] p-4 text-white shadow-[0_12px_24px_-10px_rgba(14,70,90,0.48)] flex flex-col justify-between">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-white/12 blur-xs"
                  />
                  <div className="relative flex items-center justify-between gap-2.5">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-widest text-sky-100">
                        RATA-RATA SKOR
                      </p>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-2xl sm:text-3xl font-black tracking-tight leading-none">
                          {loading ? '-' : avgScore}
                        </span>
                        <span className="text-xs font-bold text-sky-200">/ 100</span>
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white/18 border border-white/25 flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4 text-white" />
                    </div>
                  </div>

                  <div className="relative mt-3">
                    <div className="h-1.5 rounded-full bg-white/20 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-300 via-emerald-300 to-white transition-all duration-500"
                        style={{ width: `${loading ? 0 : scoreMeterPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Segmented Metric Deck: 3 Metrik Kompak Tanpa Teks Bawah */}
                <div className="lg:col-span-7 rounded-[20px] bg-white border border-[#cde0ee] shadow-[0_8px_20px_-10px_rgba(14,70,90,0.12)] grid grid-cols-3 divide-x divide-[#e6f0f7]">
                  <div className="p-3 sm:p-3.5 flex flex-col items-center justify-center text-center gap-1.5">
                    <div className="w-9 h-9 rounded-full bg-sky-100 text-[#0284c7] flex items-center justify-center shrink-0">
                      <Layers className="w-4 h-4" />
                    </div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      TOTAL SESI
                    </p>
                    <p className="text-xl sm:text-2xl font-black text-slate-900 leading-none">
                      {loading ? '-' : (report?.summary.totalSessions ?? 0)}
                    </p>
                  </div>

                  <div className="p-3 sm:p-3.5 flex flex-col items-center justify-center text-center gap-1.5">
                    <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                      <Gamepad2 className="w-4 h-4" />
                    </div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      TOTAL MAIN
                    </p>
                    <p className="text-xl sm:text-2xl font-black text-slate-900 leading-none">
                      {loading ? '-' : (report?.summary.totalScores ?? 0)}
                    </p>
                  </div>

                  <div className="p-3 sm:p-3.5 flex flex-col items-center justify-center text-center gap-1.5">
                    <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <Target className="w-4 h-4" />
                    </div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      AKURASI
                    </p>
                    <p className="text-xl sm:text-2xl font-black text-emerald-700 leading-none">
                      {loading
                        ? '-'
                        : avgAccuracy !== null && avgAccuracy !== undefined
                          ? `${Math.round(avgAccuracy)}%`
                          : '-'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Rangkuman per Game — Sama Persis dengan Halaman Depan Laporan (Bisa Diklik untuk Filter) */}
            <div className="rounded-[24px] bg-white border border-[#d6e4ee] p-5 shadow-[0_10px_28px_-12px_rgba(14,70,90,0.12)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <span className="p-1.5 rounded-xl bg-sky-100 text-[#0e465a]">
                    <Gamepad2 className="w-4 h-4 shrink-0" />
                  </span>
                  <span>Rangkuman per Game</span>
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

              {loading ? (
                <p className="text-xs font-semibold text-slate-500 py-6 text-center">
                  Memuat rangkuman...
                </p>
              ) : breakdown.length === 0 ? (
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
                        className={`w-full sm:w-[calc(50%-0.375rem)] 2xl:w-[calc(33.333%-0.5rem)] text-left rounded-2xl px-4 py-3 transition cursor-pointer border ${
                          active
                            ? 'bg-[#0e465a] text-white border-[#0e465a] shadow-md'
                            : 'bg-[#f6fafd] border-[#d9e7f1] text-slate-900 hover:border-[#7eb9da]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-extrabold text-sm truncate">{item.title}</p>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                              active
                                ? 'bg-white/20 text-white'
                                : 'bg-white text-[#0e465a] border border-[#cde0ee]'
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
                            {item.playCount} kali main
                            {item.averageAccuracy !== null
                              ? `, ${Math.round(item.averageAccuracy)}%`
                              : ''}
                          </span>
                          <span
                            className={`font-extrabold ${active ? 'text-white' : 'text-[#0e465a]'}`}
                          >
                            Rata-rata {item.averageScore}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Riwayat Skor Game Center — Kolom & Konten Selaras Halaman Depan Laporan */}
            <div className="rounded-[24px] bg-white border border-[#d6e4ee] p-5 shadow-[0_10px_28px_-12px_rgba(14,70,90,0.12)] flex flex-col">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100 shrink-0">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <span className="p-1.5 rounded-xl bg-indigo-100 text-indigo-700">
                      <BarChart3 className="w-4 h-4 shrink-0" />
                    </span>
                    <span>Riwayat Skor Game Center</span>
                  </h2>
                  <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                    Klik kartu game di atas untuk menyaring riwayat
                  </p>
                </div>

                {breakdown.length > 0 && (
                  <ReportFilterSelect
                    value={selectedGameSlug}
                    onChange={setSelectedGameSlug}
                    options={breakdown.map((g) => ({ value: g.slug, label: g.title }))}
                    allLabel="Semua Game"
                    ariaLabel="Filter game"
                    icon={<Gamepad2 className="w-3.5 h-3.5" />}
                    className="min-w-[175px] shrink-0"
                  />
                )}
              </div>

              <div className="mt-2 max-h-[380px] overflow-y-auto overflow-x-auto pr-1">
                {loading ? (
                  <p className="text-xs font-semibold text-slate-500 py-10 text-center">
                    Memuat riwayat permainan...
                  </p>
                ) : filteredScores.length === 0 ? (
                  <p className="text-xs font-semibold text-slate-500 py-10 text-center">
                    Belum ada riwayat skor pada periode ini.
                  </p>
                ) : (
                  <table className="w-full text-left text-sm min-w-[620px]">
                    <thead className="sticky top-0 bg-white z-10">
                      <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-400 font-extrabold">
                        <th className="py-2.5 pr-3">Game</th>
                        <th className="py-2.5 px-3">Detail</th>
                        <th className="py-2.5 px-3 text-right">Skor</th>
                        <th className="py-2.5 px-3 text-right">Akurasi</th>
                        <th className="py-2.5 px-3 text-right">Durasi</th>
                        <th className="py-2.5 pl-3 text-right">Waktu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredScores.map((item) => {
                        const detailLabel = formatGameDetailText(
                          item.session?.game?.slug,
                          item.details,
                        );
                        return (
                          <tr
                            key={item.id}
                            className="odd:bg-white even:bg-[#f3f8fc] hover:bg-[#e6f2fa] transition-colors"
                          >
                            <td className="py-2.5 pr-3">
                              <Badge variant="info">
                                {item.session?.game?.title ?? 'Permainan'}
                              </Badge>
                            </td>
                            <td className="py-2.5 px-3 text-xs font-semibold text-[#0e465a]">
                              {detailLabel}
                            </td>
                            <td className="py-2.5 px-3 text-right font-extrabold text-[#0e465a]">
                              {item.score}
                            </td>
                            <td className="py-2.5 px-3 text-right text-xs font-bold text-emerald-700">
                              {item.accuracy !== null ? `${Math.round(item.accuracy)}%` : '-'}
                            </td>
                            <td className="py-2.5 px-3 text-right text-xs font-medium text-slate-500">
                              {formatDurationCompact(item.durationSec)}
                            </td>
                            <td className="py-2.5 pl-3 text-right text-[11px] text-slate-500 whitespace-nowrap">
                              {formatScoreTimeOnly(item.createdAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>

          {/* KOLOM KANAN: Kalender Bulanan + Catatan Observasi */}
          <aside className="space-y-4">
            <div className="rounded-[24px] bg-white border border-[#d2e2ed] p-4 shadow-[0_10px_28px_-12px_rgba(14,70,90,0.12)]">
              <ReportCalendarWidget
                calendarMode={calendarMode}
                singleDate={singleDate}
                startDate={startDate}
                endDate={endDate}
                activeDateKeys={report?.activeDateKeys}
                onSelectPreset={onSelectPreset}
                onChangeSingleDate={onChangeSingleDate}
                onChangeRange={onChangeRange}
              />
            </div>

            <div className="rounded-[24px] bg-[#fdf7f0] border border-[#ead9c6] p-4 shadow-[0_10px_28px_-12px_rgba(180,120,60,0.14)] flex flex-col max-h-[460px]">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#ead9c6] shrink-0">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <span className="p-1.5 rounded-xl bg-amber-100 text-amber-700">
                    <MessageSquarePlus className="w-4 h-4 shrink-0" />
                  </span>
                  <span>Catatan Observasi</span>
                </h2>
                <span className="text-xs font-extrabold text-amber-900 bg-white px-2.5 py-0.5 rounded-full border border-[#ead9c6]">
                  {displayedObservations.length}
                </span>
              </div>

              {viewerRole === 'teacher' && onCreateObservation && (
                <form
                  onSubmit={handleSubmitObservation}
                  className="pt-3 pb-3 border-b border-[#ead9c6] space-y-2.5 shrink-0"
                >
                  {obsError && (
                    <p className="text-[11px] font-semibold text-rose-700 bg-rose-50 px-2.5 py-1.5 rounded-lg">
                      {obsError}
                    </p>
                  )}
                  {obsFeedback && (
                    <p className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{obsFeedback}</span>
                    </p>
                  )}
                  <select
                    value={obsCategory}
                    onChange={(e) => setObsCategory(e.target.value)}
                    aria-label="Kategori observasi"
                    className="w-full px-3 py-2 rounded-xl border border-[#e2ceb7] bg-white text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-300"
                  >
                    {OBSERVATION_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <Input
                    required
                    placeholder="Tulis catatan untuk wali murid..."
                    value={obsNote}
                    onChange={(e) => setObsNote(e.target.value)}
                    className="text-xs py-2 bg-white border-[#e2ceb7]"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={obsSaving}
                    className="w-full justify-center gap-1.5 rounded-xl bg-[#0e465a] hover:bg-[#093545]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{obsSaving ? 'Menyimpan...' : 'Simpan Catatan'}</span>
                  </Button>
                </form>
              )}

              <div className="mt-3 flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-1">
                {loading ? (
                  <p className="text-xs font-semibold text-slate-500 py-6 text-center">
                    Memuat catatan...
                  </p>
                ) : displayedObservations.length === 0 ? (
                  <div className="rounded-2xl bg-white/90 border border-[#efe2d3] p-5 text-center text-xs font-semibold text-slate-500">
                    Belum ada catatan observasi pada periode ini.
                  </div>
                ) : (
                  displayedObservations.map((obs) => (
                    <div
                      key={obs.id}
                      className="rounded-2xl bg-white px-3.5 py-2.5 shadow-2xs border border-[#efe2d3]"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-amber-800">
                        <span>{obs.category}</span>
                        <span className="text-slate-400">{formatIndoDateOnly(obs.createdAt)}</span>
                      </div>
                      <p className="text-xs text-slate-800 mt-1 leading-relaxed break-words">
                        {obs.note}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* =========================================================
          LAYOUT CETAK PDF 1 HALAMAN A4 (Rangkuman + Observasi)
         ========================================================= */}
      {report && (
        <section className="hidden print:block text-slate-900 text-[11px] leading-snug">
          <div className="flex items-center justify-between border-b-2 border-[#0e465a] pb-2.5 mb-3">
            <div className="flex items-center gap-2.5">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo TIRTANUSA" className="w-10 h-10 object-contain" />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-[#0e465a] text-white flex items-center justify-center">
                  <GraduationCap className="w-6 h-6" />
                </div>
              )}
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#0e6b8a]">
                  TIRTANUSA | Laporan Perkembangan Siswa
                </p>
                <h1 className="text-base font-black text-slate-900">
                  {report.student.school?.name ?? 'TK Mitra TIRTANUSA'}
                </h1>
              </div>
            </div>
            <div className="text-right text-[10px] text-slate-600">
              <p className="font-bold text-slate-800">Periode Laporan</p>
              <p>{report.period.label}</p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 mb-3">
            <div className="col-span-2">
              <p className="text-[9px] uppercase font-bold text-slate-500">Nama Lengkap</p>
              <p className="text-xs font-black text-slate-900">{report.student.fullName}</p>
            </div>
            <div>
              <p className="text-[9px] uppercase font-bold text-slate-500">Kelas</p>
              <p className="text-xs font-bold text-slate-800">
                {report.student.class?.name ?? '-'}
              </p>
            </div>
            <div>
              <p className="text-[9px] uppercase font-bold text-slate-500">No Absen / Panggilan</p>
              <p className="text-xs font-bold text-slate-800">
                {report.student.studentNumber || '-'} / {report.student.nickname || '-'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 mb-3">
            <div className="rounded-xl border border-slate-300 px-3 py-2">
              <p className="text-[9px] uppercase font-bold text-slate-500">Total Sesi</p>
              <p className="text-sm font-black text-slate-900">{report.summary.totalSessions}</p>
            </div>
            <div className="rounded-xl border border-slate-300 px-3 py-2">
              <p className="text-[9px] uppercase font-bold text-slate-500">Total Permainan</p>
              <p className="text-sm font-black text-slate-900">{report.summary.totalScores}</p>
            </div>
            <div className="rounded-xl border border-slate-300 px-3 py-2">
              <p className="text-[9px] uppercase font-bold text-slate-500">Rata-rata Skor</p>
              <p className="text-sm font-black text-[#0e465a]">{report.summary.averageScore}</p>
            </div>
            <div className="rounded-xl border border-slate-300 px-3 py-2">
              <p className="text-[9px] uppercase font-bold text-slate-500">Rata-rata Akurasi</p>
              <p className="text-sm font-black text-emerald-700">
                {report.summary.averageAccuracy !== null
                  ? `${Math.round(report.summary.averageAccuracy)}%`
                  : '-'}
              </p>
            </div>
          </div>

          <div className="mb-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 mb-1.5">
              Rangkuman Perkembangan per Game
            </h2>
            {report.gameBreakdown.length === 0 ? (
              <p className="text-[11px] text-slate-500 border border-slate-200 rounded-lg p-2.5">
                Belum ada aktivitas Game Center pada periode ini.
              </p>
            ) : (
              <table className="w-full border-collapse border border-slate-300 text-[10px]">
                <thead>
                  <tr className="bg-slate-100 text-left">
                    <th className="border border-slate-300 px-2 py-1.5 font-extrabold">Nama Game</th>
                    <th className="border border-slate-300 px-2 py-1.5 font-extrabold">Kategori</th>
                    <th className="border border-slate-300 px-2 py-1.5 font-extrabold text-center">
                      Jumlah Main
                    </th>
                    <th className="border border-slate-300 px-2 py-1.5 font-extrabold text-right">
                      Rata-rata Skor
                    </th>
                    <th className="border border-slate-300 px-2 py-1.5 font-extrabold text-right">
                      Akurasi
                    </th>
                    <th className="border border-slate-300 px-2 py-1.5 font-extrabold">Capaian</th>
                  </tr>
                </thead>
                <tbody>
                  {report.gameBreakdown.map((item) => {
                    const capaian =
                      item.slug === 'guided-writing' && gw
                        ? `Angka ${gw.angkaCompletedCount}/${gw.angkaTotal}, Hijaiyah ${gw.hijaiyahCompletedCount}/${gw.hijaiyahTotal}`
                        : `Skor terbaik ${item.bestScore}`;
                    return (
                      <tr key={item.slug}>
                        <td className="border border-slate-300 px-2 py-1.5 font-bold">
                          {item.title}
                        </td>
                        <td className="border border-slate-300 px-2 py-1.5">{item.category}</td>
                        <td className="border border-slate-300 px-2 py-1.5 text-center">
                          {item.playCount}x
                        </td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right font-bold">
                          {item.averageScore}
                        </td>
                        <td className="border border-slate-300 px-2 py-1.5 text-right">
                          {item.averageAccuracy !== null
                            ? `${Math.round(item.averageAccuracy)}%`
                            : '-'}
                        </td>
                        <td className="border border-slate-300 px-2 py-1.5">{capaian}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <div className="mb-4">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-800 mb-1.5">
              Catatan Observasi Perkembangan Siswa
            </h2>
            {displayedObservations.length === 0 ? (
              <p className="text-[11px] text-slate-500 border border-slate-200 rounded-lg p-2.5">
                Belum ada catatan observasi guru pada periode ini.
              </p>
            ) : (
              <div className="space-y-1.5">
                {displayedObservations.slice(0, 8).map((obs) => (
                  <div
                    key={obs.id}
                    className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5"
                  >
                    <p className="text-[9px] font-bold text-slate-600">
                      {obs.category} | {formatIndoDateOnly(obs.createdAt)}
                    </p>
                    <p className="text-[10.5px] text-slate-900 mt-0.5">{obs.note}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-end justify-between pt-3 border-t border-slate-300 text-[10px] text-slate-600">
            <p>Dicetak dari Portal TIRTANUSA pada {formatIndoDateOnly(new Date().toISOString())}</p>
            <div className="text-center min-w-[160px]">
              <p className="mb-8">Mengetahui, Guru Kelas</p>
              <p className="border-t border-slate-400 pt-1 font-bold text-slate-800">
                ______________________
              </p>
            </div>
          </div>
        </section>
      )}
    </>
  );
};
