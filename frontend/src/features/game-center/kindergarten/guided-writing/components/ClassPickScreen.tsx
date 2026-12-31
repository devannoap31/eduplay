import React, { useState } from 'react';
import { GraduationCap, RefreshCw, Shuffle } from 'lucide-react';
import { STAGE_SAFE_PADDING_CLASS } from '../constants';
import { ClassRoom } from '../types';
import { Button } from '@/components/ui/Button';
import { PopBubble } from './PopBubble';

interface ClassPickScreenProps {
  classes: ClassRoom[];
  loading: boolean;
  error: string | null;
  onRetryLoad: () => void;
  onSelectClass: (cls: ClassRoom) => void;
}

const CLASS_BUBBLE_STYLES: Record<
  string,
  {
    orbTint: string;
    emblemBg: string;
    insetGlow: string;
    shortLabel?: string;
    textShadow: string;
  }
> = {
  'tk-a': {
    orbTint: 'from-white/50 via-sky-200/30 to-blue-400/40',
    emblemBg: 'from-sky-400 to-blue-500',
    insetGlow: 'rgba(56,189,248,0.42)',
    shortLabel: 'A',
    textShadow: '0 3px 0 #0c4a6e, 0 6px 14px rgba(15, 23, 42, 0.45)',
  },
  'tk-b': {
    orbTint: 'from-white/50 via-violet-200/30 to-purple-400/40',
    emblemBg: 'from-violet-400 to-purple-500',
    insetGlow: 'rgba(167,139,250,0.42)',
    shortLabel: 'B',
    textShadow: '0 3px 0 #4c1d95, 0 6px 14px rgba(15, 23, 42, 0.45)',
  },
  paud: {
    orbTint: 'from-white/50 via-emerald-200/30 to-teal-400/40',
    emblemBg: 'from-emerald-400 to-teal-500',
    insetGlow: 'rgba(20,184,166,0.42)',
    textShadow: '0 3px 0 #134e4a, 0 6px 14px rgba(15, 23, 42, 0.45)',
  },
  gabungan: {
    orbTint: 'from-white/50 via-amber-200/30 to-orange-400/40',
    emblemBg: 'from-amber-400 to-orange-500',
    insetGlow: 'rgba(245,158,11,0.42)',
    textShadow: '0 3px 0 #78350f, 0 6px 14px rgba(15, 23, 42, 0.45)',
  },
};

export const ClassPickScreen: React.FC<ClassPickScreenProps> = ({
  classes,
  loading,
  error,
  onRetryLoad,
  onSelectClass,
}) => {
  const [lockedClassId, setLockedClassId] = useState<string | null>(null);

  return (
    <div
      className={`gw-screen-enter relative mx-auto flex min-h-0 w-full max-w-[1220px] flex-1 flex-col items-center justify-center px-6 sm:px-8 ${STAGE_SAFE_PADDING_CLASS}`}
    >
      {loading && (
        <div className="flex flex-col items-center justify-center gap-5 py-12">
          <div className="h-16 w-16 animate-spin rounded-full border-8 border-white border-t-amber-400" />
          <p className="rounded-2xl bg-white/90 px-8 py-3 text-xl font-bold text-indigo-950 shadow">
            Memuat daftar kelas...
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="max-w-[540px] rounded-[36px] border-6 border-rose-300 bg-white/95 p-8 text-center shadow-2xl">
          <p className="mb-6 text-xl font-bold text-rose-800">{error}</p>
          <Button
            variant="kid"
            size="kid-xl"
            onClick={onRetryLoad}
            className="min-h-[64px] gap-3 rounded-3xl px-8 text-xl"
          >
            <RefreshCw className="h-6 w-6" />
            <span>Coba Lagi</span>
          </Button>
        </div>
      )}

      {!loading && !error && classes.length > 0 && (
        <div className="flex w-full flex-wrap items-center justify-center gap-5 sm:gap-6 lg:gap-7">
          {classes.map((cls, idx) => {
            const styleMeta =
              CLASS_BUBBLE_STYLES[cls.styleKey ?? cls.id] ?? CLASS_BUBBLE_STYLES['tk-a'];
            const displayName = cls.isCombined || cls.id === 'gabungan' ? 'Gabungan' : cls.name;

            return (
              <PopBubble
                key={cls.id}
                variant="leave"
                particleRadiusPx={160}
                disabled={lockedClassId !== null}
                dimmed={lockedClassId !== null && lockedClassId !== cls.id}
                ringColorClass="border-white/90"
                onPopStart={() => setLockedClassId(cls.id)}
                onPop={() => onSelectClass(cls)}
              >
                {({ bodyAnimClass, iconAnimClass, textAnimClass, trigger }) => (
                  <button
                    type="button"
                    disabled={lockedClassId !== null}
                    onClick={trigger}
                    aria-label={`Pilih ${displayName}`}
                    className={`group relative flex h-[196px] w-[196px] cursor-pointer flex-col items-center justify-center rounded-full border-3 border-white/85 bg-gradient-to-br ${styleMeta.orbTint} px-4 text-center backdrop-blur-md transition-transform duration-150 focus:outline-none sm:h-[214px] sm:w-[214px] lg:h-[248px] lg:w-[248px] ${bodyAnimClass || 'gw-bubble-float hover:scale-[1.05] active:scale-95'
                      }`}
                    style={{
                      animationDelay: bodyAnimClass ? undefined : `${idx * 0.35}s`,
                      boxShadow: `inset 0 8px 20px rgba(255,255,255,0.85), inset 0 -10px 22px ${styleMeta.insetGlow}, 0 16px 32px rgba(8,47,73,0.32)`,
                    }}
                  >
                    {/* Kilau gelembung laut */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-4 left-7 h-8 w-18 -rotate-18 rounded-full bg-white/70 blur-[2px]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-10 left-6 h-3 w-3 rounded-full bg-white/85"
                    />

                    <div
                      className={`relative z-10 mb-3 flex h-[70px] w-[70px] items-center justify-center rounded-full border-3 border-white bg-gradient-to-br ${styleMeta.emblemBg} text-white shadow-lg transition-transform duration-150 group-hover:scale-105 lg:h-[84px] lg:w-[84px] ${iconAnimClass}`}
                    >
                      {styleMeta.shortLabel ? (
                        <span className="gw-font-latin text-3xl font-bold lg:text-4xl">
                          {styleMeta.shortLabel}
                        </span>
                      ) : cls.isCombined || cls.id === 'gabungan' ? (
                        <Shuffle className="h-9 w-9 stroke-[2.5] lg:h-10 lg:w-10" />
                      ) : (
                        <GraduationCap className="h-9 w-9 stroke-[2.4] lg:h-10 lg:w-10" />
                      )}
                    </div>

                    <div className={`relative z-10 flex flex-col items-center ${textAnimClass}`}>
                      <span
                        className="gw-font-latin text-xl font-bold leading-tight text-white sm:text-2xl lg:text-[26px]"
                        style={{ textShadow: styleMeta.textShadow }}
                      >
                        {displayName}
                      </span>
                    </div>
                  </button>
                )}
              </PopBubble>
            );
          })}
        </div>
      )}
    </div>
  );
};
