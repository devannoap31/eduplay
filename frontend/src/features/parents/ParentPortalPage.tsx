import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, Users } from 'lucide-react';
import { apiClient, getApiErrorMessage } from '../../services/api.client';
import { useAuthStore } from '../authentication/auth.store';
import {
  getWibTodayKey,
  shiftDateKey,
  StudentReportData,
} from '../reports/report-helpers';
import { StudentCalendarMode, StudentReportView } from '../reports/StudentReportView';

interface LinkedChild {
  relationship: string;
  student: {
    id: string;
    fullName: string;
    nickname: string | null;
    school?: { id: string; name: string; stage: string };
    class?: { id: string; name: string; level: string } | null;
  };
}

interface ParentProgressApiResponse extends StudentReportData {
  recentGameScores?: StudentReportData['gameScores'];
}

export const ParentPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const [children, setChildren] = useState<LinkedChild[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const [calendarMode, setCalendarMode] = useState<StudentCalendarMode>('7d');
  const [singleDate, setSingleDate] = useState<string>(() => getWibTodayKey());
  const [startDate, setStartDate] = useState<string>(() => shiftDateKey(getWibTodayKey(), -6));
  const [endDate, setEndDate] = useState<string>(() => getWibTodayKey());

  const [report, setReport] = useState<StudentReportData | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  const [linkCode, setLinkCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadChildren = useCallback(async () => {
    try {
      setError(null);
      const list = (await apiClient.get('/parent/children')) as LinkedChild[];
      setChildren(list);
      if (list.length > 0) {
        setSelectedStudentId((prev) => prev ?? list[0].student.id);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal memuat daftar anak'));
    }
  }, []);

  useEffect(() => {
    void loadChildren();
  }, [loadChildren]);

  useEffect(() => {
    if (!selectedStudentId) {
      setReport(null);
      return;
    }

    let active = true;
    async function loadProgress() {
      setLoadingReport(true);
      setReportError(null);
      try {
        const params: Record<string, string> = {};
        if (calendarMode === 'single' && singleDate) {
          params.date = singleDate;
        } else if ((calendarMode === 'range' || calendarMode === '7d') && (startDate || endDate)) {
          if (startDate) params.startDate = startDate;
          if (endDate) params.endDate = endDate;
        } else {
          params.period = 'all';
        }

        const res = (await apiClient.get(`/parent/children/${selectedStudentId}/progress`, {
          params,
        })) as ParentProgressApiResponse;
        if (!active) return;

        setReport({
          ...res,
          gameScores: res.gameScores ?? res.recentGameScores ?? [],
        });
      } catch (err) {
        if (active) {
          setReport(null);
          setReportError(getApiErrorMessage(err, 'Gagal memuat perkembangan anak'));
        }
      } finally {
        if (active) setLoadingReport(false);
      }
    }

    void loadProgress();
    return () => {
      active = false;
    };
  }, [calendarMode, endDate, selectedStudentId, singleDate, startDate]);

  const handleLinkChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkCode.trim()) return;
    try {
      setError(null);
      setSuccessMsg(null);
      await apiClient.post('/parent/link-child', { code: linkCode.trim().toUpperCase() });
      setLinkCode('');
      setSuccessMsg('Anak berhasil ditautkan!');
      await loadChildren();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menautkan kode anak'));
    }
  };

  const handleSelectPreset = (mode: 'all' | '7d') => {
    if (mode === '7d') {
      const today = getWibTodayKey();
      setStartDate(shiftDateKey(today, -6));
      setEndDate(today);
      setCalendarMode('7d');
    } else {
      setCalendarMode('all');
    }
  };

  const handleChangeSingleDate = (date: string) => {
    setSingleDate(date);
    setCalendarMode(date ? 'single' : 'all');
  };

  const handleChangeRange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
    setCalendarMode(start || end ? 'range' : 'all');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#eef5f9] pb-12 overflow-x-hidden print:bg-white print:pb-0">
      {/* Floating Pill Navigation — Mengikuti Bentuk Referensi dengan Warna & Konten TIRTANUSA */}
      <header className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-5 sm:pt-6 print:hidden">
        <nav className="relative rounded-[28px] lg:rounded-full bg-white border border-[#cfe0ec] px-4 sm:px-6 py-3 lg:py-2.5 shadow-[0_14px_34px_-14px_rgba(14,70,90,0.2)] flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          {/* Kiri: Lingkaran Favicon TIRTANUSA Menonjol + Judul Portal Wali Murid */}
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white ring-4 ring-white shadow-md overflow-hidden flex items-center justify-center lg:-my-4 shrink-0">
              <img
                src="/tirtanusa-favicon.webp"
                alt="TIRTANUSA"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#0284c7]">
                Portal Wali Murid TIRTANUSA
              </p>
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                {user?.fullName || 'Wali Murid'}
              </h1>
            </div>
          </div>

          {/* Kanan: Pemilih Anak (jika > 1), Input Pill Tautkan Anak, & Tombol Keluar */}
          <div className="flex flex-wrap items-center gap-2.5">
            {children.length > 1 && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#eef5f9] border border-[#cfe0ec] px-3 py-1.5">
                <Users className="w-3.5 h-3.5 text-[#0e465a] shrink-0" />
                <select
                  value={selectedStudentId ?? ''}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  aria-label="Pilih anak"
                  className="bg-transparent text-xs font-extrabold text-[#0e465a] focus:outline-none cursor-pointer pr-1"
                >
                  {children.map((item) => (
                    <option key={item.student.id} value={item.student.id}>
                      {item.student.fullName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <form
              onSubmit={handleLinkChild}
              className="flex items-center gap-1.5 rounded-full bg-[#f3f7fa] border border-[#dce8f2] pl-3 pr-1 py-1"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#0e6b8a] shrink-0" />
              <input
                type="text"
                value={linkCode}
                onChange={(e) => setLinkCode(e.target.value.toUpperCase())}
                placeholder="Kode dari guru"
                aria-label="Kode penghubung dari guru"
                className="w-32 sm:w-36 bg-transparent text-xs font-bold uppercase tracking-wider text-slate-800 placeholder:text-slate-400 placeholder:normal-case placeholder:tracking-normal focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-[#e0eff8] hover:bg-[#cde4f4] text-[#0e465a] text-xs font-extrabold px-3 py-1.5 transition cursor-pointer shrink-0"
              >
                Tautkan
              </button>
            </form>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#164a5d] hover:bg-[#0e3948] px-4 py-2 text-xs font-bold text-white transition cursor-pointer shrink-0 shadow-xs"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Keluar</span>
            </button>
          </div>
        </nav>
      </header>

      <main className="max-w-[1360px] mx-auto px-4 sm:px-8 mt-6 space-y-5 print:max-w-none print:px-0 print:mt-0 print:space-y-0">
        {error && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 print:hidden">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 print:hidden">
            {successMsg}
          </div>
        )}

        {children.length === 0 && !error && (
          <div className="rounded-[24px] bg-white border border-[#d6e4ee] p-8 text-center space-y-2 print:hidden">
            <p className="text-sm font-extrabold text-slate-800">Belum ada anak yang terhubung</p>
            <p className="text-xs text-slate-500">
              Masukkan kode penghubung dari guru pada kolom di bilah atas untuk mulai memantau
              perkembangan anak.
            </p>
          </div>
        )}

        {selectedStudentId && (
          <StudentReportView
            viewerRole="parent"
            report={report}
            loading={loadingReport}
            error={reportError}
            calendarMode={calendarMode}
            singleDate={singleDate}
            startDate={startDate}
            endDate={endDate}
            onSelectPreset={handleSelectPreset}
            onChangeSingleDate={handleChangeSingleDate}
            onChangeRange={handleChangeRange}
          />
        )}
      </main>
    </div>
  );
};
