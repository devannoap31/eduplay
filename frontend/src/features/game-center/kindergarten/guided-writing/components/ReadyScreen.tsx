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
    <div className="gw-screen-enter flex flex-1 w-full flex-col items-center justify-center px-8 py-4">
      {/* Kartu profil murid proporsional */}
      <div className="flex w-[290px] flex-col items-center rounded-[38px] border-6 border-amber-300 bg-white/95 px-8 py-6 shadow-2xl lg:w-[340px] lg:py-7">
        <span className="mb-2 rounded-full bg-amber-100 px-5 py-1 text-base font-bold text-amber-800 lg:text-lg">
          Giliran Sekarang
        </span>

        <div className="flex h-[175px] w-[200px] items-center justify-center overflow-hidden lg:h-[210px] lg:w-[230px]">
          <img
            src={avatarUrl}
            alt={student.name}
            draggable={false}
            className="h-[250px] w-[250px] max-w-none shrink-0 object-contain drop-shadow-md lg:h-[295px] lg:w-[295px]"
          />
        </div>

        <h2 className="gw-font-latin mt-1 text-3xl font-bold tracking-wide text-indigo-950 lg:text-4xl">
          {student.name}
        </h2>
      </div>

      {/* Tombol Mulai proporsional & simetris dengan kartu */}
      <button
        type="button"
        onClick={onStart}
        aria-label={`Mulai permainan untuk ${student.name}`}
        className="relative mt-5 flex h-[96px] w-[270px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none lg:mt-6 lg:h-[112px] lg:w-[310px]"
      >
        <img
          src={framePlay}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="h-[151px] w-[270px] max-w-none shrink-0 object-contain drop-shadow-xl lg:h-[173px] lg:w-[310px]"
        />
        <div
          className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1 pr-3"
          style={{ top: '48.5%' }}
        >
          <img
            src={play}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="-mx-4 h-[88px] w-[88px] shrink-0 object-contain drop-shadow lg:h-[104px] lg:w-[104px]"
          />
          <span
            className="gw-font-latin text-3xl font-bold text-white lg:text-4xl"
            style={{
              textShadow: '0 3px 0 rgba(15, 23, 42, 0.45)',
            }}
          >
            Mulai
          </span>
        </div>
      </button>
    </div>
  );
};
