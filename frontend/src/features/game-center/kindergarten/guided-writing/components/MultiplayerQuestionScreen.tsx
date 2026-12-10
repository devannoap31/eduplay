import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Trophy } from 'lucide-react';
import { GUIDED_WRITING_ASSETS, getStudentAvatarUrl, getTracingAssetEntry } from '../assets';
import { audioManager } from '../audio/AudioManager';
import { FULL_STAR_ARC_LAYOUT, HALF_STAR_ARC_LAYOUT, REWARD_CONFIG } from '../constants';
import { GuidedWritingMode, NumberAssetEntry, Student, TracingMetrics } from '../types';
import { useStagePortalContainer } from '../utils/stagePortalContext';
import { TracingBoard } from './TracingBoard';

export interface MultiplayerPlayerSlot {
  student: Student;
  numbers: [number, number];
}

interface MultiplayerQuestionScreenProps {
  mode?: GuidedWritingMode;
  leftPlayer: MultiplayerPlayerSlot;
  rightPlayer: MultiplayerPlayerSlot;
  onQuestionComplete: (
    side: 0 | 1,
    questionNumberIdx: 1 | 2,
    numberValue: number,
    metrics: TracingMetrics,
  ) => void;
  onRevealComplete?: (entry: NumberAssetEntry) => void;
  onValidStrokeStart?: () => void;
  onStarAppear?: (starIndex: number) => void;
  onNextPair: () => void;
}

interface HalfRewardContentProps {
  student: Student;
  partnerName: string;
  partnerFinished: boolean;
  visibleStars: number;
  totalDurationMs: number;
}

const HalfRewardContent: React.FC<HalfRewardContentProps> = ({
  student,
  partnerName,
  partnerFinished,
  visibleStars,
  totalDurationMs,
}) => {
  const durationSec = (totalDurationMs / 1000).toFixed(1);

  return (
    <div className="flex flex-col items-center justify-center gap-2 lg:gap-3">
      <div className="gw-modal-pop text-center">
        <span className="inline-block rounded-full border-2 border-white/85 bg-emerald-400 px-5 py-1 text-sm font-bold text-emerald-950 shadow-md lg:text-lg">
          Hebat Sekali, {student.name}!
        </span>
        <h2
          className="gw-font-latin mt-1.5 text-xl font-bold text-white lg:text-2xl xl:text-3xl"
          style={{
            textShadow: '0 3px 0 #0c4a6e, 0 6px 14px rgba(15, 23, 42, 0.45)',
          }}
        >
          Selesai 2 Soal • {durationSec} dtk
        </h2>
      </div>

      {/* 5 Bintang melengkung rapat/mepet */}
      <div className="flex items-center justify-center pb-3 -space-x-10 lg:-space-x-14 xl:-space-x-18">
        {HALF_STAR_ARC_LAYOUT.map((arc, idx) => {
          const isShown = idx < visibleStars;
          return (
            <div
              key={idx}
              className={`flex shrink-0 items-center justify-center ${arc.sizeClass}`}
              style={{
                transform: `translateY(${arc.translateY}px) rotate(${arc.rotateDeg}deg)`,
              }}
            >
              {isShown && (
                <img
                  src={GUIDED_WRITING_ASSETS.icons.star}
                  alt={`Bintang ${idx + 1}`}
                  draggable={false}
                  className="gw-star-spring h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(15,23,42,0.45)]"
                />
              )}
            </div>
          );
        })}
      </div>

      {!partnerFinished && (
        <div className="gw-modal-pop inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/92 px-5 py-1.5 text-sm font-bold text-indigo-950 shadow-lg lg:text-base">
          <span>Menunggu {partnerName}</span>
          <span className="inline-flex items-center gap-1" aria-hidden="true">
            <span className="gw-wait-dot h-2 w-2 rounded-full bg-sky-500" />
            <span
              className="gw-wait-dot h-2 w-2 rounded-full bg-sky-500"
              style={{ animationDelay: '0.2s' }}
            />
            <span
              className="gw-wait-dot h-2 w-2 rounded-full bg-sky-500"
              style={{ animationDelay: '0.4s' }}
            />
          </span>
        </div>
      )}
    </div>
  );
};

