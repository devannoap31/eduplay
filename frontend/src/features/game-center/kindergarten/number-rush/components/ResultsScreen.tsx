import React, { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { Award, CheckCircle2, Sparkles, Trophy, XCircle } from 'lucide-react';
import { NUMBER_RUSH_ASSETS } from '../assets';
import { calculateAccuracy } from '../math.generator';
import type { ArenaStats, GameResultSummary } from '../types';
import { MATH_MODE_OPTIONS } from '../wave.config';
import { FramedActionButton, IconBubbleButton } from './UiIconButton';

interface ResultsScreenProps {
  summary: GameResultSummary;
  onReplay: () => void;
  onBackToMenu: () => void;
  onExitToGameCenter: () => void;
}

function getMultiplayerWinner(players: ArenaStats[]): {
  isTie: boolean;
  winnerIndex: 0 | 1 | null;
  winnerName: string | null;
} {
  if (players.length < 2) {
    return { isTie: false, winnerIndex: null, winnerName: null };
  }
  const [p1, p2] = players;
  if (p1.score > p2.score) {
    return { isTie: false, winnerIndex: 0, winnerName: p1.playerName };
  }
  if (p2.score > p1.score) {
    return { isTie: false, winnerIndex: 1, winnerName: p2.playerName };
  }
  return { isTie: true, winnerIndex: null, winnerName: null };
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  summary,
  onReplay,
  onBackToMenu,
  onExitToGameCenter,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const anim = animate(el, {
      scale: [0.9, 1],
      opacity: [0, 1],
      duration: 420,
      ease: 'outBack',
    });
    return () => {
      anim.cancel();
    };
  }, []);

  const mathModeLabel =
    MATH_MODE_OPTIONS.find((m) => m.id === summary.mathMode)?.title ??
    summary.mathMode;
  const isMultiplayer = summary.playerMode === 'multiplayer';
  const winnerInfo = getMultiplayerWinner(summary.players);

  return (
    <div
      data-testid="results-screen"
      className="relative w-full h-full flex flex-col items-center justify-between overflow-hidden bg-sky-950 text-white p-3 md:p-6 2xl:p-10 font-kid-body"
    >
      <img
        src={NUMBER_RUSH_ASSETS.background}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />
      <img
        src={NUMBER_RUSH_ASSETS.oceanSurface}
        alt=""
        draggable={false}
        className="absolute top-0 left-0 w-full h-[22%] object-cover object-bottom opacity-85 pointer-events-none"
      />
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px] pointer-events-none" />

      {/* Top Navigation Icons matching Guided Writing */}
      <div className="relative z-20 w-full max-w-6xl 2xl:max-w-[2400px] flex items-center justify-between shrink-0">
        <IconBubbleButton
          icon="home"
          label="Kembali ke Game Center"
          testId="btn-exit-game-center"
          onClick={onExitToGameCenter}
        />
        <IconBubbleButton
          icon="previous"
          label="Kembali ke Menu Number Rush"
          onClick={onBackToMenu}
        />
      </div>

      {/* Main Summary Card — Fits inside 1 screen without scroll on desktop & 4K IFP */}
      <div
        ref={cardRef}
        className="relative z-20 w-full max-w-6xl 2xl:max-w-[2400px] flex-1 min-h-0 my-2 md:my-4 flex flex-col justify-between rounded-3xl bg-slate-900/85 backdrop-blur-md border-2 border-cyan-300/45 shadow-[0_24px_70px_rgba(0,12,32,0.75)] p-4 md:p-7 2xl:p-12 overflow-y-auto md:overflow-visible"
      >
        {/* Header */}
        <div className="text-center shrink-0">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 text-xs md:text-sm 2xl:text-2xl font-black mb-2">
            <Sparkles className="w-4 h-4 2xl:w-6 2xl:h-6" />
            <span>
              Mode {mathModeLabel} • Durasi {summary.durationSeconds} Detik
            </span>
          </div>

          <h2 className="font-kid-display text-2xl md:text-4xl 2xl:text-6xl font-bold text-white">
            Permainan Selesai!
          </h2>

          {isMultiplayer && (
            <div
              data-testid="multiplayer-winner-banner"
              className="mt-2.5 inline-flex items-center gap-3 px-6 py-2 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-300 text-slate-950 font-black text-base md:text-2xl 2xl:text-4xl shadow-lg"
            >
              <Trophy className="w-6 h-6 md:w-8 md:h-8 2xl:w-11 2xl:h-11 shrink-0" />
              <span>
                {winnerInfo.isTie
                  ? 'Hasil Seri! Kedua Pemain Sama Kuat!'
                  : `Pemenang: ${winnerInfo.winnerName}!`}
              </span>
            </div>
          )}
        </div>

        {/* Player Cards */}
        <div
          className={`grid gap-4 md:gap-6 2xl:gap-10 my-auto py-3 ${
            isMultiplayer
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1 max-w-2xl 2xl:max-w-4xl mx-auto w-full'
          }`}
        >
          {summary.players.map((player, idx) => {
            const accuracy = calculateAccuracy(
              player.correctCount,
              player.missCount,
            );
            const isWinner = isMultiplayer && winnerInfo.winnerIndex === idx;

            return (
              <div
                key={player.playerId}
                data-testid={`result-player-${idx}`}
                className={`rounded-3xl p-4 md:p-6 2xl:p-10 border-2 ${
                  isWinner
                    ? 'bg-gradient-to-br from-amber-500/25 to-cyan-500/20 border-amber-300 shadow-[0_0_32px_rgba(252,211,77,0.3)]'
                    : 'bg-white/10 border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div>
                    <span className="text-xs md:text-sm 2xl:text-xl font-extrabold uppercase tracking-wider text-cyan-200">
                      {isMultiplayer ? `Pemain ${idx + 1}` : 'Peserta'}
                    </span>
                    <h3 className="font-kid-display text-xl md:text-3xl 2xl:text-5xl font-bold text-white">
                      {player.playerName}
                    </h3>
                  </div>
                  {isWinner ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-300 text-slate-950 text-xs md:text-sm 2xl:text-2xl font-black">
                      <Award className="w-4 h-4 2xl:w-6 2xl:h-6" />
                      Juara
                    </span>
                  ) : isMultiplayer && winnerInfo.isTie ? (
                    <span className="px-3 py-1 rounded-full bg-cyan-300 text-slate-950 text-xs md:text-sm 2xl:text-2xl font-black">
                      Seri
                    </span>
                  ) : null}
                </div>

                {/* Big Score */}
                <div className="rounded-2xl bg-slate-950/60 border border-white/15 p-3 md:p-4 2xl:p-6 text-center mb-3 md:mb-4">
                  <span className="block text-xs md:text-sm 2xl:text-xl font-bold text-cyan-200">
                    Skor Akhir
                  </span>
                  <span className="text-4xl md:text-6xl 2xl:text-8xl font-black text-amber-300 tabular-nums">
                    {player.score}
                  </span>
                </div>

                {/* Stat Metrics Grid */}
                <div className="grid grid-cols-2 gap-2.5 md:gap-3 text-sm md:text-base 2xl:text-2xl">
                  <div className="rounded-2xl bg-emerald-500/20 border border-emerald-300/35 p-2.5 md:p-3 flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 2xl:w-8 2xl:h-8 text-emerald-300 shrink-0" />
                    <div>
                      <span className="block text-xs 2xl:text-lg text-emerald-100/80">
                        Total Benar
                      </span>
                      <strong className="font-black text-white tabular-nums">
                        {player.correctCount}
                      </strong>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-rose-500/20 border border-rose-300/35 p-2.5 md:p-3 flex items-center gap-2.5">
                    <XCircle className="w-5 h-5 md:w-6 md:h-6 2xl:w-8 2xl:h-8 text-rose-300 shrink-0" />
                    <div>
                      <span className="block text-xs 2xl:text-lg text-rose-100/80">
                        Total Miss
                      </span>
                      <strong className="font-black text-white tabular-nums">
                        {player.missCount}
                      </strong>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-sky-500/20 border border-sky-300/35 p-2.5 md:p-3">
                    <span className="block text-xs 2xl:text-lg text-sky-100/80">
                      Wave Selesai
                    </span>
                    <strong className="font-black text-white tabular-nums">
                      {player.completedWaves} / 3 (Wave {player.currentWave})
                    </strong>
                  </div>

                  <div className="rounded-2xl bg-violet-500/20 border border-violet-300/35 p-2.5 md:p-3">
                    <span className="block text-xs 2xl:text-lg text-violet-100/80">
                      Akurasi
                    </span>
                    <strong className="font-black text-white tabular-nums">
                      {accuracy}%
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Actions using EduPlay frame assets */}
        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-7 pt-1 shrink-0">
          <FramedActionButton
            variant="play"
            label="Main Lagi"
            showPlayGlyph
            testId="btn-replay"
            onClick={onReplay}
          />
          <FramedActionButton
            variant="next"
            label="Menu Number Rush"
            testId="btn-back-to-menu"
            onClick={onBackToMenu}
          />
        </div>
      </div>
    </div>
  );
};
