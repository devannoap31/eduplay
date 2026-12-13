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
  nextPlayersLabel?: string;
  onNextTurn: () => void;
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
  nextPlayersLabel,
  onNextTurn,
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
      className="relative w-full h-[100dvh] flex flex-col items-center justify-between overflow-hidden bg-sky-950 text-white p-2 sm:p-3 md:p-4 2xl:p-8 font-kid-body"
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
          sizeClass="h-[44px] w-[44px] sm:h-[52px] sm:w-[52px] lg:h-[60px] lg:w-[60px] 2xl:h-[90px] 2xl:w-[90px]"
          onClick={onExitToGameCenter}
        />
        <IconBubbleButton
          icon="previous"
          label="Kembali ke Menu Number Rush"
          sizeClass="h-[44px] w-[44px] sm:h-[52px] sm:w-[52px] lg:h-[60px] lg:w-[60px] 2xl:h-[90px] 2xl:w-[90px]"
          onClick={onBackToMenu}
        />
      </div>

      {/* Main Summary Card — Fits inside 1 screen without scroll */}
      <div
        ref={cardRef}
        className="relative z-20 w-full max-w-5xl 2xl:max-w-[2400px] flex-1 min-h-0 my-1.5 md:my-2 flex flex-col justify-between rounded-3xl bg-slate-900/85 backdrop-blur-md border-2 border-cyan-300/45 shadow-[0_24px_70px_rgba(0,12,32,0.75)] p-3 sm:p-4 md:p-5 2xl:p-10 overflow-hidden"
      >
        {/* Header */}
        <div className="text-center shrink-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 text-[11px] sm:text-xs md:text-sm 2xl:text-2xl font-black mb-1">
            <Sparkles className="w-3.5 h-3.5 2xl:w-6 2xl:h-6" />
            <span>
              Mode {mathModeLabel} • Durasi {summary.durationSeconds} Detik
            </span>
          </div>

          <h2 className="font-kid-display text-xl sm:text-2xl md:text-3xl 2xl:text-6xl font-bold text-white leading-tight">
            Permainan Selesai!
          </h2>

          {isMultiplayer && (
            <div
              data-testid="multiplayer-winner-banner"
              className="mt-1.5 inline-flex items-center gap-2 px-4 py-1 md:px-6 md:py-1.5 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-300 text-slate-950 font-black text-sm md:text-xl 2xl:text-4xl shadow-lg"
            >
              <Trophy className="w-5 h-5 md:w-6 md:h-6 2xl:w-11 2xl:h-11 shrink-0" />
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
          className={`grid gap-3 md:gap-4 2xl:gap-10 my-auto py-1.5 ${
            isMultiplayer
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1 max-w-3xl 2xl:max-w-5xl mx-auto w-full'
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
                className={`rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-5 2xl:p-10 border-2 ${
                  isWinner
                    ? 'bg-gradient-to-br from-amber-500/25 to-cyan-500/20 border-amber-300 shadow-[0_0_32px_rgba(252,211,77,0.3)]'
                    : 'bg-white/10 border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="text-[11px] md:text-xs 2xl:text-xl font-extrabold uppercase tracking-wider text-cyan-200 shrink-0">
                      {isMultiplayer ? `Pemain ${idx + 1}` : 'Peserta'}:
                    </span>
                    <h3 className="font-kid-display text-lg sm:text-xl md:text-2xl 2xl:text-5xl font-bold text-white truncate">
                      {player.playerName}
                    </h3>
                  </div>
                  {isWinner ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-xs md:text-sm 2xl:text-2xl font-black shrink-0">
                      <Award className="w-3.5 h-3.5 2xl:w-6 2xl:h-6" />
                      Juara
                    </span>
                  ) : isMultiplayer && winnerInfo.isTie ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-300 text-slate-950 text-xs md:text-sm 2xl:text-2xl font-black shrink-0">
                      Seri
                    </span>
                  ) : null}
                </div>

                {/* Big Score */}
                <div className="rounded-2xl bg-slate-950/60 border border-white/15 py-2 px-3 md:py-2.5 2xl:p-6 text-center mb-2.5">
                  <span className="block text-[11px] md:text-xs 2xl:text-xl font-bold text-cyan-200">
                    Skor Akhir
                  </span>
                  <span className="text-3xl sm:text-4xl md:text-5xl 2xl:text-8xl font-black text-amber-300 tabular-nums leading-none">
                    {player.score}
                  </span>
                </div>

                {/* Stat Metrics Grid */}
                <div
                  className={`grid gap-2 text-xs sm:text-sm md:text-base 2xl:text-2xl ${
                    isMultiplayer ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'
                  }`}
                >
                  <div className="rounded-xl bg-emerald-500/20 border border-emerald-300/35 p-2 md:p-2.5 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 2xl:w-8 2xl:h-8 text-emerald-300 shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-[10px] sm:text-xs 2xl:text-lg text-emerald-100/80 truncate">
                        Total Benar
                      </span>
                      <strong className="font-black text-white tabular-nums">
                        {player.correctCount}
                      </strong>
                    </div>
                  </div>

                  <div className="rounded-xl bg-rose-500/20 border border-rose-300/35 p-2 md:p-2.5 flex items-center gap-2">
                    <XCircle className="w-4 h-4 md:w-5 md:h-5 2xl:w-8 2xl:h-8 text-rose-300 shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-[10px] sm:text-xs 2xl:text-lg text-rose-100/80 truncate">
                        Total Miss
                      </span>
                      <strong className="font-black text-white tabular-nums">
                        {player.missCount}
                      </strong>
                    </div>
                  </div>

                  <div className="rounded-xl bg-sky-500/20 border border-sky-300/35 p-2 md:p-2.5">
                    <span className="block text-[10px] sm:text-xs 2xl:text-lg text-sky-100/80 truncate">
                      Wave Selesai
                    </span>
                    <strong className="font-black text-white tabular-nums">
                      {player.completedWaves}/3 (W{player.currentWave})
                    </strong>
                  </div>

                  <div className="rounded-xl bg-violet-500/20 border border-violet-300/35 p-2 md:p-2.5">
                    <span className="block text-[10px] sm:text-xs 2xl:text-lg text-violet-100/80 truncate">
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
        <div className="flex flex-col items-center gap-1 pt-1 shrink-0">
          {nextPlayersLabel && (
            <p className="text-[11px] sm:text-xs 2xl:text-lg font-bold text-cyan-200">
              Giliran berikutnya: <strong className="text-amber-300">{nextPlayersLabel}</strong>
            </p>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6">
            <FramedActionButton
              variant="play"
              label="Anak Selanjutnya"
              showPlayGlyph
              testId="btn-replay"
              onClick={onNextTurn}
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
    </div>
  );
};