interface SplitPlayerPaneProps {
  mode: GuidedWritingMode;
  side: 0 | 1;
  slot: MultiplayerPlayerSlot;
  partnerName: string;
  isDone: boolean;
  showInlineReward: boolean;
  visibleStars: number;
  totalDurationMs: number;
  onQuestionComplete: (
    side: 0 | 1,
    questionNumberIdx: 1 | 2,
    numberValue: number,
    metrics: TracingMetrics,
  ) => void;
  onRevealComplete?: (entry: NumberAssetEntry) => void;
  onPlayerFinishAll: (side: 0 | 1, elapsedMs: number) => void;
  onValidStrokeStart?: () => void;
}

const SplitPlayerPane: React.FC<SplitPlayerPaneProps> = ({
  mode,
  side,
  slot,
  partnerName,
  isDone,
  showInlineReward,
  visibleStars,
  totalDurationMs,
  onQuestionComplete,
  onRevealComplete,
  onPlayerFinishAll,
  onValidStrokeStart,
}) => {
  const [questionIdx, setQuestionIdx] = useState<0 | 1>(0);
  const paneStartRef = useRef<number>(0);

  useEffect(() => {
    paneStartRef.current = performance.now();
  }, [slot.student.id]);

  const currentNumber = slot.numbers[questionIdx];
  const entry = getTracingAssetEntry(mode, currentNumber);
  const avatarUrl = getStudentAvatarUrl(slot.student.id, slot.student.gender);
  const isLeft = side === 0;
  const playerNumber = isLeft ? 1 : 2;

  const handleBoardComplete = (metrics: TracingMetrics) => {
    const qHumanIdx = (questionIdx + 1) as 1 | 2;
    onQuestionComplete(side, qHumanIdx, currentNumber, metrics);

    if (questionIdx === 0) {
      setQuestionIdx(1);
      return;
    }

    const elapsedMs =
      paneStartRef.current > 0
        ? Math.max(metrics.durationMs, Math.round(performance.now() - paneStartRef.current))
        : metrics.durationMs;
    onPlayerFinishAll(side, elapsedMs);
  };

  if (!entry) return null;

  return (
    <section
      aria-label={`Area menulis ${slot.student.name}`}
      className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden px-3 pt-1 pb-16 lg:pt-2 lg:pb-20"
    >
      {/* Badge Profil Anak yang Menggemaskan: angka bulat 1/2 di atas kiri kepala + nama & soal ke-berapa */}
      <div
/*  */ className={`pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-2.5 rounded-[24px] border-2 bg-white/92 py-1.5 pr-4 pl-2 shadow-[0_10px_24px_rgba(8,47,73,0.22)] backdrop-blur-sm transition-opacity duration-300 lg:bottom-5 lg:left-5 lg:gap-3 lg:pr-5 ${isLeft ? 'border-sky-300' : 'border-amber-300'
          } ${isDone ? 'opacity-0' : 'opacity-100'}`}
      >
        {/* Foto Profil Bulat + Nomor Pemain Buletan di Kiri Atas Kepala */}
        <div className="relative shrink-0">
          <div
            className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-white shadow-inner lg:h-13 lg:w-13 ${isLeft
              ? 'bg-gradient-to-b from-sky-100 to-cyan-200'
              : 'bg-gradient-to-b from-amber-100 to-orange-200'
              }`}
          >
            <img
              src={avatarUrl}
              alt={slot.student.name}
              draggable={false}
              className="h-[58px] w-[58px] max-w-none shrink-0 translate-y-1 object-contain lg:h-[68px] lg:w-[68px]"
            />
          </div>
          <span
            aria-label={`Pemain ${playerNumber}`}
            className={`gw-font-latin absolute -top-1.5 -left-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white shadow-md lg:h-7 lg:w-7 lg:text-sm ${isLeft
              ? 'bg-gradient-to-br from-sky-400 to-blue-600'
              : 'bg-gradient-to-br from-amber-400 to-orange-500'
              }`}
          >
            {playerNumber}
          </span>
        </div>

        {/* Hanya Nama Anak & Progres Soal */}
        <div className="flex flex-col leading-tight">
          <span className="gw-font-latin text-sm font-bold text-indigo-950 lg:text-lg">
            {slot.student.name}
          </span>
          <div className="mt-1 flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${questionIdx === 0 ? 'bg-amber-400 ring-2 ring-amber-200' : 'bg-emerald-500'
                }`}
              aria-hidden="true"
            />
            <span
              className={`h-2 w-2 rounded-full ${questionIdx === 1 ? 'bg-amber-400 ring-2 ring-amber-200' : 'bg-slate-300'
                }`}
              aria-hidden="true"
            />
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 lg:text-xs">
              Soal {questionIdx + 1}/2
            </span>
          </div>
        </div>
      </div>

      {/* Papan Kerang Independen Multi-Touch — menghilang halus saat sisi ini selesai duluan */}
      <div
        className={`transition-all duration-300 ${isDone ? 'pointer-events-none scale-90 opacity-0' : 'scale-100 opacity-100'
          }`}
      >
        <TracingBoard
          key={`${mode}-${slot.student.id}-q${questionIdx}-${currentNumber}`}
          mode={mode}
          number={currentNumber}
          compact
          disabled={isDone}
          onComplete={handleBoardComplete}
          onRevealComplete={onRevealComplete ? () => onRevealComplete(entry) : undefined}
          onValidStrokeStart={onValidStrokeStart}
        />
      </div>

      {/* Panel Petunjuk Contoh Huruf/Angka — ikut menghilang halus saat selesai duluan */}
      <aside
        aria-label={
          mode === 'hijaiyah'
            ? `Contoh huruf ${entry.arabLatin}`
            : `Contoh angka Arab ${entry.arabLatin}`
        }
        className={`pointer-events-none absolute right-3 bottom-3 z-10 flex flex-col items-center gap-0.5 transition-all duration-300 lg:right-5 lg:bottom-5 ${isDone ? 'scale-90 opacity-0' : 'scale-100 opacity-100'
          }`}
      >
        <div className="relative flex h-[74px] w-[74px] items-center justify-center lg:h-[104px] lg:w-[104px] xl:h-[124px] xl:w-[124px]">
          <img
            src={GUIDED_WRITING_ASSETS.frameContoh}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
          <img
            src={entry.jadi}
            alt={
              mode === 'hijaiyah'
                ? `Contoh huruf ${entry.arabLatin}`
                : `Contoh angka ${entry.arabLatin}`
            }
            draggable={false}
            className="absolute h-[44px] w-[44px] object-contain drop-shadow lg:h-[62px] lg:w-[62px] xl:h-[74px] xl:w-[74px]"
          />
        </div>

        <div className="relative flex h-[56px] w-[108px] items-center justify-center lg:h-[78px] lg:w-[146px] xl:h-[92px] xl:w-[172px]">
          <img
            src={GUIDED_WRITING_ASSETS.frameNama}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-lg"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center leading-tight">
            <span
              dir="rtl"
              lang="ar"
              className="gw-font-arabic text-[14px] font-bold text-amber-950 lg:text-[18px] xl:text-[22px]"
            >
              {entry.arabName}
            </span>
            <span className="gw-font-latin -mt-0.5 text-[10px] font-bold text-amber-800 lg:text-[12px] xl:text-[14px]">
              {entry.arabLatin}
            </span>
          </div>
        </div>
      </aside>

      {/* Saat baru 1 murid selesai duluan: kartu bubble mutiara laut cerah tanpa kotak gelap yang memutus layar */}
      {showInlineReward && (
        <div
          className="gw-font-latin gw-modal-pop absolute inset-0 z-20 flex flex-col items-center justify-center px-5 pb-12 select-none"
          role="region"
          aria-label={`Hadiah Bintang ${slot.student.name}`}
        >
          <div
            className="relative flex flex-col items-center justify-center rounded-[40px] border-3 border-white/85 bg-gradient-to-b from-white/45 via-sky-100/28 to-cyan-200/35 px-6 py-6 backdrop-blur-md lg:px-8 lg:py-8"
            style={{
              boxShadow:
                'inset 0 10px 24px rgba(255,255,255,0.82), inset 0 -10px 20px rgba(56,189,248,0.28), 0 18px 38px rgba(8,47,73,0.24)',
            }}
          >
            <HalfRewardContent
              student={slot.student}
              partnerName={partnerName}
              partnerFinished={false}
              visibleStars={visibleStars}
              totalDurationMs={totalDurationMs}
            />
          </div>
        </div>
      )}
    </section>
  );
};

