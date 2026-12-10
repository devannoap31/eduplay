import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Award, Sparkles } from 'lucide-react';
import { GUIDED_WRITING_ASSETS, getStudentAvatarUrl } from '../assets';
import { audioManager } from '../audio/AudioManager';
import { FULL_STAR_ARC_LAYOUT, REWARD_CONFIG } from '../constants';
import { Student } from '../types';
import { useStagePortalContainer } from '../utils/stagePortalContext';

interface RewardOverlayProps {
  student: Student;
  subtitle: string;
  onStarAppear?: (starIndex: number) => void;
  onNext: () => void;
}

export const RewardOverlay: React.FC<RewardOverlayProps> = ({
  student,
  subtitle,
  onStarAppear,
  onNext,
}) => {
  const [visibleStars, setVisibleStars] = useState(0);
  const [showNextButton, setShowNextButton] = useState(false);
  const portalTarget = useStagePortalContainer();
  const avatarUrl = getStudentAvatarUrl(student.id, student.gender);

  useEffect(() => {
    audioManager.playVictoryMusic();

    const timers: number[] = [];

    for (let i = 1; i <= REWARD_CONFIG.STAR_COUNT; i += 1) {
      const starTimer = window.setTimeout(() => {
        setVisibleStars(i);
        onStarAppear?.(i);
      }, i * REWARD_CONFIG.STAR_STAGGER_MS);
      timers.push(starTimer);
    }

    const nextTimer = window.setTimeout(
      () => {
        setShowNextButton(true);
      },
      REWARD_CONFIG.STAR_COUNT * REWARD_CONFIG.STAR_STAGGER_MS +
      REWARD_CONFIG.NEXT_BUTTON_DELAY_AFTER_STARS_MS,
    );
    timers.push(nextTimer);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [subtitle, student.id, onStarAppear]);

  const backdropClasses = REWARD_CONFIG.USE_BACKDROP_BLUR
    ? `${REWARD_CONFIG.BACKDROP_DIM_CLASS} ${REWARD_CONFIG.BACKDROP_BLUR_CLASS}`
    : REWARD_CONFIG.BACKDROP_DIM_CLASS;

  return createPortal(
    <div
      className={`gw-font-latin gw-screen-enter fixed inset-0 z-50 flex flex-col items-center justify-center px-6 py-6 select-none ${backdropClasses}`}
      role="dialog"
      aria-modal="true"
      aria-label="Hadiah Bintang"
    >
      <div
        className="gw-modal-pop relative flex w-full max-w-[760px] flex-col items-center rounded-[44px] border-3 border-white/85 bg-gradient-to-b from-white/50 via-sky-100/28 to-cyan-200/38 px-7 py-6 backdrop-blur-md lg:px-12 lg:py-7"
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

        {/* Pita Ucapan Hebat Sekali */}
        <div className="relative z-10 inline-flex items-center gap-2 rounded-full border-3 border-white/95 bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 px-6 py-1.5 text-base font-bold text-amber-950 shadow-[0_8px_22px_rgba(245,158,11,0.45)] lg:px-7 lg:text-xl">
          <Sparkles className="h-5 w-5 shrink-0 text-amber-800" />
          <span>Hebat Sekali, {student.name}!</span>
        </div>

        {/* Kartu Profil Hasil Murid */}
        <div className="relative z-10 mt-3.5 flex items-center gap-3.5 rounded-[28px] border-3 border-sky-200/95 bg-white/95 py-2 pr-6 pl-3 shadow-[0_12px_28px_rgba(8,47,73,0.28)]">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-gradient-to-b from-sky-100 to-cyan-200 shadow-inner lg:h-16 lg:w-16">
            <img
              src={avatarUrl}
              alt={student.name}
              draggable={false}
              className="h-[72px] w-[72px] max-w-none shrink-0 translate-y-1 object-contain lg:h-[82px] lg:w-[82px]"
            />
          </div>
          <div className="text-left leading-tight">
            <div className="gw-font-latin text-lg font-bold text-indigo-950 lg:text-2xl">
              {student.name}
            </div>
            <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800 lg:text-sm">
              <Award className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span>{subtitle}</span>
            </div>
          </div>
        </div>

        {/* 5 Bintang Melengkung dengan Sorot Cahaya Hangat */}
        <div className="relative z-10 mt-2 flex items-center justify-center pb-3 -space-x-14 lg:-space-x-20 xl:-space-x-24">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute h-28 w-72 rounded-full bg-amber-300/30 blur-2xl lg:h-36 lg:w-96"
          />
          {FULL_STAR_ARC_LAYOUT.map((arc, idx) => {
            const isShown = idx < visibleStars;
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

        {/* Tombol Selanjutnya */}
        <div className="relative z-10 flex h-[82px] items-center justify-center lg:h-[94px]">
          {showNextButton && (
            <button
              type="button"
              onClick={onNext}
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
  );
};
