import React from 'react';
import { GUIDED_WRITING_ASSETS, getStudentAvatarUrl } from '../assets';
import { Student } from '../types';

interface ReadyScreenProps {
  student: Student;
  onStart: () => void;
}

export const ReadyScreen: React.FC<ReadyScreenProps> = ({ student, onStart }) => {
  const avatarUrl = getStudentAvatarUrl(student.id, student.gender);
  const { framePlay, play } = GUIDED_WRITING_ASSETS.icons;

  return (
    <div className="gw-screen-enter flex h-full w-full flex-col items-center justify-center px-12 pt-24 pb-10">
      <div className="flex flex-col items-center rounded-[52px] border-8 border-amber-300 bg-white/90 px-20 py-10 shadow-2xl">
        <span className="mb-3 rounded-full bg-amber-100 px-8 py-2 text-[28px] font-bold text-amber-800">
          Giliran Sekarang
        </span>

        <img
          src={avatarUrl}
          alt={student.name}
          draggable={false}
          className="h-[290px] w-[290px] object-contain drop-shadow-lg"
        />

        <h2 className="gw-font-latin mt-3 text-[64px] font-bold tracking-wide text-indigo-950">
          {student.name}
        </h2>
      </div>

      {/* Tombol Mulai: frame-play.svg + play.svg + teks "Mulai" */}
      <button
        type="button"
        onClick={onStart}
        aria-label={`Mulai permainan untuk ${student.name}`}
        className="relative mt-8 flex h-[170px] w-[420px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none"
      >
        <img
          src={framePlay}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="h-full w-full object-contain drop-shadow-xl"
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-4 pb-2">
          <img
            src={play}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-[68px] w-[68px] object-contain drop-shadow"
          />
          <span
            className="gw-font-latin text-[52px] font-bold text-white"
            style={{
              textShadow: '0 4px 0 rgba(15, 23, 42, 0.45)',
            }}
          >
            Mulai
          </span>
        </div>
      </button>
    </div>
  );
};
