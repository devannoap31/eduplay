import React, { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import type { MathQuestion, WaveConfig } from '../types';

interface ArenaHudProps {
  playerBadgeLabel: string;
  playerName: string;
  score: number;
  missCount: number;
  waveConfig: WaveConfig;
  waveProgress: number;
  question: MathQuestion;
  isCompact: boolean;
  accentColor: 'cyan' | 'amber';
}

export const ArenaHud: React.FC<ArenaHudProps> = ({
  playerBadgeLabel,
  playerName,
  score,
  missCount,
  waveConfig,
  waveProgress,
  question,
  isCompact,
  accentColor,
}) => {
  const promptRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = promptRef.current;
    if (!el) return;
    const anim = animate(el, {
      scale: [0.92, 1],
      duration: 220,
      ease: 'outBack',
    });
    return () => {
      anim.cancel();
    };
  }, [question.id]);

  const progressPct = Math.min(100, Math.round((waveProgress / waveConfig.targetPops) * 100));
  const badgeClasses =
    accentColor === 'amber'
      ? 'bg-amber-300 text-slate-950'
      : 'bg-cyan-300 text-slate-950';

  return (
    <div
      className={`relative z-20 flex flex-col gap-1.5 md:gap-2 px-2.5 md:px-4 2xl:px-6 ${
        isCompact ? 'pt-1.5' : 'pt-2'
      }`}
    >
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-950/65 backdrop-blur-md border border-white/20 px-3 py-1.5 md:px-4 md:py-2 2xl:px-6 2xl:py-3">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`px-2 py-0.5 rounded-lg text-[10px] md:text-xs 2xl:text-lg font-black uppercase ${badgeClasses}`}
          >
            {playerBadgeLabel}
          </span>
          <span className="truncate font-extrabold text-white text-xs md:text-base 2xl:text-2xl max-w-[140px] md:max-w-[240px]">
            {playerName}
          </span>
        </div>

        {/* Wave Progress Pill */}
        <div className="flex items-center gap-2 md:gap-3">
          <div className="text-right">
            <div className="text-[10px] md:text-xs 2xl:text-lg font-black text-cyan-200 leading-tight">
              {waveConfig.label} • {waveConfig.speedBadge}
            </div>
            <div className="w-24 md:w-32 2xl:w-48 h-2 2xl:h-3.5 rounded-full bg-white/20 overflow-hidden mt-0.5">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-cyan-300 transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
          <span className="text-xs md:text-sm 2xl:text-2xl font-black text-white tabular-nums">
            {waveProgress}/{waveConfig.targetPops}
          </span>
        </div>

        {/* Score & Miss Pills */}
        <div className="flex items-center gap-2">
          <div
            data-testid="arena-score"
            className="px-2.5 py-1 rounded-xl bg-emerald-500/25 border border-emerald-300/50 text-xs md:text-sm 2xl:text-2xl font-black text-emerald-200 tabular-nums"
          >
            Skor: {score}
          </div>
          <div
            data-testid="arena-miss"
            className="px-2.5 py-1 rounded-xl bg-rose-500/25 border border-rose-300/50 text-xs md:text-sm 2xl:text-2xl font-black text-rose-200 tabular-nums"
          >
            Miss: {missCount}
          </div>
        </div>
      </div>

      {/* Prominent Math Prompt Banner */}
      <div className="flex justify-center pointer-events-none">
        <div
          ref={promptRef}
          data-testid="math-prompt"
          className={`inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-900/90 via-blue-900/90 to-cyan-900/90 border-2 border-amber-300 shadow-[0_8px_24px_rgba(0,0,0,0.45)] ${
            isCompact
              ? 'px-4 py-1.5 md:px-6 md:py-2 2xl:px-10 2xl:py-3.5'
              : 'px-6 py-2 md:px-9 md:py-3 2xl:px-14 2xl:py-5'
          }`}
        >
          <span
            className={`font-black tracking-wide text-amber-200 drop-shadow ${
              isCompact
                ? 'text-lg md:text-2xl 2xl:text-5xl'
                : 'text-2xl md:text-4xl 2xl:text-6xl'
            }`}
          >
            {question.prompt}
          </span>
        </div>
      </div>
    </div>
  );
};
