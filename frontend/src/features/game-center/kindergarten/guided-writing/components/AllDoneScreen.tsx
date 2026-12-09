import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { GUIDED_WRITING_ASSETS } from '../assets';
import { audioManager } from '../audio/AudioManager';
import { HALF_STAR_ARC_LAYOUT } from '../constants';

interface AllDoneScreenProps {
  className?: string;
  totalStudents: number;
  onReset: () => void;
  onChangeClass: () => void;
}

export const AllDoneScreen: React.FC<AllDoneScreenProps> = ({
  className,
  totalStudents,
  onReset,
  onChangeClass,
}) => {
  const { star, textboxBlue, textboxRed } = GUIDED_WRITING_ASSETS.icons;
  const [visibleStars, setVisibleStars] = useState(0);

  useEffect(() => {
    audioManager.playVictoryMusic();

    const timers: number[] = [];
    for (let i = 1; i <= HALF_STAR_ARC_LAYOUT.length; i += 1) {
      const id = window.setTimeout(() => {
        setVisibleStars(i);
      }, i * 130);
      timers.push(id);
    }
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return (
    <div className="gw-screen-enter flex min-h-0 flex-1 w-full flex-col items-center justify-center px-6 py-6">
      <div
        className="gw-modal-pop relative flex w-full max-w-[780px] flex-col items-center rounded-[46px] border-3 border-white/85 bg-gradient-to-b from-white/52 via-sky-100/28 to-cyan-200/38 px-8 py-7 text-center backdrop-blur-md lg:px-14 lg:py-9"
        style={{
          boxShadow:
            'inset 0 12px 28px rgba(255,255,255,0.88), inset 0 -10px 24px rgba(56,189,248,0.34), 0 24px 52px rgba(8,47,73,0.34)',
        }}
      >
        {/* Kilau gelembung laut & dekorasi kemenangan */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-4 left-9 h-6 w-24 -rotate-12 rounded-full bg-white/80 blur-[1.5px]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-10 left-7 h-3 w-3 rounded-full bg-white/90"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-6 right-10 h-3.5 w-3.5 rounded-full bg-amber-200/90 shadow-[0_0_10px_rgba(253,224,71,0.9)]"
        />

        {/* Pita Emas Kemenangan */}
        <div className="relative z-10 mb-2 inline-flex items-center gap-2 rounded-full border-3 border-white/95 bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 px-6 py-1.5 text-sm font-bold text-amber-950 shadow-[0_8px_22px_rgba(245,158,11,0.45)] lg:text-lg">
          <Trophy className="h-5 w-5 shrink-0 text-amber-800" />
          <span>Hore! Misi Menulis Selesai!</span>
        </div>

        {/* 5 Bintang Kemenangan Melengkung dengan Sorot Cahaya Emas */}
        <div className="relative z-10 mt-1 mb-3 flex items-center justify-center pb-3 -space-x-10 lg:-space-x-14 xl:-space-x-16">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute h-24 w-64 rounded-full bg-amber-300/35 blur-2xl lg:h-32 lg:w-88"
          />
          {HALF_STAR_ARC_LAYOUT.map((arc, idx) => {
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
                    src={star}
                    alt={`Bintang ${idx + 1}`}
                    draggable={false}
                    className="gw-star-spring h-full w-full object-contain drop-shadow-[0_12px_22px_rgba(15,23,42,0.45)]"
                  />
                )}
              </div>
            );
          })}
        </div>

        <h2
          className="gw-font-latin relative z-10 mb-3 text-3xl font-bold text-white lg:text-5xl"
          style={{
            textShadow: '0 4px 0 #0c4a6e, 0 8px 18px rgba(15, 23, 42, 0.45)',
          }}
        >
          Semua murid sudah maju!
        </h2>

        <div className="relative z-10 mb-6 inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/94 px-6 py-2 text-base font-bold text-indigo-950 shadow-md lg:text-xl">
          <Sparkles className="h-5 w-5 shrink-0 text-amber-500" />
          <span>
            Hebat! Seluruh {totalStudents} murid{className ? ` di ${className}` : ''} telah
            menyelesaikan latihan menulis.
          </span>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tap');
              onChangeClass();
            }}
            aria-label="Ganti kelas"
            className="relative flex min-h-[96px] h-[96px] w-[192px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:w-[208px] lg:w-[224px]"
          >
            <img
              src={textboxBlue}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[107px] w-[192px] max-w-none shrink-0 object-contain drop-shadow-xl sm:h-[116px] sm:w-[208px] lg:h-[125px] lg:w-[224px]"
            />
            <span
              className="gw-font-latin pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1.5 px-4 text-[17px] leading-none font-bold text-white sm:text-[18px] lg:text-[20px]"
              style={{
                top: '48.5%',
                textShadow: '0 2px 0 rgba(15, 23, 42, 0.65), 0 0 8px rgba(15, 23, 42, 0.35)',
              }}
            >
              <ArrowLeftRight className="h-4 w-4 shrink-0 stroke-[2.8] lg:h-5 lg:w-5" />
              <span>Ganti Kelas</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tap');
              onReset();
            }}
            aria-label="Reset daftar murid"
            className="relative flex min-h-[96px] h-[96px] w-[192px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:w-[208px] lg:w-[224px]"
          >
            <img
              src={textboxRed}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[107px] w-[192px] max-w-none shrink-0 object-contain drop-shadow-xl sm:h-[116px] sm:w-[208px] lg:h-[125px] lg:w-[224px]"
            />
            <span
              className="gw-font-latin pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1.5 px-4 text-[17px] leading-none font-bold text-white sm:text-[18px] lg:text-[20px]"
              style={{
                top: '48.5%',
                textShadow: '0 2px 0 rgba(127, 29, 29, 0.72), 0 0 8px rgba(15, 23, 42, 0.35)',
              }}
            >
              <RotateCcw className="h-4 w-4 shrink-0 stroke-[2.8] lg:h-5 lg:w-5" />
              <span>Reset</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
