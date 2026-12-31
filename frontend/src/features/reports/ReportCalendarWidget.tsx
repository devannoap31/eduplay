import React, { useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatIndoDateOnly, getWibTodayKey } from './report-helpers';
import type { StudentCalendarMode } from './StudentReportView';

interface ReportCalendarWidgetProps {
  calendarMode: StudentCalendarMode;
  singleDate: string;
  startDate: string;
  endDate: string;
  activeDateKeys?: string[];
  onSelectPreset: (mode: 'all' | '7d') => void;
  onChangeSingleDate: (date: string) => void;
  onChangeRange: (start: string, end: string) => void;
}

const WEEKDAYS = ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN'];

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toDateKey(year: number, monthIdx: number, day: number): string {
  return `${year}-${pad2(monthIdx + 1)}-${pad2(day)}`;
}

export const ReportCalendarWidget: React.FC<ReportCalendarWidgetProps> = ({
  calendarMode,
  singleDate,
  startDate,
  endDate,
  activeDateKeys = [],
  onSelectPreset,
  onChangeSingleDate,
  onChangeRange,
}) => {
  const initialRefKey = singleDate || endDate || getWibTodayKey();
  const [viewYear, setViewYear] = useState<number>(() => Number(initialRefKey.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState<number>(() => Number(initialRefKey.slice(5, 7)) - 1);
  const [pickerTab, setPickerTab] = useState<'single' | 'range'>(() =>
    calendarMode === 'single' ? 'single' : 'range',
  );
  const [draftStart, setDraftStart] = useState<string | null>(null);

  const activeDateSet = useMemo(() => new Set(activeDateKeys), [activeDateKeys]);
  const todayKey = getWibTodayKey();

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(Date.UTC(viewYear, viewMonth, 1));
    const jsDay = firstDayOfMonth.getUTCDay(); // 0=Sun..6=Sat
    const mondayOffset = (jsDay + 6) % 7; // 0=Mon..6=Sun

    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const prevMonthYear = viewMonth === 0 ? viewYear - 1 : viewYear;
    const prevMonthIdx = viewMonth === 0 ? 11 : viewMonth - 1;
    const daysInPrevMonth = new Date(Date.UTC(prevMonthYear, prevMonthIdx + 1, 0)).getUTCDate();

    const cells: Array<{
      key: string;
      day: number;
      inCurrentMonth: boolean;
    }> = [];

    for (let i = mondayOffset - 1; i >= 0; i -= 1) {
      const d = daysInPrevMonth - i;
      cells.push({
        key: toDateKey(prevMonthYear, prevMonthIdx, d),
        day: d,
        inCurrentMonth: false,
      });
    }

    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({
        key: toDateKey(viewYear, viewMonth, d),
        day: d,
        inCurrentMonth: true,
      });
    }

    const nextMonthYear = viewMonth === 11 ? viewYear + 1 : viewYear;
    const nextMonthIdx = viewMonth === 11 ? 0 : viewMonth + 1;
    let nextDay = 1;
    while (cells.length % 7 !== 0) {
      cells.push({
        key: toDateKey(nextMonthYear, nextMonthIdx, nextDay),
        day: nextDay,
        inCurrentMonth: false,
      });
      nextDay += 1;
    }

    return cells;
  }, [viewMonth, viewYear]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (dayKey: string) => {
    if (pickerTab === 'single') {
      setDraftStart(null);
      onChangeSingleDate(dayKey);
      return;
    }

    if (!draftStart) {
      setDraftStart(dayKey);
      return;
    }

    const [first, second] = draftStart <= dayKey ? [draftStart, dayKey] : [dayKey, draftStart];
    setDraftStart(null);
    onChangeRange(first, second);
  };

  const effectiveRangeStart = draftStart
    ? draftStart
    : calendarMode === 'range' || calendarMode === '7d'
      ? startDate
      : '';
  const effectiveRangeEnd = draftStart
    ? draftStart
    : calendarMode === 'range' || calendarMode === '7d'
      ? endDate
      : '';

  const footerText = draftStart
    ? `Awal: ${formatIndoDateOnly(draftStart)} (pilih akhir)`
    : calendarMode === 'single' && singleDate
      ? formatIndoDateOnly(singleDate)
      : (calendarMode === 'range' || calendarMode === '7d') && startDate && endDate
        ? `${formatIndoDateOnly(startDate)} – ${formatIndoDateOnly(endDate)}`
        : 'Semua waktu';

  return (
    <div className="space-y-2.5">
      {/* Header Kalender + Quick Preset */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-extrabold text-slate-900">Kalender</h2>
        <div className="flex items-center gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setDraftStart(null);
              setPickerTab('range');
              onSelectPreset('7d');
            }}
            className={`cursor-pointer transition-colors ${
              calendarMode === '7d'
                ? 'text-[#0e465a] underline underline-offset-4'
                : 'text-slate-500 hover:text-[#0e465a]'
            }`}
          >
            7 Hari
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => {
              setDraftStart(null);
              onSelectPreset('all');
            }}
            className={`cursor-pointer transition-colors ${
              calendarMode === 'all'
                ? 'text-[#0e465a] underline underline-offset-4'
                : 'text-slate-500 hover:text-[#0e465a]'
            }`}
          >
            Semua
          </button>
        </div>
      </div>

      {/* Mode Switch: Harian vs Periode */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-white/75 border border-[#d0e2ee] p-1">
        <button
          type="button"
          onClick={() => {
            setDraftStart(null);
            setPickerTab('single');
            onChangeSingleDate(singleDate || todayKey);
          }}
          className={`py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
            pickerTab === 'single' && calendarMode !== 'all'
              ? 'bg-[#0e465a] text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Harian
        </button>
        <button
          type="button"
          onClick={() => {
            setDraftStart(null);
            setPickerTab('range');
            onChangeRange(startDate || todayKey, endDate || todayKey);
          }}
          className={`py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
            pickerTab === 'range' && calendarMode !== 'all'
              ? 'bg-[#0e465a] text-white shadow-2xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Periode
        </button>
      </div>

      {/* Kotak Kalender Bulanan */}
      <div className="rounded-2xl bg-white border border-[#d6e5ef] p-3 shadow-2xs">
        <div className="flex items-center justify-between mb-2.5">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Bulan sebelumnya"
            className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-extrabold text-slate-800 bg-[#eef5f9] px-3 py-1 rounded-full">
            {MONTH_NAMES_ID[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="Bulan berikutnya"
            className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 text-center mb-1">
          {WEEKDAYS.map((day) => (
            <span key={day} className="text-[10px] font-bold text-slate-400 py-1">
              {day}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-0.5 text-center">
          {calendarCells.map((cell) => {
            const isSingleSelected =
              calendarMode === 'single' && !draftStart && singleDate === cell.key;
            const isRangeEndpoint =
              Boolean(effectiveRangeStart && effectiveRangeEnd) &&
              (cell.key === effectiveRangeStart || cell.key === effectiveRangeEnd);
            const isInRange =
              Boolean(effectiveRangeStart && effectiveRangeEnd) &&
              cell.key > effectiveRangeStart &&
              cell.key < effectiveRangeEnd;
            const isSelected = isSingleSelected || isRangeEndpoint;
            const hasActivity = activeDateSet.has(cell.key);
            const isToday = cell.key === todayKey;

            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => handleDayClick(cell.key)}
                className={`relative h-8 flex flex-col items-center justify-center text-xs transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#0e465a] text-white font-extrabold rounded-full shadow-2xs'
                    : isInRange
                      ? 'bg-[#dceef8] text-[#0e465a] font-bold rounded-lg'
                      : cell.inCurrentMonth
                        ? `text-slate-700 hover:bg-slate-100 rounded-full font-semibold ${
                            isToday ? 'ring-1 ring-sky-400' : ''
                          }`
                        : 'text-slate-300 hover:bg-slate-50 rounded-full'
                }`}
              >
                <span className="leading-none">{cell.day}</span>
                {hasActivity && (
                  <span
                    className={`mt-0.5 w-1 h-1 rounded-full ${
                      isSelected ? 'bg-white' : 'bg-sky-500'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Input Date Ringkas & Info Periode di Dalam Widget Kalender */}
        <div className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-2">
          {pickerTab === 'single' ? (
            <input
              type="date"
              value={singleDate}
              onChange={(e) => {
                setDraftStart(null);
                onChangeSingleDate(e.target.value);
              }}
              aria-label="Pilih tanggal tertentu"
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setDraftStart(null);
                  onChangeRange(e.target.value, endDate || e.target.value);
                }}
                aria-label="Dari tanggal"
                className="w-full px-2 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400 min-w-0"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setDraftStart(null);
                  onChangeRange(startDate || e.target.value, e.target.value);
                }}
                aria-label="Sampai tanggal"
                className="w-full px-2 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400 min-w-0"
              />
            </div>
          )}

          <div className="flex items-center gap-1.5 rounded-xl bg-[#eef6fb] border border-[#d4e7f4] px-2.5 py-1.5 text-[11px] font-bold text-[#0e465a]">
            <Calendar className="w-3.5 h-3.5 text-[#0284c7] shrink-0" />
            <span className="truncate">{footerText}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
