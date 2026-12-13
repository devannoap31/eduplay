import React, { useState } from 'react';
import {
  Calculator,
  Check,
  Minus,
  Plus,
  RotateCcw,
  Shuffle,
  Smartphone,
  Target,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  EDUPLAY_UI_ICONS,
  getStudentAvatarUrl,
  NUMBER_RUSH_ASSETS,
} from '../assets';
import { MOCK_STUDENTS } from '../students.mock';
import { MATH_MODE_OPTIONS } from '../wave.config';
import type { MathMode, PlayerMode, SetupStep, Student } from '../types';
import { TutorialScreen } from './TutorialScreen';

interface SetupFlowProps {
  step: SetupStep;
  playerMode: PlayerMode;
  students?: Student[];
  completedStudentIds?: string[];
  selectedStudents: Student[];
  mathMode: MathMode;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenSettings?: () => void;
  onRequestExitToGameCenter: () => void;
  onSelectPlayerMode: (mode: PlayerMode) => void;
  onSelectStudents: (students: Student[]) => void;
  onResetCompleted?: () => void;
  onSelectMathMode: (mode: MathMode) => void;
  onGoToStep: (step: SetupStep) => void;
  onStartGame: () => void;
}

const STEP_TITLES: Record<SetupStep, string> = {
  tutorial: 'Cara Bermain',
  'player-mode': 'Mode Permainan',
  'student-select': 'Daftar Murid',
  'math-mode': 'Mode Soal',
};

const MATH_BUBBLE_STYLES: Record<
  MathMode,
  {
    gradient: string;
    ring: string;
    iconBg: string;
    shadow: string;
    icon: React.FC<{ className?: string }>;
  }
> = {
  'number-shooting': {
    gradient: 'from-white/55 via-sky-200/35 to-cyan-400/45',
    ring: 'border-cyan-100/95',
    iconBg: 'from-sky-400 via-cyan-500 to-blue-600',
    shadow:
      'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(14,165,233,0.42), 0 18px 36px rgba(8,47,73,0.34)',
    icon: Target,
  },
  addition: {
    gradient: 'from-white/55 via-emerald-200/35 to-teal-400/45',
    ring: 'border-emerald-100/95',
    iconBg: 'from-emerald-400 via-teal-500 to-green-600',
    shadow:
      'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(16,185,129,0.42), 0 18px 36px rgba(8,47,73,0.34)',
    icon: Plus,
  },
  subtraction: {
    gradient: 'from-white/55 via-purple-200/35 to-indigo-400/45',
    ring: 'border-purple-100/95',
    iconBg: 'from-violet-400 via-purple-500 to-indigo-600',
    shadow:
      'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(139,92,246,0.42), 0 18px 36px rgba(8,47,73,0.34)',
    icon: Minus,
  },
  mixed: {
    gradient: 'from-white/55 via-amber-200/35 to-orange-400/45',
    ring: 'border-amber-100/95',
    iconBg: 'from-amber-400 via-orange-500 to-rose-500',
    shadow:
      'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(245,158,11,0.42), 0 18px 36px rgba(8,47,73,0.34)',
    icon: Shuffle,
  },
};

