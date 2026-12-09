import React from 'react';
import { GUIDED_WRITING_ASSETS, getStudentAvatarUrl, getTracingAssetEntry } from '../assets';
import { GuidedWritingMode, NumberAssetEntry, Student, TracingMetrics } from '../types';
import { TracingBoard } from './TracingBoard';

interface QuestionScreenProps {
  mode?: GuidedWritingMode;
  student: Student;
  number: number;
  questionIndex?: number;
  totalQuestions?: number;
  isLocked: boolean;
  onComplete: (metrics: TracingMetrics) => void;
  onRevealComplete?: (entry: NumberAssetEntry) => void;
  onValidStrokeStart?: () => void;
}

export const QuestionScreen: React.FC<QuestionScreenProps> = ({
  mode = 'angka',
  student,
  number,
  questionIndex = 1,
  totalQuestions = 1,
  isLocked,
  onComplete,
  onRevealComplete,
  onValidStrokeStart,
}) => {
  const entry = getTracingAssetEntry(mode, number);
  const avatarUrl = getStudentAvatarUrl(student.id, student.gender);

  if (!entry) return null;

  return (
    <div className="gw-screen-enter relative flex min-h-0 flex-1 w-full items-center justify-center px-6 pt-6 pb-10 lg:pt-7 lg:pb-12">
      {/* Info murid aktif di pojok kiri bawah — ringkas & proporsional */}
      <div className="pointer-events-none absolute bottom-5 left-5 flex items-center gap-2.5 rounded-[22px] border-3 border-white/85 bg-white/90 px-3.5 py-2 shadow-lg lg:bottom-6 lg:left-7 lg:px-4">
        <div className="flex h-11 w-11 items-center justify-center overflow-hidden lg:h-14 lg:w-14">
          <img
            src={avatarUrl}
            alt={student.name}
            draggable={false}
            className="h-[62px] w-[62px] max-w-none shrink-0 object-contain lg:h-[78px] lg:w-[78px]"
          />
        </div>
        <div className="pr-1.5">
          <div className="flex items-center gap-2">
            <span className="block text-[10px] font-bold tracking-wide text-amber-700 uppercase lg:text-xs">
              Giliran
            </span>
            {totalQuestions > 1 && (
              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800 lg:text-xs">
                Soal {questionIndex}/{totalQuestions}
              </span>
            )}
          </div>
          <span className="gw-font-latin block text-base font-bold text-indigo-950 lg:text-xl">
            {student.name}
          </span>
        </div>
      </div>

      {/* Papan Kerang Utama di Tengah — diperbesar agar leluasa menulis */}
      <TracingBoard
        key={`${mode}-${student.id}-q${questionIndex}-${number}`}
        mode={mode}
        number={number}
        disabled={isLocked}
        onComplete={onComplete}
        onRevealComplete={onRevealComplete ? () => onRevealComplete(entry) : undefined}
        onValidStrokeStart={onValidStrokeStart}
      />

      {/* Panel Petunjuk di Pojok Kanan Bawah — sedikit lebih kecil & seimbang */}
      <aside
        aria-label={
          mode === 'hijaiyah'
            ? `Contoh dan nama huruf ${entry.arabLatin}`
            : 'Contoh dan nama angka Arab'
        }
        className="pointer-events-none absolute right-5 bottom-5 flex flex-col items-center gap-0.5 lg:right-7 lg:bottom-6"
      >
        {/* frame-contoh berisi huruf/angka jadi */}
        <div className="relative flex h-[112px] w-[112px] items-center justify-center lg:h-[134px] lg:w-[134px] xl:h-[152px] xl:w-[152px]">
          <img
            src={GUIDED_WRITING_ASSETS.frameContoh}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-xl"
          />
          <img
            src={entry.jadi}
            alt={
              mode === 'hijaiyah'
                ? `Contoh huruf ${entry.arabLatin}`
                : `Contoh angka ${entry.arabLatin}`
            }
            draggable={false}
            className="absolute h-[66px] w-[66px] object-contain drop-shadow lg:h-[78px] lg:w-[78px] xl:h-[90px] xl:w-[90px]"
          />
        </div>

        {/* frame-nama memanjang di bawah frame-contoh */}
        <div className="relative flex h-[86px] w-[158px] items-center justify-center lg:h-[104px] lg:w-[190px] xl:h-[118px] xl:w-[216px]">
          <img
            src={GUIDED_WRITING_ASSETS.frameNama}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-xl"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center leading-tight">
            <span
              dir="rtl"
              lang="ar"
              className="gw-font-arabic text-[18px] font-bold text-amber-950 lg:text-[22px] xl:text-[26px]"
            >
              {entry.arabName}
            </span>
            <span className="gw-font-latin -mt-0.5 text-[12px] font-bold text-amber-800 lg:text-[14px] xl:text-[16px]">
              {entry.arabLatin}
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
};
