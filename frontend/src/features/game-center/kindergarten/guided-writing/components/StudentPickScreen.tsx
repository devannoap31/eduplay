import React, { useState } from 'react';
import { ArrowLeftRight, RefreshCw, RotateCcw, Users, X } from 'lucide-react';
import { GUIDED_WRITING_ASSETS, getStudentAvatarUrl } from '../assets';
import { audioManager } from '../audio/AudioManager';
import { STAGE_SAFE_PADDING_CLASS } from '../constants';
import { ClassRoom, GuidedWritingPlayMode, Student } from '../types';
import { Button } from '@/components/ui/Button';
import { PopBubble } from './PopBubble';

interface StudentPickScreenProps {
  classRoom: ClassRoom | null;
  playMode: GuidedWritingPlayMode;
  students: Student[];
  completedStudentIds: string[];
  currentStudentIds: string[];
  isInfoOnly?: boolean;
  isSwitchMode?: boolean;
  loading: boolean;
  error: string | null;
  onRetryLoad: () => void;
  onChangeClass: () => void;
  onSelectIndividual: (student: Student) => void;
  onSelectPair: (students: Student[]) => void;
  onResetStudents: () => void;
}

export const StudentPickScreen: React.FC<StudentPickScreenProps> = ({
  classRoom,
  playMode,
  students,
  completedStudentIds,
  currentStudentIds,
  isInfoOnly = false,
  isSwitchMode = false,
  loading,
  error,
  onRetryLoad,
  onChangeClass,
  onSelectIndividual,
  onSelectPair,
  onResetStudents,
}) => {
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);

  const completedSet = new Set(completedStudentIds);
  const currentSet = new Set(currentStudentIds);

  // Murid yang sudah maju langsung berkurang/hilang dari daftar
  const remainingStudents = students.filter((s) => !completedSet.has(s.id));
  const doneCount = students.length - remainingStudents.length;
  const isPairSelection = playMode === 'multiplayer' && !isInfoOnly && remainingStudents.length >= 2;
  const maxSelectable = isPairSelection ? 2 : 1;

  // Kartu yang diklik pindah tampil ke atas sehingga tidak tampil ganda di grid bawah
  const selectedIds = new Set(selectedStudents.map((s) => s.id));
  const gridStudents = isInfoOnly
    ? remainingStudents
    : remainingStudents.filter((s) => !selectedIds.has(s.id));

  const commitStudentPick = (student: Student) => {
    setSelectedStudents((prev) => {
      if (prev.some((item) => item.id === student.id)) {
        return prev.filter((item) => item.id !== student.id);
      }
      if (maxSelectable === 1) {
        return [student];
      }
      if (prev.length < 2) {
        return [...prev, student];
      }
      return [prev[0], student];
    });
  };

  const handleRemoveSelected = (studentId: string) => {
    audioManager.playSfx('bubblePopSoft');
    setSelectedStudents((prev) => prev.filter((item) => item.id !== studentId));
  };

  const handleStartSelected = () => {
    if (selectedStudents.length < maxSelectable) return;
    audioManager.playSfx('tap');
    if (maxSelectable === 2) {
      onSelectPair(selectedStudents.slice(0, 2));
    } else if (selectedStudents[0]) {
      onSelectIndividual(selectedStudents[0]);
    }
  };

  const readyToStart = !isInfoOnly && selectedStudents.length === maxSelectable;
  const { framePlay, play, textboxBlue, textboxRed } = GUIDED_WRITING_ASSETS.icons;

  return (
    <div
      className={`gw-screen-enter relative mx-auto flex min-h-0 w-full max-w-[980px] flex-1 flex-col items-center px-5 sm:px-8 ${STAGE_SAFE_PADDING_CLASS}`}
    >
      {/* Baris Header dengan jarak seragam dari judul atas */}
      <div className="mb-3 flex w-full shrink-0 flex-wrap items-center justify-between gap-2">
        <div
          className="flex flex-wrap items-center gap-2.5 rounded-full border-2 border-white/85 bg-gradient-to-r from-white/95 via-sky-50/95 to-white/95 py-1.5 pr-2.5 pl-4 shadow-[0_8px_20px_rgba(8,47,73,0.2)]"
        >
          {classRoom && (
            <div className="flex items-center gap-2 pr-1">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                <Users className="h-4 w-4 stroke-[2.5]" />
              </span>
              <span className="gw-font-latin text-sm font-bold text-indigo-950 sm:text-base lg:text-lg">
                {classRoom.name}
              </span>
            </div>
          )}
          {!loading && !error && (
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-100/90 py-0.5 pr-3 pl-1 text-xs font-bold text-sky-900 shadow-2xs sm:text-sm">
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-600 px-1.5 text-[11px] font-bold text-white">
                  {remainingStudents.length}
                </span>
                <span>Belum</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100/90 py-0.5 pr-3 pl-1 text-xs font-bold text-emerald-900 shadow-2xs sm:text-sm">
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[11px] font-bold text-white">
                  {doneCount}
                </span>
                <span>Sudah</span>
              </span>
            </div>
          )}
        </div>

        {/* Tombol Ganti Kelas (textbox-blue.svg) & Reset (textbox-red.svg) diselaraskan seukuran */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tap');
              onChangeClass();
            }}
            aria-label="Ganti kelas"
            className="relative flex min-h-[96px] h-[96px] w-[172px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:w-[188px] lg:w-[206px]"
          >
            <img
              src={textboxBlue}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[96px] w-[172px] max-w-none shrink-0 object-contain drop-shadow-lg sm:h-[105px] sm:w-[188px] lg:h-[115px] lg:w-[206px]"
            />
            <span
              className="gw-font-latin pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1.5 px-3 text-[15px] leading-none font-bold text-white sm:text-[16px] lg:text-[17px]"
              style={{
                top: '48.5%',
                textShadow: '0 2px 0 rgba(15, 23, 42, 0.65), 0 0 8px rgba(15, 23, 42, 0.35)',
              }}
            >
              <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 stroke-[2.8] lg:h-4 lg:w-4" />
              <span>Ganti Kelas</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tap');
              onResetStudents();
            }}
            aria-label="Reset daftar murid"
            className="relative flex min-h-[96px] h-[96px] w-[172px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:w-[188px] lg:w-[206px]"
          >
            <img
              src={textboxRed}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[96px] w-[172px] max-w-none shrink-0 object-contain drop-shadow-lg sm:h-[105px] sm:w-[188px] lg:h-[115px] lg:w-[206px]"
            />
            <span
              className="gw-font-latin pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1.5 px-3 text-[15px] leading-none font-bold text-white sm:text-[16px] lg:text-[17px]"
              style={{
                top: '48.5%',
                textShadow: '0 2px 0 rgba(127, 29, 29, 0.72), 0 0 8px rgba(15, 23, 42, 0.35)',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0 stroke-[2.8] lg:h-4 lg:w-4" />
              <span>Reset</span>
            </span>
          </button>
        </div>
      </div>

      {/* Area Atas Kartu Terpilih: cukup menampilkan profil + nama anak tanpa label kiri/kanan */}
      {!isInfoOnly && !loading && !error && remainingStudents.length > 0 && (
        <div className="mb-4 flex w-full shrink-0 flex-wrap items-center justify-between gap-3 rounded-[24px] border-2 border-white/80 bg-white/25 px-4 py-2.5 shadow-lg backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2.5">
            {Array.from({ length: maxSelectable }).map((_, slotIdx) => {
              const picked = selectedStudents[slotIdx];
              const isLeftSlot = maxSelectable === 2 && slotIdx === 0;
              const isRightSlot = maxSelectable === 2 && slotIdx === 1;
              const slotTag = isLeftSlot ? 'Kiri' : isRightSlot ? 'Kanan' : 'Giliran';

              if (!picked) {
                return (
                  <div
                    key={slotIdx}
                    className={`flex h-[54px] min-w-[168px] items-center justify-center rounded-[18px] border-2 border-dashed px-4 text-xs font-bold lg:h-[58px] lg:min-w-[188px] lg:text-sm ${
                      isRightSlot
                        ? 'border-amber-200/90 bg-amber-50/20 text-amber-100'
                        : 'border-white/75 bg-white/15 text-white/95'
                    }`}
                  >
                    <span>
                      {isSwitchMode ? `Ganti Murid (${slotTag})` : `Pilih Murid (${slotTag})`}
                    </span>
                  </div>
                );
              }

              const avatarUrl = getStudentAvatarUrl(picked.id, picked.gender);
              return (
                <button
                  key={picked.id}
                  type="button"
                  onClick={() => handleRemoveSelected(picked.id)}
                  aria-label={`Batalkan pilihan ${picked.name}`}
                  className={`gw-modal-pop group flex h-[54px] cursor-pointer items-center gap-2.5 rounded-[18px] border-2 bg-white/95 px-3.5 py-1 shadow-md transition-transform hover:scale-[1.02] active:scale-95 focus:outline-none lg:h-[58px] ${
                    isRightSlot ? 'border-amber-400' : 'border-sky-400'
                  }`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden lg:h-10 lg:w-10">
                    <img
                      src={avatarUrl}
                      alt={picked.name}
                      draggable={false}
                      className="h-[50px] w-[50px] max-w-none shrink-0 object-contain lg:h-[56px] lg:w-[56px]"
                    />
                  </div>
                  <span className="gw-font-latin text-sm font-bold text-indigo-950 lg:text-base">
                    {picked.name}
                  </span>
                  <span className="ml-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-slate-500 group-hover:bg-rose-100 group-hover:text-rose-600">
                    <X className="h-3.5 w-3.5 stroke-[2.8]" />
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={!readyToStart}
            onClick={handleStartSelected}
            aria-label={isSwitchMode ? 'Ganti Murid' : 'Mulai'}
            className={`relative flex h-[56px] w-[172px] items-center justify-center transition-all duration-150 focus:outline-none sm:w-[188px] lg:h-[60px] lg:w-[206px] ${
              readyToStart
                ? 'cursor-pointer hover:scale-105 active:scale-95'
                : 'cursor-not-allowed grayscale saturate-0 brightness-125 contrast-60 opacity-60'
            }`}
          >
            <img
              src={framePlay}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[96px] w-[172px] max-w-none shrink-0 object-contain drop-shadow-lg sm:h-[105px] sm:w-[188px] lg:h-[115px] lg:w-[206px]"
            />
            <div
              className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-0.5 pr-2"
              style={{ top: '48.5%' }}
            >
              <img
                src={play}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="-mx-2 h-[42px] w-[42px] shrink-0 object-contain drop-shadow sm:h-[46px] sm:w-[46px] lg:-mx-2.5 lg:h-[50px] lg:w-[50px]"
              />
              <span
                className="gw-font-latin text-[15px] leading-none font-bold text-white sm:text-[16px] lg:text-[17px]"
                style={{
                  textShadow: readyToStart
                    ? '0 2px 0 rgba(15, 23, 42, 0.55)'
                    : '0 2px 0 rgba(71, 85, 105, 0.45)',
                }}
              >
                Mulai
              </span>
            </div>
          </button>
        </div>
      )}

      {loading && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 py-10">
          <div className="h-14 w-14 animate-spin rounded-full border-6 border-white border-t-amber-400" />
          <p className="rounded-2xl bg-white/90 px-7 py-2.5 text-lg font-bold text-indigo-950 shadow">
            Memuat daftar murid...
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-1 flex-col items-center justify-center py-10">
          <div className="max-w-[500px] rounded-[32px] border-4 border-rose-300 bg-white/95 p-7 text-center shadow-2xl">
            <p className="mb-5 text-lg font-bold text-rose-800">{error}</p>
            <Button
              variant="kid"
              size="kid-xl"
              onClick={onRetryLoad}
              className="min-h-[56px] gap-2.5 rounded-2xl px-7 text-lg"
            >
              <RefreshCw className="h-5 w-5" />
              <span>Coba Lagi</span>
            </Button>
          </div>
        </div>
      )}

      {!loading && !error && students.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center py-10">
          <div className="max-w-[500px] rounded-[32px] border-4 border-amber-300 bg-white/95 p-7 text-center shadow-2xl">
            <p className="mb-5 text-lg font-bold text-slate-700">
              Belum ada data murid di kelas ini.
            </p>
            <Button
              variant="kid"
              size="kid-xl"
              onClick={onRetryLoad}
              className="min-h-[56px] gap-2.5 rounded-2xl px-7 text-lg"
            >
              <RefreshCw className="h-5 w-5" />
              <span>Muat Ulang</span>
            </Button>
          </div>
        </div>
      )}

      {!loading && !error && students.length > 0 && remainingStudents.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center py-8">
          <div className="max-w-[500px] rounded-[32px] border-4 border-amber-300 bg-white/95 p-7 text-center shadow-2xl">
            <p className="mb-5 text-lg font-bold text-indigo-950 lg:text-xl">
              Semua murid di {classRoom?.name ?? 'kelas ini'} sudah maju!
            </p>
            <Button
              variant="kid"
              size="kid-xl"
              onClick={() => {
                audioManager.playSfx('tap');
                onResetStudents();
              }}
              className="min-h-[56px] gap-2.5 rounded-2xl px-7 text-lg"
            >
              <RotateCcw className="h-5 w-5" />
              <span>Reset</span>
            </Button>
          </div>
        </div>
      )}

      {/* Grid Kartu Bubble Transparan Bertema Laut — padding internal agar zoom/hover tidak terpotong tepi */}
      {!loading && !error && gridStudents.length > 0 && (
        <div
          className="gw-scroll-area min-h-0 w-full flex-1 overflow-y-auto px-3.5 pt-3.5 pb-6 sm:px-4"
          style={{ touchAction: 'pan-y' }}
        >
          <div className="grid w-full grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 lg:gap-3.5">
            {gridStudents.map((student) => {
              const isCurrent = currentSet.has(student.id);
              const avatarUrl = getStudentAvatarUrl(student.id, student.gender);

              if (isInfoOnly) {
                return (
                  <div
                    key={student.id}
                    className={`relative flex min-h-[106px] flex-col items-center justify-center rounded-[28px] bg-gradient-to-b px-2 py-2.5 backdrop-blur-md lg:min-h-[118px] ${
                      isCurrent
                        ? 'border-3 border-amber-400 from-amber-100/65 via-white/45 to-amber-200/50 ring-2 ring-amber-300'
                        : 'border-2 border-white/85 from-white/50 via-sky-100/30 to-cyan-200/35'
                    }`}
                    style={{
                      boxShadow: isCurrent
                        ? 'inset 0 5px 14px rgba(255,255,255,0.85), inset 0 -6px 14px rgba(245,158,11,0.34), 0 0 14px rgba(251,191,36,0.55), 0 8px 18px rgba(8,47,73,0.2)'
                        : 'inset 0 5px 14px rgba(255,255,255,0.82), inset 0 -6px 14px rgba(56,189,248,0.28), 0 8px 18px rgba(8,47,73,0.2)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2 left-3.5 h-3.5 w-8 -rotate-12 rounded-full bg-white/75 blur-[1px]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-4 left-2.5 h-2 w-2 rounded-full bg-white/85"
                    />
                    <div className="relative z-10 flex h-[54px] w-[62px] items-center justify-center overflow-hidden lg:h-[62px] lg:w-[70px]">
                      <img
                        src={avatarUrl}
                        alt={student.name}
                        draggable={false}
                        className="h-[78px] w-[78px] max-w-none shrink-0 object-contain drop-shadow-sm lg:h-[88px] lg:w-[88px]"
                      />
                    </div>
                    <span className="gw-font-latin relative z-10 mt-1 max-w-full truncate rounded-full bg-white/92 px-3 py-0.5 text-xs font-bold text-indigo-950 shadow-xs sm:text-sm">
                      {student.name}
                    </span>
                  </div>
                );
              }

              return (
                <PopBubble
                  key={student.id}
                  variant="stay"
                  particleRadiusPx={78}
                  className="w-full"
                  ringColorClass="border-sky-100/90"
                  onPop={() => commitStudentPick(student)}
                >
                  {({ isPopping, bodyAnimClass, iconAnimClass, textAnimClass, trigger }) => (
                    <button
                      type="button"
                      disabled={isPopping}
                      onClick={trigger}
                      aria-label={isSwitchMode ? `Ganti murid ke ${student.name}` : `Pilih ${student.name}`}
                      className={`relative flex min-h-[106px] w-full cursor-pointer flex-col items-center justify-center rounded-[28px] bg-gradient-to-b px-2 py-2.5 backdrop-blur-md transition-transform duration-150 focus:outline-none lg:min-h-[118px] ${
                        isCurrent
                          ? 'border-3 border-amber-400 from-amber-100/65 via-white/45 to-amber-200/50 ring-2 ring-amber-300'
                          : 'border-2 border-white/85 from-white/50 via-sky-100/30 to-cyan-200/35'
                      } ${
                        bodyAnimClass ||
                        'hover:-translate-y-0.5 hover:scale-[1.03] hover:border-amber-200 active:scale-95'
                      }`}
                      style={{
                        boxShadow: isCurrent
                          ? 'inset 0 5px 14px rgba(255,255,255,0.85), inset 0 -6px 14px rgba(245,158,11,0.34), 0 0 14px rgba(251,191,36,0.55), 0 8px 18px rgba(8,47,73,0.2)'
                          : 'inset 0 5px 14px rgba(255,255,255,0.82), inset 0 -6px 14px rgba(56,189,248,0.28), 0 8px 18px rgba(8,47,73,0.2)',
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-2 left-3.5 h-3.5 w-8 -rotate-12 rounded-full bg-white/75 blur-[1px]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-4 left-2.5 h-2 w-2 rounded-full bg-white/85"
                      />

                      <div
                        className={`relative z-10 flex h-[54px] w-[62px] items-center justify-center overflow-hidden lg:h-[62px] lg:w-[70px] ${iconAnimClass}`}
                      >
                        <img
                          src={avatarUrl}
                          alt={student.name}
                          draggable={false}
                          className="h-[78px] w-[78px] max-w-none shrink-0 object-contain drop-shadow-sm lg:h-[88px] lg:w-[88px]"
                        />
                      </div>

                      <span
                        className={`gw-font-latin relative z-10 mt-1 max-w-full truncate rounded-full bg-white/92 px-3 py-0.5 text-xs font-bold text-indigo-950 shadow-xs sm:text-sm ${textAnimClass}`}
                      >
                        {student.name}
                      </span>
                    </button>
                  )}
                </PopBubble>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
