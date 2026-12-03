import React, { useEffect, useState } from 'react';
import { GUIDED_WRITING_ASSETS } from '../assets';

interface MenuScreenProps {
  onSelectArabicNumbers: () => void;
  onComingSoonClick?: () => void;
}

export const MenuScreen: React.FC<MenuScreenProps> = ({
  onSelectArabicNumbers,
  onComingSoonClick,
}) => {
  const [showComingSoon, setShowComingSoon] = useState(false);

  useEffect(() => {
    if (!showComingSoon) return undefined;
    const timer = window.setTimeout(() => {
      setShowComingSoon(false);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [showComingSoon]);

  const handleHijaiyahClick = () => {
    setShowComingSoon(true);
    onComingSoonClick?.();
  };

  return (
    <div className="gw-screen-enter relative flex h-full w-full flex-col items-center justify-center px-16 pt-28 pb-12">
      {showComingSoon && (
        <div
          role="status"
          aria-live="polite"
          className="gw-toast-slide absolute top-[176px] left-1/2 z-30 rounded-full border-4 border-amber-400 bg-amber-50 px-10 py-4 text-[30px] font-bold text-amber-950 shadow-2xl"
        >
          Segera hadir
        </div>
      )}

      <div className="flex items-center justify-center gap-14">
        {/* Kartu Huruf Hijaiyah */}
        <button
          type="button"
          onClick={handleHijaiyahClick}
          aria-label="Huruf Hijaiyah - Segera hadir"
          className="group flex min-h-[420px] w-[440px] cursor-pointer flex-col items-center justify-between rounded-[48px] border-8 border-amber-300/90 bg-white/90 p-9 shadow-2xl transition-transform duration-150 hover:scale-[1.03] active:scale-95 focus:outline-none"
        >
          <div className="flex h-[270px] w-full items-center justify-center">
            <img
              src={GUIDED_WRITING_ASSETS.menuHijaiyah}
              alt="Huruf Hijaiyah"
              draggable={false}
              className="h-full w-full object-contain drop-shadow-md transition-transform duration-150 group-hover:scale-105"
            />
          </div>
          <span className="gw-font-latin mt-4 text-[40px] font-bold text-indigo-950">
            Huruf Hijaiyah
          </span>
        </button>

        {/* Kartu Angka Arab */}
        <button
          type="button"
          onClick={onSelectArabicNumbers}
          aria-label="Angka Arab"
          className="group flex min-h-[420px] w-[440px] cursor-pointer flex-col items-center justify-between rounded-[48px] border-8 border-amber-400 bg-white/95 p-9 shadow-2xl transition-transform duration-150 hover:scale-[1.03] active:scale-95 focus:outline-none"
        >
          <div className="flex h-[270px] w-full items-center justify-center">
            <img
              src={GUIDED_WRITING_ASSETS.menuAngka}
              alt="Angka Arab"
              draggable={false}
              className="h-full w-full object-contain drop-shadow-md transition-transform duration-150 group-hover:scale-105"
            />
          </div>
          <span className="gw-font-latin mt-4 text-[40px] font-bold text-indigo-950">
            Angka Arab
          </span>
        </button>
      </div>
    </div>
  );
};
