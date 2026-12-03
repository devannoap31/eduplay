import React, { useEffect, useState } from 'react';
import { GUIDED_WRITING_ASSETS } from '../assets';
import { REWARD_CONFIG } from '../constants';
import { Student } from '../types';

interface RewardOverlayProps {
  student: Student;
  number: number;
  onStarAppear?: (starIndex: number) => void;
  onNext: () => void;
}

export const RewardOverlay: React.FC<RewardOverlayProps> = ({
  student,
  number,
  onStarAppear,
  onNext,
}) => {
  const [visibleStars, setVisibleStars] = useState(0);
  const [showNextButton, setShowNextButton] = useState(false);

  useEffect(() => {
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
  }, [number, student.id, onStarAppear]);

  const backdropClasses = REWARD_CONFIG.USE_BACKDROP_BLUR
    ? `${REWARD_CONFIG.BACKDROP_DIM_CLASS} ${REWARD_CONFIG.BACKDROP_BLUR_CLASS}`
    : REWARD_CONFIG.BACKDROP_DIM_CLASS;

  return (
    <div
      className={`fixed inset-0 z-40 flex flex-col items-center justify-center px-12 pt-20 ${backdropClasses}`}
      role="dialog"
      aria-modal="true"
      aria-label="Hadiah Bintang"
    >
      <div className="gw-modal-pop flex flex-col items-center rounded-[56px] border-8 border-amber-300 bg-gradient-to-b from-amber-50/95 to-white/95 px-20 py-12 text-center shadow-2xl">
        <span className="mb-2 rounded-full bg-emerald-100 px-8 py-2 text-[28px] font-bold text-emerald-800">
          Hebat Sekali, {student.name}!
        </span>
        <h2 className="gw-font-latin mb-8 text-[52px] font-bold text-indigo-950">
          Kamu Berhasil Menulis Angka {number}!
        </h2>

        {/* 5 Bintang Berurutan */}
        <div className="mb-8 flex items-center justify-center gap-6">
          {Array.from({ length: REWARD_CONFIG.STAR_COUNT }).map((_, idx) => {
            const isShown = idx < visibleStars;
            return (
              <div key={idx} className="flex h-[132px] w-[132px] items-center justify-center">
                {isShown ? (
                  <img
                    src={GUIDED_WRITING_ASSETS.icons.star}
                    alt={`Bintang ${idx + 1}`}
                    draggable={false}
                    className="gw-star-spring h-full w-full object-contain drop-shadow-xl"
                  />
                ) : (
                  <div className="h-24 w-24 rounded-full border-4 border-dashed border-amber-200/80 bg-amber-100/40" />
                )}
              </div>
            );
          })}
        </div>

        {/* Tombol Selanjutnya (frame-next.svg + teks Selanjutnya) */}
        <div className="flex h-[160px] items-center justify-center">
          {showNextButton && (
            <button
              type="button"
              onClick={onNext}
              aria-label="Selanjutnya"
              className="gw-modal-pop gw-next-pulse relative flex h-[150px] w-[420px] cursor-pointer items-center justify-center transition-transform active:scale-95 focus:outline-none"
            >
              <img
                src={GUIDED_WRITING_ASSETS.icons.frameNext}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="h-full w-full object-contain drop-shadow-xl"
              />
              <span
                className="gw-font-latin pointer-events-none absolute inset-0 flex items-center justify-center pb-2 text-[44px] font-bold text-white"
                style={{
                  textShadow: '0 4px 0 rgba(15, 23, 42, 0.45)',
                }}
              >
                Selanjutnya
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