export const MultiplayerQuestionScreen: React.FC<MultiplayerQuestionScreenProps> = ({
  mode = 'angka',
  leftPlayer,
  rightPlayer,
  onQuestionComplete,
  onRevealComplete,
  onValidStrokeStart,
  onStarAppear,
  onNextPair,
}) => {
  const [finishedSides, setFinishedSides] = useState<[boolean, boolean]>([false, false]);
  const [durationsMs, setDurationsMs] = useState<[number, number]>([0, 0]);
  const [visibleStars, setVisibleStars] = useState<[number, number]>([0, 0]);
  const [bothVisibleStars, setBothVisibleStars] = useState(0);
  const [showCenterNext, setShowCenterNext] = useState(false);
  const portalTarget = useStagePortalContainer();

  const leftDone = finishedSides[0];
  const rightDone = finishedSides[1];
  const bothFinished = leftDone && rightDone;

  // Stagger bintang sementara untuk sisi kiri saat selesai lebih dulu dari temannya
  useEffect(() => {
    if (!leftDone || bothFinished) return undefined;
    const timers: number[] = [];
    for (let i = 1; i <= REWARD_CONFIG.STAR_COUNT; i += 1) {
      timers.push(
        window.setTimeout(() => {
          setVisibleStars((prev) => [i, prev[1]]);
          onStarAppear?.(i);
        }, i * REWARD_CONFIG.STAR_STAGGER_MS),
      );
    }
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [bothFinished, leftDone, onStarAppear]);

  // Stagger bintang sementara untuk sisi kanan saat selesai lebih dulu dari temannya
  useEffect(() => {
    if (!rightDone || bothFinished) return undefined;
    const timers: number[] = [];
    for (let i = 1; i <= REWARD_CONFIG.STAR_COUNT; i += 1) {
      timers.push(
        window.setTimeout(() => {
          setVisibleStars((prev) => [prev[0], i]);
          onStarAppear?.(i);
        }, i * REWARD_CONFIG.STAR_STAGGER_MS),
      );
    }
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [bothFinished, rightDone, onStarAppear]);

  // Setelah KEDUA murid selesai: tampilkan 1 lengkung 5 bintang gabungan + tombol Selanjutnya di tengah
  useEffect(() => {
    if (!bothFinished) return undefined;
    audioManager.playVictoryMusic();
    const timers: number[] = [];

    for (let i = 1; i <= REWARD_CONFIG.STAR_COUNT; i += 1) {
      timers.push(
        window.setTimeout(() => {
          setBothVisibleStars(i);
          onStarAppear?.(i);
        }, i * REWARD_CONFIG.STAR_STAGGER_MS),
      );
    }

    timers.push(
      window.setTimeout(
        () => {
          setShowCenterNext(true);
        },
        REWARD_CONFIG.STAR_COUNT * REWARD_CONFIG.STAR_STAGGER_MS +
        REWARD_CONFIG.NEXT_BUTTON_DELAY_AFTER_STARS_MS,
      ),
    );

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [bothFinished, onStarAppear]);

  const handleSideFinishAll = (side: 0 | 1, elapsedMs: number) => {
    setDurationsMs((prev) => {
      const next: [number, number] = [...prev] as [number, number];
      next[side] = elapsedMs;
      return next;
    });
    setFinishedSides((prev) => {
      const next: [boolean, boolean] = [...prev] as [boolean, boolean];
      next[side] = true;
      return next;
    });
  };

  const backdropClasses = REWARD_CONFIG.USE_BACKDROP_BLUR
    ? `${REWARD_CONFIG.BACKDROP_DIM_CLASS} ${REWARD_CONFIG.BACKDROP_BLUR_CLASS}`
    : REWARD_CONFIG.BACKDROP_DIM_CLASS;

  return (
    <div className="gw-screen-enter relative grid min-h-0 flex-1 w-full grid-cols-2 overflow-hidden">
      <SplitPlayerPane
        mode={mode}
        side={0}
        slot={leftPlayer}
        partnerName={rightPlayer.student.name}
        isDone={leftDone}
        showInlineReward={leftDone && !bothFinished}
        visibleStars={visibleStars[0]}
        totalDurationMs={durationsMs[0]}
        onQuestionComplete={onQuestionComplete}
        onRevealComplete={onRevealComplete}
        onPlayerFinishAll={handleSideFinishAll}
        onValidStrokeStart={onValidStrokeStart}
      />

      <SplitPlayerPane
        mode={mode}
        side={1}
        slot={rightPlayer}
        partnerName={leftPlayer.student.name}
        isDone={rightDone}
        showInlineReward={rightDone && !bothFinished}
        visibleStars={visibleStars[1]}
        totalDurationMs={durationsMs[1]}
        onQuestionComplete={onQuestionComplete}
        onRevealComplete={onRevealComplete}
        onPlayerFinishAll={handleSideFinishAll}
        onValidStrokeStart={onValidStrokeStart}
      />

      {/* Garis pembatas tengah split screen yang halus */}
      <div
        aria-hidden="true"
        className="gw-split-divider pointer-events-none absolute top-2 bottom-2 left-1/2 z-30 w-[4px] -translate-x-1/2 rounded-full bg-gradient-to-b from-white/35 via-amber-200 to-white/35 shadow-[0_0_20px_rgba(255,255,255,0.75)]"
      />

      {/* Setelah KEDUA murid selesai: full-screen overlay gelembung laut dengan 2 kartu hasil murid & 5 bintang gabungan */}
      {bothFinished &&
        createPortal(
          <div
            className={`gw-font-latin gw-screen-enter fixed inset-0 z-50 flex flex-col items-center justify-center px-6 py-6 select-none ${backdropClasses}`}
            role="dialog"
            aria-modal="true"
            aria-label="Hadiah Bintang Multiplayer"
          >
            <div
              className="gw-modal-pop relative flex w-full max-w-[840px] flex-col items-center rounded-[46px] border-3 border-white/85 bg-gradient-to-b from-white/50 via-sky-100/28 to-cyan-200/38 px-7 py-6 backdrop-blur-md lg:px-12 lg:py-7"
              style={{
                boxShadow:
                  'inset 0 10px 26px rgba(255,255,255,0.85), inset 0 -10px 22px rgba(56,189,248,0.32), 0 22px 50px rgba(8,47,73,0.48)',
              }}
            >
              {/* Kilau gelembung laut */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-8 h-5 w-20 -rotate-12 rounded-full bg-white/75 blur-[1.5px]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-9 left-6 h-3 w-3 rounded-full bg-white/85"
              />

              {/* Pita Emas Ucapan Hebat Sekali */}
              <div className="relative z-10 inline-flex items-center gap-2 rounded-full border-3 border-white/95 bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 px-6 py-1.5 text-base font-bold text-amber-950 shadow-[0_8px_22px_rgba(245,158,11,0.45)] lg:px-7 lg:text-xl">
                <Trophy className="h-5 w-5 shrink-0 text-amber-800" />
                <span>Hebat Sekali! Kalian Berdua Juara!</span>
              </div>

              {/* 2 Kartu Profil Hasil Murid yang Berimbang & Menggemaskan */}
              <div className="relative z-10 mt-3.5 grid w-full max-w-[600px] grid-cols-2 gap-3.5 sm:gap-5">
                {[
                  {
                    player: leftPlayer.student,
                    durationMs: durationsMs[0],
                    borderClass: 'border-sky-300',
                    pillBg: 'bg-sky-100 text-sky-900',
                    avatarBg: 'from-sky-100 to-cyan-200',
                  },
                  {
                    player: rightPlayer.student,
                    durationMs: durationsMs[1],
                    borderClass: 'border-amber-300',
                    pillBg: 'bg-amber-100 text-amber-900',
                    avatarBg: 'from-amber-100 to-orange-200',
                  },
                ].map((item, idx) => (
                  <div
                    key={item.player.id}
                    className={`flex items-center gap-3 rounded-[28px] border-3 ${item.borderClass} bg-white/95 px-3.5 py-2.5 shadow-[0_12px_28px_rgba(8,47,73,0.26)] lg:px-4 lg:py-3`}
                  >
                    <div
                      className={`flex h-13 w-13 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-gradient-to-b ${item.avatarBg} shadow-inner lg:h-16 lg:w-16`}
                    >
                      <img
                        src={getStudentAvatarUrl(item.player.id, item.player.gender)}
                        alt={item.player.name}
                        draggable={false}
                        className="h-[66px] w-[66px] max-w-none shrink-0 translate-y-1 object-contain lg:h-[80px] lg:w-[80px]"
                      />
                    </div>
                    <div className="min-w-0 flex-1 text-left leading-tight">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold lg:text-xs ${item.pillBg}`}
                      >
                        Pemain {idx + 1}
                      </span>
                      <div className="gw-font-latin mt-0.5 truncate text-base font-bold text-indigo-950 lg:text-xl">
                        {item.player.name}
                      </div>
                      <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 lg:text-xs">
                        <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-700" />
                        <span>2 Soal • {(item.durationMs / 1000).toFixed(1)} dtk</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Satu set 5 Bintang Melengkung Cantik Gabungan dengan Sorot Cahaya */}
              <div className="relative z-10 mt-2 flex items-center justify-center pb-3 -space-x-14 lg:-space-x-20 xl:-space-x-24">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute h-28 w-72 rounded-full bg-amber-300/30 blur-2xl lg:h-36 lg:w-96"
                />
                {FULL_STAR_ARC_LAYOUT.map((arc, idx) => {
                  const isShown = idx < bothVisibleStars;
                  return (
                    <div
                      key={idx}
                      className={`relative flex shrink-0 items-center justify-center ${arc.sizeClass}`}
                      style={{
                        transform: `translateY(${arc.translateY}px) rotate(${arc.rotateDeg}deg)`,
                      }}
                    >
                      {isShown && (
                        <img
                          src={GUIDED_WRITING_ASSETS.icons.star}
                          alt={`Bintang ${idx + 1}`}
                          draggable={false}
                          className="gw-star-spring h-full w-full object-contain drop-shadow-[0_14px_24px_rgba(15,23,42,0.5)]"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="relative z-10 flex min-h-[80px] items-center justify-center lg:min-h-[92px]">
                {showCenterNext && (
                  <button
                    type="button"
                    onClick={onNextPair}
                    aria-label="Selanjutnya"
                    className="gw-modal-pop gw-next-pulse relative flex h-[76px] w-[230px] cursor-pointer items-center justify-center transition-transform active:scale-95 focus:outline-none lg:h-[88px] lg:w-[270px]"
                  >
                    <img
                      src={GUIDED_WRITING_ASSETS.icons.frameNext}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      className="h-[126px] w-[230px] max-w-none shrink-0 object-contain drop-shadow-2xl lg:h-[146px] lg:w-[270px]"
                    />
                    <span
                      className="gw-font-latin pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center text-2xl font-bold text-white lg:text-[28px]"
                      style={{
                        top: '48.4%',
                        textShadow: '0 3px 0 rgba(15, 23, 42, 0.45)',
                      }}
                    >
                      Selanjutnya
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>,
          portalTarget,
        )}
    </div>
  );
};