export const SetupFlow: React.FC<SetupFlowProps> = ({
  step,
  playerMode,
  students = MOCK_STUDENTS,
  completedStudentIds = [],
  selectedStudents,
  mathMode,
  soundEnabled,
  onToggleSound,
  onOpenSettings,
  onRequestExitToGameCenter,
  onSelectPlayerMode,
  onSelectStudents,
  onResetCompleted,
  onSelectMathMode,
  onGoToStep,
  onStartGame,
}) => {
  const [phoneMultiplayerWarning, setPhoneMultiplayerWarning] = useState(false);

  const requiredStudentsCount = playerMode === 'multiplayer' ? 2 : 1;
  const canProceedFromStudents =
    selectedStudents.length === requiredStudentsCount &&
    (playerMode === 'individual' ||
      (selectedStudents[0] &&
        selectedStudents[1] &&
        selectedStudents[0].id !== selectedStudents[1].id));

  const handleBack = () => {
    if (step === 'tutorial') {
      onRequestExitToGameCenter();
    } else if (step === 'player-mode') {
      onGoToStep('tutorial');
    } else if (step === 'student-select') {
      onGoToStep('player-mode');
    } else {
      onGoToStep('student-select');
    }
  };

  const handleChooseMode = (mode: PlayerMode) => {
    if (mode === 'multiplayer' && typeof window !== 'undefined' && window.innerWidth < 768) {
      setPhoneMultiplayerWarning(true);
      return;
    }
    setPhoneMultiplayerWarning(false);
    onSelectPlayerMode(mode);
    onGoToStep('student-select');
  };

  const handleToggleStudent = (student: Student) => {
    if (playerMode === 'individual') {
      onSelectStudents([student]);
      return;
    }

    const exists = selectedStudents.some((s) => s.id === student.id);
    if (exists) {
      onSelectStudents(selectedStudents.filter((s) => s.id !== student.id));
      return;
    }

    if (selectedStudents.length < 2) {
      onSelectStudents([...selectedStudents, student]);
      return;
    }

    onSelectStudents([selectedStudents[1], student]);
  };

  const completedSet = new Set(completedStudentIds);
  const selectedIds = new Set(selectedStudents.map((s) => s.id));
  const unplayedStudents = students.filter((s) => !completedSet.has(s.id));
  const remainingStudents = unplayedStudents.filter((s) => !selectedIds.has(s.id));

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden select-none">
      {/* Background seragam seperti Guided Writing */}
      <img
        src={NUMBER_RUSH_ASSETS.setupBackground}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-sky-950/12"
      />

      {/* Top HUD Bar seragam seperti Guided Writing */}
      <header className="relative z-30 grid w-full shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-1 px-2.5 pt-2.5 sm:px-6 sm:pt-3 lg:px-7 lg:pt-4">
        {/* Pojok Kiri Atas: Home & Back */}
        <div className="flex items-center justify-self-start -space-x-1 sm:space-x-0.5">
          <button
            type="button"
            onClick={onRequestExitToGameCenter}
            aria-label="Kembali ke Game Center"
            className="flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none sm:h-[68px] sm:w-[68px] lg:h-[84px] lg:w-[84px] 2xl:h-[108px] 2xl:w-[108px]"
          >
            <img
              src={EDUPLAY_UI_ICONS.home}
              alt="Home"
              draggable={false}
              className="h-full w-full object-contain drop-shadow-lg"
            />
          </button>

          <button
            type="button"
            onClick={handleBack}
            aria-label="Kembali ke tahap sebelumnya"
            className="flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none sm:h-[68px] sm:w-[68px] lg:h-[84px] lg:w-[84px] 2xl:h-[108px] 2xl:w-[108px]"
          >
            <img
              src={EDUPLAY_UI_ICONS.back}
              alt="Kembali"
              draggable={false}
              className="h-full w-full object-contain drop-shadow-lg"
            />
          </button>
        </div>

        {/* Tengah Atas: Frame Judul Ungu seperti Guided Writing */}
        <div className="relative flex h-[48px] w-[170px] items-center justify-center justify-self-center sm:h-[64px] sm:w-[290px] lg:h-[78px] lg:w-[360px] 2xl:h-[102px] 2xl:w-[460px]">
          <img
            src={NUMBER_RUSH_ASSETS.titleFrame}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-[115px] w-[170px] max-w-none shrink-0 object-contain drop-shadow-xl sm:h-[170px] sm:w-[290px] lg:h-[206px] lg:w-[360px] 2xl:h-[260px] 2xl:w-[460px]"
          />
          <h1
            className="pointer-events-none absolute inset-0 flex items-center justify-center px-3 text-center text-[13px] leading-none font-black tracking-wide text-white sm:text-[21px] lg:text-[25px] 2xl:text-[34px]"
            style={{
              textShadow: '0 3px 0 #1e3a8a, 0 5px 12px rgba(15, 23, 42, 0.45)',
            }}
          >
            {STEP_TITLES[step]}
          </h1>
        </div>

        {/* Pojok Kanan Atas: Suara, Settings, Daftar Murid */}
        <div className="flex items-center justify-self-end -space-x-1 sm:space-x-0.5">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
            className="flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none sm:h-[68px] sm:w-[68px] lg:h-[84px] lg:w-[84px] 2xl:h-[108px] 2xl:w-[108px]"
          >
            <img
              src={soundEnabled ? EDUPLAY_UI_ICONS.soundOn : EDUPLAY_UI_ICONS.soundOff}
              alt={soundEnabled ? 'Suara Aktif' : 'Suara Mati'}
              draggable={false}
              className="h-full w-full object-contain drop-shadow-lg"
            />
          </button>

          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Pengaturan"
              className="flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none sm:h-[68px] sm:w-[68px] lg:h-[84px] lg:w-[84px] 2xl:h-[108px] 2xl:w-[108px]"
            >
              <img
                src={EDUPLAY_UI_ICONS.settings}
                alt="Pengaturan"
                draggable={false}
                className="h-full w-full object-contain drop-shadow-lg"
              />
            </button>
          )}

          <button
            type="button"
            onClick={() => onGoToStep('student-select')}
            aria-label="Lihat Daftar Murid"
            className="flex h-[48px] w-[48px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none sm:h-[68px] sm:w-[68px] lg:h-[84px] lg:w-[84px] 2xl:h-[108px] 2xl:w-[108px]"
          >
            <img
              src={EDUPLAY_UI_ICONS.studentList}
              alt="Daftar Murid"
              draggable={false}
              className="h-full w-full object-contain drop-shadow-lg"
            />
          </button>
        </div>
      </header>

      {/* Konten Utama Per Tahap */}
      <main className="relative z-20 flex min-h-0 flex-1 w-full flex-col overflow-y-auto">
        {/* TAHAP 0: TUTORIAL LOOPING (seperti Sort It) */}
        {step === 'tutorial' && (
          <TutorialScreen onContinue={() => onGoToStep('player-mode')} />
        )}

        {/* TAHAP 1: PILIH MODE PERMAINAN (2 Gelembung Kaca seperti Guided Writing) */}
        {step === 'player-mode' && (
          <div className="flex min-h-0 flex-1 w-full flex-col items-center justify-center px-4 py-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 lg:gap-16 xl:gap-20">
              {/* Bubble Individual */}
              <button
                type="button"
                data-testid="mode-individual"
                onClick={() => handleChooseMode('individual')}
                className="group relative flex h-[185px] w-[185px] sm:h-[235px] sm:w-[235px] lg:h-[275px] lg:w-[275px] 2xl:h-[360px] 2xl:w-[360px] cursor-pointer flex-col items-center justify-center rounded-full border-3 border-white/85 bg-gradient-to-br from-white/50 via-sky-200/30 to-cyan-400/40 px-4 text-center backdrop-blur-md transition-transform duration-150 hover:scale-[1.05] active:scale-95 focus:outline-none"
                style={{
                  boxShadow:
                    'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(14,165,233,0.42), 0 18px 36px rgba(8,47,73,0.34)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-7 h-8 w-16 sm:h-10 sm:w-20 -rotate-18 rounded-full bg-white/70 blur-[2px]"
                />
                <div className="relative z-10 mb-2.5 flex h-[56px] w-[56px] sm:h-[74px] sm:w-[74px] 2xl:h-[98px] 2xl:w-[98px] items-center justify-center rounded-full border-3 border-white bg-gradient-to-br from-sky-400 via-cyan-500 to-teal-500 text-white shadow-lg transition-transform duration-150 group-hover:scale-105">
                  <User className="h-7 w-7 sm:h-9 sm:w-9 2xl:h-12 2xl:w-12 stroke-[2.6]" />
                </div>
                <span
                  className="text-xl sm:text-2xl lg:text-[28px] 2xl:text-4xl font-black tracking-wide text-white"
                  style={{ textShadow: '0 3px 0 #0c4a6e, 0 6px 14px rgba(15,23,42,0.45)' }}
                >
                  Individual
                </span>
                <span className="mt-1.5 rounded-full border-2 border-white/90 bg-white/92 px-3 py-0.5 text-[11px] sm:text-xs lg:text-sm 2xl:text-lg font-bold text-sky-900 shadow-sm">
                  1 Pemain • Layar Penuh
                </span>
              </button>

              {/* Bubble Multiplayer */}
              <button
                type="button"
                data-testid="mode-multiplayer"
                onClick={() => handleChooseMode('multiplayer')}
                className="group relative flex h-[185px] w-[185px] sm:h-[235px] sm:w-[235px] lg:h-[275px] lg:w-[275px] 2xl:h-[360px] 2xl:w-[360px] cursor-pointer flex-col items-center justify-center rounded-full border-3 border-amber-200/95 bg-gradient-to-br from-white/50 via-amber-200/30 to-orange-400/40 px-4 text-center backdrop-blur-md transition-transform duration-150 hover:scale-[1.05] active:scale-95 focus:outline-none"
                style={{
                  boxShadow:
                    'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(245,158,11,0.42), 0 18px 36px rgba(8,47,73,0.34)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-7 h-8 w-16 sm:h-10 sm:w-20 -rotate-18 rounded-full bg-white/70 blur-[2px]"
                />
                <div className="relative z-10 mb-2.5 flex h-[56px] w-[56px] sm:h-[74px] sm:w-[74px] 2xl:h-[98px] 2xl:w-[98px] items-center justify-center rounded-full border-3 border-white bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white shadow-lg transition-transform duration-150 group-hover:scale-105">
                  <Users className="h-7 w-7 sm:h-9 sm:w-9 2xl:h-12 2xl:w-12 stroke-[2.6]" />
                </div>
                <span
                  className="text-xl sm:text-2xl lg:text-[28px] 2xl:text-4xl font-black tracking-wide text-white"
                  style={{ textShadow: '0 3px 0 #7c2d12, 0 6px 14px rgba(15,23,42,0.45)' }}
                >
                  Multiplayer
                </span>
                <span className="mt-1.5 rounded-full border-2 border-white/90 bg-white/92 px-3 py-0.5 text-[11px] sm:text-xs lg:text-sm 2xl:text-lg font-bold text-orange-900 shadow-sm">
                  2 Pemain • Duel Kiri &amp; Kanan
                </span>
              </button>
            </div>
          </div>
        )}

        {/* TAHAP 2: DAFTAR MURID (Gaya Guided Writing) */}
        {step === 'student-select' && (
          <div className="mx-auto flex min-h-0 flex-1 w-full max-w-5xl 2xl:max-w-[1600px] flex-col px-3 pb-4 pt-2 sm:px-6">
            {/* Bar Status + Reset */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/90 px-3.5 py-1.5 text-xs sm:text-sm 2xl:text-lg font-extrabold text-sky-950 shadow">
                <Users className="h-4 w-4 text-sky-600" />
                <span>
                  {playerMode === 'multiplayer' ? 'Pilih 2 Murid Berbeda' : 'Pilih 1 Murid'}
                </span>
                <span className="rounded-full bg-sky-100 px-2 py-0.5 text-sky-800">
                  {unplayedStudents.length} Belum
                </span>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800">
                  {completedSet.size} Sudah
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelectStudents([]);
                  onResetCompleted?.();
                }}
                className="relative inline-flex h-[40px] sm:h-[46px] w-[116px] sm:w-[132px] cursor-pointer items-center justify-center transition-transform hover:scale-105 active:scale-95"
              >
                <img
                  src={EDUPLAY_UI_ICONS.textboxRed}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-contain drop-shadow"
                />
                <span className="relative z-10 inline-flex items-center gap-1 text-xs sm:text-sm font-black text-white">
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </span>
              </button>
            </div>

            {/* Bar Murid Terpilih + Tombol Lanjut */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-white/75 bg-white/25 px-3 py-2.5 sm:px-4 backdrop-blur-md shadow-inner">
              <div className="flex flex-wrap items-center gap-2 min-h-[42px]">
                {selectedStudents.length === 0 ? (
                  <span className="rounded-xl border border-dashed border-white/80 px-3 py-1.5 text-xs sm:text-sm font-bold text-white/95">
                    {playerMode === 'multiplayer'
                      ? 'Sentuh 2 kartu murid di bawah (Pemain 1 & Pemain 2)'
                      : 'Sentuh 1 kartu murid di bawah'}
                  </span>
                ) : (
                  selectedStudents.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => handleToggleStudent(st)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-amber-300 bg-white/95 px-3 py-1 text-xs sm:text-sm 2xl:text-lg font-black text-sky-950 shadow-sm hover:bg-rose-50 transition"
                    >
                      <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] sm:text-xs font-black text-slate-950">
                        {playerMode === 'multiplayer' ? `P${idx + 1}` : 'OK'}
                      </span>
                      <span>{st.name}</span>
                      <X className="h-3.5 w-3.5 text-slate-500" />
                    </button>
                  ))
                )}
              </div>

              <button
                type="button"
                data-testid="btn-to-math-mode"
                disabled={!canProceedFromStudents}
                onClick={() => onGoToStep('math-mode')}
                className="relative inline-flex aspect-[2064/1152] w-32 sm:w-38 2xl:w-48 cursor-pointer items-center justify-center transition-transform hover:scale-105 active:scale-95 disabled:opacity-45 disabled:pointer-events-none"
              >
                <img
                  src={EDUPLAY_UI_ICONS.framePlay}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-contain drop-shadow"
                />
                <span className="relative z-10 inline-flex items-center gap-1 pr-1.5 pb-[3%] text-xs sm:text-sm 2xl:text-xl font-black text-white">
                  <img
                    src={EDUPLAY_UI_ICONS.playGlyph}
                    alt=""
                    draggable={false}
                    className="-mx-1.5 h-6 w-6 sm:h-7 sm:w-7 object-contain"
                  />
                  <span>Lanjut</span>
                </span>
              </button>
            </div>

            {/* Grid Kartu Kaca Murid (Responsive HP -> Laptop -> IFP) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5 2xl:gap-5 pb-4">
              {remainingStudents.map((student) => (
                <button
                  key={student.id}
                  type="button"
                  data-testid={`student-card-${student.id}`}
                  onClick={() => handleToggleStudent(student)}
                  className="group relative flex flex-col items-center justify-center rounded-2xl sm:rounded-3xl border-2 border-white/85 bg-gradient-to-b from-white/55 via-sky-100/35 to-cyan-300/45 p-3 sm:p-4 2xl:p-6 backdrop-blur-md transition-transform duration-150 hover:-translate-y-1 active:scale-95 cursor-pointer"
                  style={{
                    boxShadow:
                      'inset 0 8px 18px rgba(255,255,255,0.8), 0 10px 20px rgba(8,47,73,0.28)',
                  }}
                >
                  <img
                    src={getStudentAvatarUrl(student.id, student.gender)}
                    alt={student.name}
                    draggable={false}
                    className="h-14 w-14 sm:h-16 sm:w-16 2xl:h-24 2xl:w-24 object-contain drop-shadow-md transition-transform group-hover:scale-105"
                  />
                  <span className="mt-2 rounded-full bg-white/95 px-3 py-0.5 text-xs sm:text-sm 2xl:text-xl font-black text-sky-950 shadow-sm line-clamp-1 max-w-full">
                    {student.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAHAP 3: MODE SOAL / TANTANGAN (4 Gelembung Kaca seperti Screenshot 4) */}
        {step === 'math-mode' && (
          <div className="flex min-h-0 flex-1 w-full flex-col items-center justify-center px-4 py-4 sm:px-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 2xl:gap-12 place-items-center">
              {MATH_MODE_OPTIONS.map((opt) => {
                const style = MATH_BUBBLE_STYLES[opt.id];
                const IconComp = style.icon ?? Calculator;
                const isActive = mathMode === opt.id;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`math-mode-${opt.id}`}
                    onClick={() => onSelectMathMode(opt.id)}
                    className={`group relative flex h-[155px] w-[155px] sm:h-[205px] sm:w-[205px] lg:h-[225px] lg:w-[225px] 2xl:h-[310px] 2xl:w-[310px] cursor-pointer flex-col items-center justify-center rounded-full border-3 bg-gradient-to-br px-3 text-center backdrop-blur-md transition-all duration-150 hover:scale-[1.05] active:scale-95 focus:outline-none ${
                      style.gradient
                    } ${style.ring} ${
                      isActive
                        ? 'ring-4 ring-amber-300 scale-[1.06]'
                        : 'opacity-90 hover:opacity-100'
                    }`}
                    style={{ boxShadow: style.shadow }}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-3 left-6 h-6 w-12 sm:h-8 sm:w-16 -rotate-18 rounded-full bg-white/70 blur-[2px]"
                    />
                    {isActive && (
                      <span className="absolute -top-1 -right-1 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white shadow-lg">
                        <Check className="h-4 w-4 sm:h-5 sm:w-5 stroke-[3]" />
                      </span>
                    )}
                    <div
                      className={`relative z-10 mb-2 flex h-[48px] w-[48px] sm:h-[64px] sm:w-[64px] 2xl:h-[88px] 2xl:w-[88px] items-center justify-center rounded-full border-3 border-white bg-gradient-to-br text-white shadow-lg ${style.iconBg}`}
                    >
                      <IconComp className="h-6 w-6 sm:h-8 sm:w-8 2xl:h-11 2xl:w-11 stroke-[2.8]" />
                    </div>
                    <span
                      className="text-sm sm:text-lg lg:text-xl 2xl:text-3xl font-black leading-tight text-white"
                      style={{ textShadow: '0 2px 0 #0c4a6e, 0 5px 10px rgba(15,23,42,0.45)' }}
                    >
                      {opt.title}
                    </span>
                    <span className="mt-1.5 rounded-full border border-white/90 bg-white/92 px-2.5 py-0.5 text-[10px] sm:text-xs 2xl:text-base font-extrabold text-sky-950 shadow-sm">
                      {opt.example}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Tombol Mulai Permainan */}
            <div className="mt-6 sm:mt-8">
              <button
                type="button"
                data-testid="btn-start-number-rush"
                onClick={onStartGame}
                className="relative inline-flex aspect-[2064/1152] w-44 sm:w-52 2xl:w-72 cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none"
              >
                <img
                  src={EDUPLAY_UI_ICONS.framePlay}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_8px_18px_rgba(8,47,73,0.45)]"
                />
                <span className="relative z-10 inline-flex items-center justify-center gap-1 pr-2 pb-[3%] text-lg sm:text-xl 2xl:text-3xl font-black text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]">
                  <img
                    src={EDUPLAY_UI_ICONS.playGlyph}
                    alt=""
                    draggable={false}
                    className="-mx-2 h-8 w-8 sm:h-10 sm:w-10 object-contain"
                  />
                  <span>Mulai</span>
                </span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Modal Peringatan Multiplayer di HP */}
      {phoneMultiplayerWarning && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/65 p-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Peringatan Layar Multiplayer"
          onClick={() => setPhoneMultiplayerWarning(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[30px] border-3 border-white/85 bg-gradient-to-b from-white/75 via-sky-100/65 to-cyan-200/75 p-6 text-center backdrop-blur-md shadow-2xl"
          >
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400 text-slate-950 shadow-md">
              <Smartphone className="h-7 w-7" />
            </div>
            <h2 className="text-xl font-black text-sky-950">Layar Terlalu Sempit</h2>
            <p className="mt-2 text-sm font-bold text-sky-900">
              Mode <strong>Multiplayer (2 Pemain)</strong> membutuhkan area kiri &amp; kanan yang
              lega. Silakan buka di <strong>Tablet, Laptop, atau IFP</strong> untuk bermain berdua!
            </p>
            <button
              type="button"
              onClick={() => setPhoneMultiplayerWarning(false)}
              className="mt-5 w-full cursor-pointer rounded-2xl bg-sky-600 px-5 py-2.5 text-sm font-black text-white shadow hover:bg-sky-700 transition"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
