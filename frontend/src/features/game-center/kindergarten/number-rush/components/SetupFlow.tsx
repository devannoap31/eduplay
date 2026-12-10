import React, { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { Check, Sparkles, User, Users } from 'lucide-react';
import { NUMBER_RUSH_ASSETS } from '../assets';
import { MOCK_STUDENTS } from '../students.mock';
import { MATH_MODE_OPTIONS } from '../wave.config';
import type { MathMode, PlayerMode, SetupStep, Student } from '../types';
import { FramedActionButton, IconBubbleButton } from './UiIconButton';

interface SetupFlowProps {
  step: SetupStep;
  playerMode: PlayerMode;
  students?: Student[];
  selectedStudents: Student[];
  mathMode: MathMode;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExitToGameCenter: () => void;
  onSelectPlayerMode: (mode: PlayerMode) => void;
  onSelectStudents: (students: Student[]) => void;
  onSelectMathMode: (mode: MathMode) => void;
  onGoToStep: (step: SetupStep) => void;
  onStartGame: () => void;
}

const STEP_META: Record<SetupStep, { index: number; title: string; subtitle: string }> = {
  'player-mode': {
    index: 1,
    title: 'Pilih Mode Permainan',
    subtitle: 'Tentukan apakah sesi dimainkan oleh 1 anak atau duel 2 anak bersamaan.',
  },
  'student-select': {
    index: 2,
    title: 'Pilih Nama Siswa',
    subtitle: 'Sentuh nama anak yang akan bermain pada papan IFP.',
  },
  'math-mode': {
    index: 3,
    title: 'Pilih Tantangan Matematika',
    subtitle: 'Semua mode menggunakan jawaban bulat angka 1 sampai 10.',
  },
};

export const SetupFlow: React.FC<SetupFlowProps> = ({
  step,
  playerMode,
  students = MOCK_STUDENTS,
  selectedStudents,
  mathMode,
  soundEnabled,
  onToggleSound,
  onExitToGameCenter,
  onSelectPlayerMode,
  onSelectStudents,
  onSelectMathMode,
  onGoToStep,
  onStartGame,
}) => {
  const cardContainerRef = useRef<HTMLDivElement | null>(null);
  const decorBubblesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = cardContainerRef.current;
    if (!el) return;
    const anim = animate(el, {
      opacity: [0, 1],
      translateY: [22, 0],
      duration: 340,
      ease: 'outCubic',
    });
    return () => {
      anim.cancel();
    };
  }, [step]);

  useEffect(() => {
    const root = decorBubblesRef.current;
    if (!root) return;
    const items = root.querySelectorAll('.nr-setup-float');
    const anim = animate(items, {
      translateY: [-10, 10],
      duration: 2800,
      loop: true,
      alternate: true,
      ease: 'inOutSine',
    });
    return () => {
      anim.cancel();
    };
  }, []);

  const requiredStudentsCount = playerMode === 'multiplayer' ? 2 : 1;
  const canProceedFromStudents =
    selectedStudents.length === requiredStudentsCount &&
    (playerMode === 'individual' ||
      (selectedStudents[0] &&
        selectedStudents[1] &&
        selectedStudents[0].id !== selectedStudents[1].id));

  const handleToggleStudent = (student: Student) => {
    if (playerMode === 'individual') {
      onSelectStudents([student]);
      return;
    }

    const existingIndex = selectedStudents.findIndex((s) => s.id === student.id);
    if (existingIndex !== -1) {
      onSelectStudents(selectedStudents.filter((s) => s.id !== student.id));
      return;
    }

    if (selectedStudents.length < 2) {
      onSelectStudents([...selectedStudents, student]);
      return;
    }

    onSelectStudents([selectedStudents[0], student]);
  };

  const handleBackNavigation = () => {
    if (step === 'math-mode') {
      onGoToStep('student-select');
    } else if (step === 'student-select') {
      onGoToStep('player-mode');
    } else {
      onExitToGameCenter();
    }
  };

  const meta = STEP_META[step];

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden bg-sky-950 text-white font-kid-body">
      {/* Underwater 4K background & ocean surface atmosphere */}
      <img
        src={NUMBER_RUSH_ASSETS.background}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
      />
      <img
        src={NUMBER_RUSH_ASSETS.oceanSurface}
        alt=""
        draggable={false}
        className="absolute top-0 left-0 w-full h-[22%] object-cover object-bottom opacity-85 select-none pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-sky-950/35 via-sky-950/45 to-slate-950/70 pointer-events-none" />

      {/* Decorative floating theme visuals */}
      <div ref={decorBubblesRef} className="absolute inset-0 pointer-events-none overflow-hidden">
        <img
          src={NUMBER_RUSH_ASSETS.ship}
          alt=""
          className="nr-setup-float hidden lg:block absolute top-[5%] right-[5%] w-24 h-24 2xl:w-44 2xl:h-44 object-contain opacity-85"
        />
        <img
          src={NUMBER_RUSH_ASSETS.bubbles.blue}
          alt=""
          className="nr-setup-float hidden md:block absolute bottom-[8%] left-[4%] w-16 h-16 2xl:w-32 2xl:h-32 object-contain opacity-70"
        />
        <img
          src={NUMBER_RUSH_ASSETS.bubbles.yellow}
          alt=""
          className="nr-setup-float hidden md:block absolute bottom-[12%] right-[6%] w-20 h-20 2xl:w-36 2xl:h-36 object-contain opacity-70"
        />
      </div>

      {/* Top Navigation Matching Guided Writing HudBar */}
      <header className="relative z-20 grid grid-cols-[1fr_auto_1fr] items-center px-4 md:px-8 2xl:px-14 pt-2.5 md:pt-4 2xl:pt-7 shrink-0">
        <div className="flex items-center justify-self-start -space-x-1 lg:space-x-1">
          <IconBubbleButton
            icon="home"
            label="Kembali ke Game Center"
            onClick={onExitToGameCenter}
          />
          {step !== 'player-mode' && (
            <IconBubbleButton
              icon="back"
              label="Kembali ke langkah sebelumnya"
              onClick={handleBackNavigation}
            />
          )}
        </div>

        <div className="justify-self-center text-center px-4 py-1.5 md:px-6 md:py-2 2xl:px-10 2xl:py-3 rounded-2xl bg-sky-950/70 backdrop-blur-md border border-cyan-300/40 shadow-lg">
          <p className="text-[10px] md:text-xs 2xl:text-lg font-extrabold uppercase tracking-[0.2em] text-cyan-200">
            TIRTANUSA TK • Bawah Laut
          </p>
          <h1 className="font-kid-display text-xl md:text-3xl 2xl:text-5xl font-bold tracking-tight text-white drop-shadow">
            NUMBER RUSH
          </h1>
        </div>

        <div className="flex items-center justify-self-end">
          <IconBubbleButton
            icon={soundEnabled ? 'soundOn' : 'soundOff'}
            label={soundEnabled ? 'Matikan suara' : 'Aktifkan suara'}
            onClick={onToggleSound}
          />
        </div>
      </header>

      {/* Stepper Indicator */}
      <div className="relative z-20 flex justify-center mt-1.5 md:mt-3 px-4 shrink-0">
        <div className="inline-flex items-center gap-2 md:gap-4 px-4 md:px-6 py-1.5 2xl:py-2.5 rounded-full bg-slate-900/65 backdrop-blur-md border border-white/20">
          {[
            { id: 'player-mode', label: '1. Mode Pemain' },
            { id: 'student-select', label: '2. Pilih Siswa' },
            { id: 'math-mode', label: '3. Mode Soal' },
          ].map((item, idx) => {
            const active = meta.index === idx + 1;
            const completed = meta.index > idx + 1;
            return (
              <div
                key={item.id}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs md:text-sm 2xl:text-xl font-bold transition-colors ${
                  active
                    ? 'bg-cyan-400 text-slate-950 shadow'
                    : completed
                      ? 'bg-emerald-400/25 text-emerald-200 border border-emerald-300/40'
                      : 'text-sky-200/75'
                }`}
              >
                {completed && <Check className="w-3.5 h-3.5 md:w-4 md:h-4" />}
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Wizard Card — Stretches cleanly inside remaining 100dvh without page scroll */}
      <main className="relative z-20 flex-1 min-h-0 flex items-center justify-center px-4 md:px-8 2xl:px-14 py-2.5 md:py-4 2xl:py-6">
        <div
          ref={cardContainerRef}
          className="w-full max-w-6xl 2xl:max-w-[2600px] h-full flex flex-col rounded-3xl bg-slate-900/75 backdrop-blur-md border-2 border-cyan-300/40 shadow-[0_24px_60px_rgba(0,18,45,0.65)] p-4 md:p-6 2xl:p-10 overflow-hidden"
        >
          <div className="text-center mb-2 md:mb-4 2xl:mb-6 shrink-0">
            <h2 className="font-kid-display text-xl md:text-3xl 2xl:text-5xl font-bold text-white">
              {meta.title}
            </h2>
            <p className="text-xs md:text-base 2xl:text-2xl text-cyan-100/90 mt-0.5">
              {meta.subtitle}
            </p>
          </div>

          {/* STAGE A: PLAYER MODE */}
          {step === 'player-mode' && (
            <div className="flex-1 min-h-0 flex flex-col justify-between gap-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 2xl:gap-12 my-auto flex-1 min-h-0 max-h-[62vh]">
                <button
                  type="button"
                  data-testid="mode-individual"
                  onClick={() => onSelectPlayerMode('individual')}
                  className={`group flex flex-col items-center justify-center text-center rounded-3xl p-5 md:p-8 2xl:p-14 border-4 transition-all cursor-pointer ${
                    playerMode === 'individual'
                      ? 'bg-gradient-to-br from-cyan-500/40 to-blue-600/50 border-amber-300 shadow-[0_0_32px_rgba(252,211,77,0.35)] scale-[1.01]'
                      : 'bg-white/10 border-white/25 hover:bg-white/15 hover:border-cyan-200/60'
                  }`}
                >
                  <div className="w-16 h-16 md:w-20 md:h-20 2xl:w-32 2xl:h-32 rounded-2xl bg-cyan-400 text-slate-950 flex items-center justify-center mb-4 shadow-lg">
                    <User className="w-9 h-9 md:w-11 md:h-11 2xl:w-18 2xl:h-18" strokeWidth={2.5} />
                  </div>
                  <span className="font-kid-display text-2xl md:text-3xl 2xl:text-6xl font-bold text-white">
                    Individu
                  </span>
                  <span className="mt-2 text-sm md:text-lg 2xl:text-3xl font-bold text-cyan-100">
                    1 Pemain • Layar Penuh
                  </span>
                  <span className="mt-2 text-xs md:text-sm 2xl:text-2xl text-sky-200/85">
                    Cocok untuk latihan fokus satu anak di depan papan IFP.
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="mode-multiplayer"
                  onClick={() => onSelectPlayerMode('multiplayer')}
                  className={`group flex flex-col items-center justify-center text-center rounded-3xl p-5 md:p-8 2xl:p-14 border-4 transition-all cursor-pointer ${
                    playerMode === 'multiplayer'
                      ? 'bg-gradient-to-br from-amber-500/35 to-orange-600/45 border-amber-300 shadow-[0_0_32px_rgba(252,211,77,0.35)] scale-[1.01]'
                      : 'bg-white/10 border-white/25 hover:bg-white/15 hover:border-cyan-200/60'
                  }`}
                >
                  <div className="w-16 h-16 md:w-20 md:h-20 2xl:w-32 2xl:h-32 rounded-2xl bg-amber-300 text-slate-950 flex items-center justify-center mb-4 shadow-lg">
                    <Users className="w-9 h-9 md:w-11 md:h-11 2xl:w-18 2xl:h-18" strokeWidth={2.5} />
                  </div>
                  <span className="font-kid-display text-2xl md:text-3xl 2xl:text-6xl font-bold text-white">
                    Multiplayer
                  </span>
                  <span className="mt-2 text-sm md:text-lg 2xl:text-3xl font-bold text-amber-100">
                    2 Pemain Bersamaan • Split Screen
                  </span>
                  <span className="mt-2 text-xs md:text-sm 2xl:text-2xl text-sky-200/85">
                    Arena kiri & kanan independen untuk bermain berdua sekaligus!
                  </span>
                </button>
              </div>

              <div className="flex justify-center pt-1 shrink-0">
                <FramedActionButton
                  variant="next"
                  label="Pilih Siswa"
                  testId="btn-to-students"
                  onClick={() => onGoToStep('student-select')}
                />
              </div>
            </div>
          )}

          {/* STAGE B: STUDENT SELECTION — All 20 students fit on 1 screen cleanly without scroll */}
          {step === 'student-select' && (
            <div className="flex-1 min-h-0 flex flex-col gap-2.5 md:gap-4">
              {/* Selected player slots */}
              <div className="flex flex-wrap items-center justify-center gap-3 md:gap-5 shrink-0">
                {playerMode === 'individual' ? (
                  <div className="px-5 py-2 2xl:px-8 2xl:py-3 rounded-2xl bg-cyan-500/25 border-2 border-cyan-300 text-sm md:text-lg 2xl:text-3xl font-extrabold">
                    Pemain Terpilih:{' '}
                    <span className="text-amber-300">
                      {selectedStudents[0]?.name ?? 'Belum dipilih'}
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="px-5 py-2 2xl:px-8 2xl:py-3 rounded-2xl bg-sky-500/30 border-2 border-sky-300 text-sm md:text-lg 2xl:text-3xl font-extrabold">
                      Pemain 1 (Kiri):{' '}
                      <span className="text-amber-300">
                        {selectedStudents[0]?.name ?? 'Pilih 1 nama'}
                      </span>
                    </div>
                    <div className="px-5 py-2 2xl:px-8 2xl:py-3 rounded-2xl bg-amber-500/30 border-2 border-amber-300 text-sm md:text-lg 2xl:text-3xl font-extrabold">
                      Pemain 2 (Kanan):{' '}
                      <span className="text-white">
                        {selectedStudents[1]?.name ?? 'Pilih 1 nama lagi'}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* 20 Student Touch Grid */}
              <div className="flex-1 min-h-0 overflow-y-auto md:overflow-visible pr-1 md:pr-0">
                <div className="grid h-full grid-cols-2 sm:grid-cols-4 md:grid-cols-5 md:grid-rows-4 gap-2 md:gap-3 2xl:gap-5">
                  {students.map((student, idx) => {
                    const selectedIdx = selectedStudents.findIndex(
                      (s) => s.id === student.id,
                    );
                    const isP1 = selectedIdx === 0;
                    const isP2 = selectedIdx === 1;
                    const isSelected = selectedIdx !== -1;

                    return (
                      <button
                        key={student.id}
                        type="button"
                        data-testid={`student-${student.id}`}
                        onClick={() => handleToggleStudent(student)}
                        className={`relative flex items-center justify-between gap-2 px-3 py-2 md:px-4 md:py-3 2xl:px-6 2xl:py-5 rounded-2xl border-2 text-left transition-all cursor-pointer active:scale-95 ${
                          isP1
                            ? 'bg-cyan-400 text-slate-950 border-white shadow-[0_0_20px_rgba(34,211,238,0.55)] font-black'
                            : isP2
                              ? 'bg-amber-300 text-slate-950 border-white shadow-[0_0_20px_rgba(252,211,77,0.55)] font-black'
                              : 'bg-white/12 hover:bg-white/20 text-white border-white/25 font-bold'
                        }`}
                      >
                        <div className="min-w-0">
                          <span
                            className={`block text-[10px] md:text-xs 2xl:text-lg uppercase tracking-wider ${
                              isSelected ? 'text-slate-800/80' : 'text-cyan-200/80'
                            }`}
                          >
                            Siswa #{idx + 1}
                          </span>
                          <span className="block truncate text-xs md:text-base 2xl:text-2xl">
                            {student.name}
                          </span>
                        </div>

                        {isSelected && (
                          <span className="shrink-0 px-2 py-0.5 rounded-full bg-slate-950 text-white text-xs md:text-sm 2xl:text-lg font-black">
                            {playerMode === 'individual' ? 'OK' : isP1 ? 'P1' : 'P2'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-1 shrink-0">
                <IconBubbleButton
                  icon="back"
                  label="Kembali ke Mode Pemain"
                  onClick={() => onGoToStep('player-mode')}
                />
                <FramedActionButton
                  variant="next"
                  label="Pilih Soal"
                  testId="btn-to-math-mode"
                  disabled={!canProceedFromStudents}
                  onClick={() => onGoToStep('math-mode')}
                />
              </div>
            </div>
          )}

          {/* STAGE C: MATH MODE */}
          {step === 'math-mode' && (
            <div className="flex-1 min-h-0 flex flex-col justify-between gap-3">
              {/* Active participant summary */}
              <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                {playerMode === 'individual' ? (
                  <span className="px-5 py-2 2xl:px-8 2xl:py-3 rounded-full bg-cyan-400/25 border border-cyan-300 text-sm md:text-lg 2xl:text-3xl font-black">
                    Pemain: <strong className="text-amber-300">{selectedStudents[0]?.name}</strong>
                  </span>
                ) : (
                  <span className="px-5 py-2 2xl:px-8 2xl:py-3 rounded-full bg-cyan-400/25 border border-cyan-300 text-sm md:text-lg 2xl:text-3xl font-black">
                    <strong className="text-cyan-200">P1: {selectedStudents[0]?.name}</strong>
                    <span className="mx-3 text-white/60">vs</span>
                    <strong className="text-amber-300">P2: {selectedStudents[1]?.name}</strong>
                  </span>
                )}
              </div>

              {/* 4 Math Mode Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 2xl:gap-8 my-auto flex-1 min-h-0 max-h-[56vh]">
                {MATH_MODE_OPTIONS.map((option) => {
                  const selected = mathMode === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      data-testid={`math-mode-${option.id}`}
                      onClick={() => onSelectMathMode(option.id)}
                      className={`flex flex-col justify-between text-left rounded-3xl p-4 md:p-6 2xl:p-10 border-4 transition-all cursor-pointer active:scale-95 ${
                        selected
                          ? `bg-gradient-to-br ${option.accentGradient} border-amber-300 shadow-[0_0_28px_rgba(252,211,77,0.4)] scale-[1.02]`
                          : 'bg-white/10 hover:bg-white/18 border-white/25'
                      }`}
                    >
                      <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/45 text-xs md:text-sm 2xl:text-xl font-extrabold mb-3">
                          <Sparkles className="w-3.5 h-3.5 2xl:w-5 2xl:h-5 text-amber-300" />
                          <span>Hasil 1–10</span>
                        </div>
                        <h3 className="font-kid-display text-lg md:text-2xl 2xl:text-4xl font-bold text-white">
                          {option.title}
                        </h3>
                        <p className="mt-1.5 text-xs md:text-sm 2xl:text-2xl font-medium text-white/90">
                          {option.subtitle}
                        </p>
                      </div>

                      <div className="mt-4 px-3 py-2.5 2xl:py-4 rounded-2xl bg-slate-950/50 text-center text-sm md:text-lg 2xl:text-3xl font-black text-amber-200 tracking-wide">
                        {option.example}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-4 pt-1 shrink-0">
                <IconBubbleButton
                  icon="back"
                  label="Ubah Siswa"
                  title="Ubah Siswa"
                  onClick={() => onGoToStep('student-select')}
                />
                <FramedActionButton
                  variant="play"
                  label="Mulai Permainan"
                  showPlayGlyph
                  testId="btn-start-game"
                  onClick={onStartGame}
                />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
