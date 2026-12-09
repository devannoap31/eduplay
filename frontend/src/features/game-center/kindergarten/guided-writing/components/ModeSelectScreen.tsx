import React, { useState } from 'react';
import { User, Users } from 'lucide-react';
import { STAGE_SAFE_PADDING_CLASS } from '../constants';
import { GuidedWritingPlayMode } from '../types';
import { PopBubble } from './PopBubble';

interface ModeSelectScreenProps {
  onSelectMode: (mode: GuidedWritingPlayMode) => void;
}

export const ModeSelectScreen: React.FC<ModeSelectScreenProps> = ({ onSelectMode }) => {
  const [lockedMode, setLockedMode] = useState<GuidedWritingPlayMode | null>(null);

  return (
    <div
      className={`gw-screen-enter relative flex min-h-0 flex-1 w-full flex-col items-center justify-center px-6 ${STAGE_SAFE_PADDING_CLASS}`}
    >
      <div className="flex flex-wrap items-center justify-center gap-10 lg:gap-16 xl:gap-20">
        {/* Gelembung Mode Individual — varian leave */}
        <PopBubble
          variant="leave"
          particleRadiusPx={165}
          disabled={lockedMode !== null}
          dimmed={lockedMode !== null && lockedMode !== 'individual'}
          ringColorClass="border-cyan-100/95"
          onPopStart={() => setLockedMode('individual')}
          onPop={() => onSelectMode('individual')}
        >
          {({ bodyAnimClass, iconAnimClass, textAnimClass, trigger }) => (
            <button
              type="button"
              disabled={lockedMode !== null}
              onClick={trigger}
              aria-label="Mode Individual 1 Pemain 1 Soal"
              className={`group relative flex h-[225px] w-[225px] cursor-pointer flex-col items-center justify-center rounded-full border-3 border-white/85 bg-gradient-to-br from-white/50 via-sky-200/30 to-cyan-400/40 px-5 text-center backdrop-blur-md transition-transform duration-150 focus:outline-none sm:h-[245px] sm:w-[245px] lg:h-[275px] lg:w-[275px] ${
                bodyAnimClass || 'gw-bubble-float hover:scale-[1.05] active:scale-95'
              }`}
              style={{
                boxShadow:
                  'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(14,165,233,0.42), 0 18px 36px rgba(8,47,73,0.34)',
              }}
            >
              {/* Kilau gelembung laut */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-7 h-10 w-20 -rotate-18 rounded-full bg-white/70 blur-[2px]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-11 left-6 h-3.5 w-3.5 rounded-full bg-white/85"
              />

              <div
                className={`relative z-10 mb-3 flex h-[70px] w-[70px] items-center justify-center rounded-full border-3 border-white bg-gradient-to-br from-sky-400 via-cyan-500 to-teal-500 text-white shadow-lg transition-transform duration-150 group-hover:scale-105 lg:h-[82px] lg:w-[82px] ${iconAnimClass}`}
              >
                <User className="h-9 w-9 stroke-[2.6] lg:h-10 lg:w-10" />
              </div>

              <div className={`relative z-10 flex flex-col items-center ${textAnimClass}`}>
                <span
                  className="gw-font-latin text-2xl font-bold tracking-wide text-white lg:text-[28px]"
                  style={{
                    textShadow: '0 3px 0 #0c4a6e, 0 6px 14px rgba(15, 23, 42, 0.45)',
                  }}
                >
                  Individual
                </span>

                <span className="mt-2 rounded-full border-2 border-white/90 bg-white/92 px-3.5 py-0.5 text-xs font-bold text-sky-900 shadow-sm lg:text-sm">
                  1 Pemain • 1 Soal
                </span>
              </div>
            </button>
          )}
        </PopBubble>

        {/* Gelembung Mode Multiplayer — varian leave */}
        <PopBubble
          variant="leave"
          particleRadiusPx={165}
          disabled={lockedMode !== null}
          dimmed={lockedMode !== null && lockedMode !== 'multiplayer'}
          ringColorClass="border-amber-200/95"
          onPopStart={() => setLockedMode('multiplayer')}
          onPop={() => onSelectMode('multiplayer')}
        >
          {({ bodyAnimClass, iconAnimClass, textAnimClass, trigger }) => (
            <button
              type="button"
              disabled={lockedMode !== null}
              onClick={trigger}
              aria-label="Mode Multiplayer 2 Pemain 2 Soal"
              className={`group relative flex h-[225px] w-[225px] cursor-pointer flex-col items-center justify-center rounded-full border-3 border-white/85 bg-gradient-to-br from-white/50 via-amber-200/30 to-orange-400/40 px-5 text-center backdrop-blur-md transition-transform duration-150 focus:outline-none sm:h-[245px] sm:w-[245px] lg:h-[275px] lg:w-[275px] ${
                bodyAnimClass || 'gw-bubble-float hover:scale-[1.05] active:scale-95'
              }`}
              style={{
                animationDelay: bodyAnimClass ? undefined : '0.7s',
                boxShadow:
                  'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(245,158,11,0.42), 0 18px 36px rgba(8,47,73,0.34)',
              }}
            >
              {/* Kilau gelembung laut */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-7 h-10 w-20 -rotate-18 rounded-full bg-white/70 blur-[2px]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-11 left-6 h-3.5 w-3.5 rounded-full bg-white/85"
              />

              <div
                className={`relative z-10 mb-3 flex h-[70px] w-[70px] items-center justify-center rounded-full border-3 border-white bg-gradient-to-br from-amber-400 via-orange-400 to-rose-400 text-white shadow-lg transition-transform duration-150 group-hover:scale-105 lg:h-[82px] lg:w-[82px] ${iconAnimClass}`}
              >
                <Users className="h-9 w-9 stroke-[2.6] lg:h-10 lg:w-10" />
              </div>

              <div className={`relative z-10 flex flex-col items-center ${textAnimClass}`}>
                <span
                  className="gw-font-latin text-2xl font-bold tracking-wide text-white lg:text-[28px]"
                  style={{
                    textShadow: '0 3px 0 #78350f, 0 6px 14px rgba(15, 23, 42, 0.45)',
                  }}
                >
                  Multiplayer
                </span>

                <span className="mt-2 rounded-full border-2 border-white/90 bg-white/92 px-3.5 py-0.5 text-xs font-bold text-amber-900 shadow-sm lg:text-sm">
                  2 Pemain • 2 Soal
                </span>
              </div>
            </button>
          )}
        </PopBubble>
      </div>
    </div>
  );
};
