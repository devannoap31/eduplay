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
    <div className="gw-screen-enter relative flex flex-1 w-full flex-col items-center justify-center px-8 py-6">
      {showComingSoon && (
        <div
          role="status"
          aria-live="polite"
          className="gw-toast-slide absolute top-4 left-1/2 z-30 rounded-full border-4 border-amber-400 bg-amber-50 px-8 py-3 text-xl font-bold text-amber-950 shadow-2xl xl:text-2xl"
        >
          Segera hadir
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-12 lg:gap-20 xl:gap-28">
        {/* Menu Huruf Hijaiyah (pure gambar + teks tanpa frame kotak) */}
        <button
          type="button"
          onClick={handleHijaiyahClick}
          aria-label="Huruf Hijaiyah - Segera hadir"
          className="group flex min-h-[260px] min-w-[280px] cursor-pointer flex-col items-center justify-center p-2 transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none"
        >
          <div className="flex h-[220px] w-[320px] items-center justify-center overflow-hidden lg:h-[260px] lg:w-[370px] xl:h-[300px] xl:w-[430px]">
            <img
              src={GUIDED_WRITING_ASSETS.menuHijaiyah}
              alt="Huruf Hijaiyah"
              draggable={false}
              className="h-[370px] w-[370px] max-w-none shrink-0 object-contain drop-shadow-[0_14px_22px_rgba(15,23,42,0.45)] lg:h-[440px] lg:w-[440px] xl:h-[510px] xl:w-[510px]"
            />
          </div>
          <span
            className="gw-font-latin mt-1 text-[32px] font-bold tracking-wide text-white lg:text-[38px] xl:text-[44px]"
            style={{
              textShadow: '0 4px 0 #0c4a6e, 0 8px 18px rgba(15, 23, 42, 0.55)',
            }}
          >
            Huruf Hijaiyah
          </span>
        </button>

        {/* Menu Angka Arab (pure gambar + teks tanpa frame kotak) */}
        <button
          type="button"
          onClick={onSelectArabicNumbers}
          aria-label="Angka Arab"
          className="group flex min-h-[260px] min-w-[280px] cursor-pointer flex-col items-center justify-center p-2 transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none"
        >
          <div className="flex h-[220px] w-[320px] items-center justify-center overflow-hidden lg:h-[260px] lg:w-[370px] xl:h-[300px] xl:w-[430px]">
            <img
              src={GUIDED_WRITING_ASSETS.menuAngka}
              alt="Angka Arab"
              draggable={false}
              className="h-[370px] w-[370px] max-w-none shrink-0 object-contain drop-shadow-[0_14px_22px_rgba(15,23,42,0.45)] lg:h-[440px] lg:w-[440px] xl:h-[510px] xl:w-[510px]"
            />
          </div>
          <span
            className="gw-font-latin mt-1 text-[32px] font-bold tracking-wide text-white lg:text-[38px] xl:text-[44px]"
            style={{
              textShadow: '0 4px 0 #0c4a6e, 0 8px 18px rgba(15, 23, 42, 0.55)',
            }}
          >
            Angka Arab
          </span>
        </button>
      </div>
    </div>
  );
};
