import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { GUIDED_WRITING_ASSETS } from '../assets';
import { REWARD_CONFIG } from '../constants';
import { Student } from '../types';

interface RewardOverlayProps {
  student: Student;
  number: number;
  onStarAppear?: (starIndex: number) => void;
  onNext: () => void;
}

const STAR_ARC_LAYOUT = [
  {
    sizeClass: 'h-[165px] w-[165px] lg:h-[215px] lg:w-[215px] xl:h-[250px] xl:w-[250px]',
    translateY: 48,
    rotateDeg: -16,
  },
  {
    sizeClass: 'h-[195px] w-[195px] lg:h-[250px] lg:w-[250px] xl:h-[290px] xl:w-[290px]',
    translateY: 14,
    rotateDeg: -8,
  },
  {
    sizeClass: 'h-[225px] w-[225px] lg:h-[285px] lg:w-[285px] xl:h-[330px] xl:w-[330px]',
    translateY: -6,
    rotateDeg: 0,
  },
  {
    sizeClass: 'h-[195px] w-[195px] lg:h-[250px] lg:w-[250px] xl:h-[290px] xl:w-[290px]',
    translateY: 14,
    rotateDeg: 8,
  },
  {
    sizeClass: 'h-[165px] w-[165px] lg:h-[215px] lg:w-[215px] xl:h-[250px] xl:w-[250px]',
    translateY: 48,
    rotateDeg: 16,
  },
] as const;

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

  return createPortal(
    <div
      className={`gw-font-latin fixed inset-0 z-50 flex flex-col items-center justify-center px-6 py-6 select-none ${backdropClasses}`}
      role="dialog"
      aria-modal="true"
      aria-label="Hadiah Bintang"
    >
      <div className="flex flex-col items-center justify-center gap-4 lg:gap-6">
        {/* Teks ucapan ringkas di atas bintang */}
        <div className="gw-modal-pop text-center">
          <span className="inline-block rounded-full bg-emerald-400/95 px-6 py-1.5 text-base font-bold text-emerald-950 shadow-lg lg:text-xl">
            Hebat Sekali, {student.name}!
          </span>
          <h2
            className="gw-font-latin mt-2 text-2xl font-bold text-white lg:text-3xl xl:text-4xl"
            style={{
              textShadow: '0 4px 0 #0c4a6e, 0 8px 18px rgba(15, 23, 42, 0.55)',
            }}
          >
            Kamu Berhasil Menulis Angka {number}!
          </h2>
        </div>

        {/* 5 Bintang Besar Melengkung Cantik, Jarak Mepet */}
        <div className="flex items-center justify-center pb-8 -space-x-14 lg:-space-x-18 xl:-space-x-20">
          {STAR_ARC_LAYOUT.map((arc, idx) => {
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
                    className="gw-star-spring h-full w-full object-contain drop-shadow-[0_14px_24px_rgba(15,23,42,0.5)]"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Tombol Selanjutnya memakai frame-next.svg ukuran proporsional */}
        <div className="flex h-[84px] items-center justify-center lg:h-[96px]">
          {showNextButton && (
            <button
              type="button"
              onClick={onNext}
              aria-label="Selanjutnya"
              className="gw-modal-pop gw-next-pulse relative flex h-[78px] w-[235px] cursor-pointer items-center justify-center transition-transform active:scale-95 focus:outline-none lg:h-[92px] lg:w-[275px]"
            >
              <img
                src={GUIDED_WRITING_ASSETS.icons.frameNext}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="h-[130px] w-[235px] max-w-none shrink-0 object-contain drop-shadow-2xl lg:h-[153px] lg:w-[275px]"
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
    document.body,
  );
};
