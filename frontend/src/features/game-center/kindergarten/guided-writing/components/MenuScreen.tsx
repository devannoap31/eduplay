import React, { useState } from 'react';
import { GUIDED_WRITING_ASSETS } from '../assets';
import { STAGE_SAFE_PADDING_CLASS } from '../constants';
import { PopBubble } from './PopBubble';

interface MenuScreenProps {
  onSelectHijaiyah: () => void;
  onSelectArabicNumbers: () => void;
}

export const MenuScreen: React.FC<MenuScreenProps> = ({
  onSelectHijaiyah,
  onSelectArabicNumbers,
}) => {
  const [lockedItem, setLockedItem] = useState<'hijaiyah' | 'angka' | null>(null);

  return (
    <div
      className={`gw-screen-enter relative flex min-h-0 flex-1 w-full flex-col items-center justify-center px-8 ${STAGE_SAFE_PADDING_CLASS}`}
    >
      <div className="flex flex-wrap items-center justify-center gap-10 lg:gap-16 xl:gap-20">
        {/* Menu Huruf Hijaiyah — varian leave (pecah lalu pindah halaman pilih kelas) */}
        <PopBubble
          variant="leave"
          particleRadiusPx={170}
          disabled={lockedItem !== null}
          dimmed={lockedItem !== null && lockedItem !== 'hijaiyah'}
          ringColorClass="border-amber-200"
          onPopStart={() => setLockedItem('hijaiyah')}
          onPop={onSelectHijaiyah}
        >
          {({ bodyAnimClass, iconAnimClass, textAnimClass, trigger }) => (
            <button
              type="button"
              disabled={lockedItem !== null}
              onClick={trigger}
              aria-label="Huruf Hijaiyah"
              className={`group flex min-h-[210px] min-w-[230px] cursor-pointer flex-col items-center justify-center p-2 transition-transform duration-150 focus:outline-none ${
                bodyAnimClass || 'hover:scale-105 active:scale-95'
              }`}
            >
              <div
                className={`flex h-[168px] w-[245px] items-center justify-center overflow-hidden lg:h-[196px] lg:w-[285px] xl:h-[224px] xl:w-[325px] ${iconAnimClass}`}
              >
                <img
                  src={GUIDED_WRITING_ASSETS.menuHijaiyah}
                  alt="Huruf Hijaiyah"
                  draggable={false}
                  className="h-[275px] w-[275px] max-w-none shrink-0 object-contain drop-shadow-[0_12px_20px_rgba(15,23,42,0.42)] lg:h-[320px] lg:w-[320px] xl:h-[365px] xl:w-[365px]"
                />
              </div>
              <span
                className={`gw-font-latin mt-1.5 text-[24px] font-bold tracking-wide text-white lg:text-[28px] xl:text-[32px] ${textAnimClass}`}
                style={{
                  textShadow: '0 4px 0 #0c4a6e, 0 8px 18px rgba(15, 23, 42, 0.55)',
                }}
              >
                Huruf Hijaiyah
              </span>
            </button>
          )}
        </PopBubble>

        {/* Menu Angka Arab — varian leave (pecah lalu pindah halaman pilih kelas) */}
        <PopBubble
          variant="leave"
          particleRadiusPx={170}
          disabled={lockedItem !== null}
          dimmed={lockedItem !== null && lockedItem !== 'angka'}
          ringColorClass="border-sky-100"
          onPopStart={() => setLockedItem('angka')}
          onPop={onSelectArabicNumbers}
        >
          {({ bodyAnimClass, iconAnimClass, textAnimClass, trigger }) => (
            <button
              type="button"
              disabled={lockedItem !== null}
              onClick={trigger}
              aria-label="Angka Arab"
              className={`group flex min-h-[210px] min-w-[230px] cursor-pointer flex-col items-center justify-center p-2 transition-transform duration-150 focus:outline-none ${
                bodyAnimClass || 'hover:scale-105 active:scale-95'
              }`}
            >
              <div
                className={`flex h-[168px] w-[245px] items-center justify-center overflow-hidden lg:h-[196px] lg:w-[285px] xl:h-[224px] xl:w-[325px] ${iconAnimClass}`}
              >
                <img
                  src={GUIDED_WRITING_ASSETS.menuAngka}
                  alt="Angka Arab"
                  draggable={false}
                  className="h-[275px] w-[275px] max-w-none shrink-0 object-contain drop-shadow-[0_12px_20px_rgba(15,23,42,0.42)] lg:h-[320px] lg:w-[320px] xl:h-[365px] xl:w-[365px]"
                />
              </div>
              <span
                className={`gw-font-latin mt-1.5 text-[24px] font-bold tracking-wide text-white lg:text-[28px] xl:text-[32px] ${textAnimClass}`}
                style={{
                  textShadow: '0 4px 0 #0c4a6e, 0 8px 18px rgba(15, 23, 42, 0.55)',
                }}
              >
                Angka Arab
              </span>
            </button>
          )}
        </PopBubble>
      </div>
    </div>
  );
};
