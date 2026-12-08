import React from 'react';
import { GUIDED_WRITING_ASSETS, getStudentAvatarUrl } from '../assets';
import { STAGE_SAFE_PADDING_CLASS } from '../constants';
import { GuidedWritingPlayMode, Student } from '../types';

interface ReadyScreenProps {
  students: Student[];
  playMode: GuidedWritingPlayMode;
  totalQuestionsPerStudent: number;
  onStart: () => void;
}

export const ReadyScreen: React.FC<ReadyScreenProps> = ({
  students,
  playMode,
  totalQuestionsPerStudent,
  onStart,
}) => {
  const { framePlay, play } = GUIDED_WRITING_ASSETS.icons;
  const isSplitPair = students.length >= 2;
  const primaryStudent = students[0];

  if (!primaryStudent) return null;

  const startAriaLabel = isSplitPair
    ? `Mulai permainan berdua untuk ${students[0].name} dan ${students[1].name}`
    : `Mulai permainan untuk ${primaryStudent.name}`;

  return (
    <div
      className={`gw-screen-enter relative flex min-h-0 flex-1 w-full flex-col items-center justify-center px-6 ${STAGE_SAFE_PADDING_CLASS}`}
    >
      {isSplitPair ? (
        <div className="relative grid w-full max-w-[1060px] grid-cols-2 items-center gap-6 lg:gap-12">
          {/* Garis pemisah tengah halus */}
          <div
            aria-hidden="true"
            className="gw-split-divider pointer-events-none absolute top-4 bottom-4 left-1/2 w-[4px] -translate-x-1/2 rounded-full bg-gradient-to-b from-white/20 via-amber-200 to-white/20 shadow-[0_0_16px_rgba(255,255,255,0.65)]"
          />

          {students.slice(0, 2).map((student, idx) => {
            const avatarUrl = getStudentAvatarUrl(student.id, student.gender);
            const isLeft = idx === 0;
            return (
              <div key={student.id} className="flex flex-col items-center">
                <div
                  className={`flex w-[260px] flex-col items-center rounded-[34px] border-5 bg-white/95 px-6 py-5 shadow-2xl sm:w-[290px] lg:w-[320px] lg:py-6 ${isLeft ? 'border-sky-300' : 'border-amber-300'
                    }`}
                >
                  <div className="mb-2 flex items-center gap-2">
                    <span
                      className={`rounded-full px-4 py-1 text-sm font-bold lg:text-base ${isLeft ? 'bg-sky-100 text-sky-900' : 'bg-amber-100 text-amber-900'
                        }`}
                    >
                      {isLeft ? 'Pemain 1 • Kiri' : 'Pemain 2 • Kanan'}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 lg:text-sm">
                      {totalQuestionsPerStudent} Soal
                    </span>
                  </div>

                  <div className="flex h-[150px] w-[170px] items-center justify-center overflow-hidden lg:h-[180px] lg:w-[205px]">
                    <img
                      src={avatarUrl}
                      alt={student.name}
                      draggable={false}
                      className="h-[215px] w-[215px] max-w-none shrink-0 object-contain drop-shadow-md lg:h-[255px] lg:w-[255px]"
                    />
                  </div>

                  <h2 className="gw-font-latin mt-1 text-2xl font-bold tracking-wide text-indigo-950 lg:text-3xl">
                    {student.name}
                  </h2>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Kartu profil murid tunggal bertema gelembung mutiara laut yang ringkas & proporsional */
        <div
          className="relative flex w-[238px] flex-col items-center rounded-[36px] border-3 border-white/85 bg-gradient-to-b from-white/52 via-sky-100/30 to-cyan-200/38 px-6 py-4 backdrop-blur-md sm:w-[258px] lg:w-[280px] lg:py-5"
          style={{
            boxShadow:
              'inset 0 8px 22px rgba(255,255,255,0.85), inset 0 -8px 18px rgba(56,189,248,0.3), 0 18px 36px rgba(8,47,73,0.26)',
          }}
        >
          {/* Kilau gelembung laut */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-5 h-4 w-14 -rotate-12 rounded-full bg-white/75 blur-[1px]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-7 left-4 h-2.5 w-2.5 rounded-full bg-white/85"
          />

          <div className="relative z-10 mb-2 flex flex-wrap items-center justify-center gap-1.5">
            <span className="rounded-full border-2 border-white/90 bg-amber-300/95 px-4 py-0.5 text-xs font-bold text-amber-950 shadow-sm lg:text-sm">
              Giliran Sekarang
            </span>
            {playMode === 'multiplayer' && (
              <span className="rounded-full border-2 border-white/90 bg-emerald-400/95 px-3 py-0.5 text-xs font-bold text-emerald-950 shadow-sm lg:text-sm">
                {totalQuestionsPerStudent} Soal
              </span>
            )}
          </div>

          <div className="relative z-10 flex h-[126px] w-[144px] items-center justify-center overflow-hidden lg:h-[148px] lg:w-[168px]">
            <img
              src={getStudentAvatarUrl(primaryStudent.id, primaryStudent.gender)}
              alt={primaryStudent.name}
              draggable={false}
              className="h-[180px] w-[180px] max-w-none shrink-0 object-contain drop-shadow-md lg:h-[212px] lg:w-[212px]"
            />
          </div>

          <h2 className="gw-font-latin relative z-10 mt-1.5 max-w-full truncate rounded-full border-2 border-white/85 bg-white/92 px-5 py-0.5 text-xl font-bold tracking-wide text-indigo-950 shadow-md lg:text-2xl">
            {primaryStudent.name}
          </h2>
        </div>
      )}

      {/* Tombol Mulai proporsional (lebih ringkas pada mode kartu tunggal) */}
      <button
        type="button"
        onClick={onStart}
        aria-label={startAriaLabel}
        className={`relative flex cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none ${isSplitPair
            ? 'mt-5 h-[92px] w-[265px] lg:mt-6 lg:h-[110px] lg:w-[305px]'
            : 'mt-3.5 h-[72px] w-[206px] lg:mt-4 lg:h-[82px] lg:w-[234px]'
          }`}
      >
        <img
          src={framePlay}
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`max-w-none shrink-0 object-contain drop-shadow-xl ${isSplitPair
              ? 'h-[146px] w-[265px] lg:h-[170px] lg:w-[305px]'
              : 'h-[115px] w-[206px] lg:h-[130px] lg:w-[234px]'
            }`}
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
            className={`shrink-0 object-contain drop-shadow ${isSplitPair
                ? '-mx-4 h-[86px] w-[86px] lg:h-[102px] lg:w-[102px]'
                : '-mx-3 h-[64px] w-[64px] lg:h-[74px] lg:w-[74px]'
              }`}
          />
          <span
            className={`gw-font-latin font-bold text-white ${isSplitPair ? 'text-3xl lg:text-4xl' : 'text-2xl lg:text-[26px]'
              }`}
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
