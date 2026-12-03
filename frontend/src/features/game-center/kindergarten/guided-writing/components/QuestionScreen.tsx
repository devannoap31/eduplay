import React from 'react';
import { GUIDED_WRITING_ASSETS, NUMBER_ASSETS, getStudentAvatarUrl } from '../assets';
import { Student, TracingMetrics } from '../types';
import { TracingBoard } from './TracingBoard';

interface QuestionScreenProps {
  student: Student;
  number: number;
  isLocked: boolean;
  onComplete: (metrics: TracingMetrics) => void;
  onValidStrokeStart?: () => void;
}

export const QuestionScreen: React.FC<QuestionScreenProps> = ({
  student,
  number,
  isLocked,
  onComplete,
  onValidStrokeStart,
}) => {
  const entry = NUMBER_ASSETS[number];
  const avatarUrl = getStudentAvatarUrl(student.id, student.gender);

  if (!entry) return null;

  return (
    <div className="gw-screen-enter relative flex h-full w-full items-center justify-center pt-20">
      {/* Info murid aktif di pojok kiri bawah */}
      <div className="pointer-events-none absolute bottom-8 left-10 flex items-center gap-4 rounded-[32px] border-4 border-white/85 bg-white/85 px-6 py-4 shadow-xl">
        <img
          src={avatarUrl}
          alt={student.name}
          draggable={false}
          className="h-20 w-20 object-contain"
        />
        <div className="pr-2">
          <span className="block text-[18px] font-bold tracking-wide text-amber-700 uppercase">
            Giliran
          </span>
          <span className="gw-font-latin block text-[30px] font-bold text-indigo-950">
            {student.name}
          </span>
        </div>
      </div>

      {/* Papan Kerang Utama di Tengah */}
      <TracingBoard
        key={`${student.id}-${number}`}
        number={number}
        disabled={isLocked}
        onComplete={onComplete}
        onValidStrokeStart={onValidStrokeStart}
      />

      {/* Panel Petunjuk di Pojok Kanan Bawah */}
      <aside
        aria-label="Contoh dan nama angka Arab"
        className="pointer-events-none absolute right-10 bottom-8 flex flex-col items-center gap-2"
      >
        {/* frame-contoh berisi angka jadi (N.webp) */}
        <div className="relative flex h-[230px] w-[230px] items-center justify-center">
          <img
            src={GUIDED_WRITING_ASSETS.frameContoh}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-xl"
          />
          <img
            src={entry.jadi}
            alt={`Contoh angka ${entry.arabLatin}`}
            draggable={false}
            className="absolute h-[135px] w-[135px] object-contain drop-shadow"
          />
        </div>

        {/* frame-nama memanjang di bawah frame-contoh */}
        <div className="relative flex h-[112px] w-[320px] items-center justify-center">
          <img
            src={GUIDED_WRITING_ASSETS.frameNama}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-xl"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center leading-tight">
            <span
              dir="rtl"
              lang="ar"
              className="gw-font-arabic text-[34px] font-bold text-amber-950"
            >
              {entry.arabName}
            </span>
            <span className="gw-font-latin -mt-1 text-[20px] font-bold text-amber-800">
              {entry.arabLatin}
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
};
