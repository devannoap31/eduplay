import React, { useEffect, useState } from 'react';
import { Hand } from 'lucide-react';
import { EDUPLAY_UI_ICONS, NUMBER_RUSH_ASSETS } from '../assets';

interface TutorialScreenProps {
  onContinue: () => void;
}

type DemoPhase = 'prompt' | 'tap' | 'shoot' | 'pop';

export const TutorialScreen: React.FC<TutorialScreenProps> = ({ onContinue }) => {
  const [demoPhase, setDemoPhase] = useState<DemoPhase>('prompt');
  const [popFrameIdx, setPopFrameIdx] = useState(0);

  useEffect(() => {
    let active = true;
    const timeouts: number[] = [];

    const runCycle = () => {
      if (!active) return;
      setDemoPhase('prompt');
      setPopFrameIdx(0);

      timeouts.push(
        window.setTimeout(() => {
          if (active) setDemoPhase('tap');
        }, 900),
      );

      timeouts.push(
        window.setTimeout(() => {
          if (active) setDemoPhase('shoot');
        }, 1650),
      );

      timeouts.push(
        window.setTimeout(() => {
          if (active) {
            setDemoPhase('pop');
            setPopFrameIdx(0);
          }
        }, 2350),
      );

      [1, 2, 3].forEach((frame, idx) => {
        timeouts.push(
          window.setTimeout(() => {
            if (active) setPopFrameIdx(frame);
          }, 2350 + (idx + 1) * 140),
        );
      });
    };

    runCycle();
    const intervalId = window.setInterval(runCycle, 4000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const stepLabel =
    demoPhase === 'prompt'
      ? '1. Lihat soal matematika di layar'
      : demoPhase === 'tap'
        ? '2. Sentuh angka jawaban yang benar (5)'
        : demoPhase === 'shoot'
          ? '3. Kapal menembak gelembung angka 5'
          : '4. Gelembung pecah dan dapat +10 poin!';

  return (
    <div className="relative flex min-h-0 flex-1 w-full flex-col items-center justify-center px-3 pb-4 sm:px-6 md:pb-6">
      <div
        className="w-full max-w-2xl 2xl:max-w-4xl rounded-[28px] sm:rounded-[36px] border-3 border-white/80 bg-gradient-to-b from-white/55 via-sky-100/35 to-cyan-200/45 p-4 sm:p-6 lg:p-7 backdrop-blur-md text-center"
        style={{
          boxShadow:
            'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -10px 22px rgba(56,189,248,0.34), 0 22px 44px rgba(8,47,73,0.42)',
        }}
      >
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border-2 border-white/85 bg-white/90 px-4 py-1 text-xs sm:text-sm 2xl:text-xl font-black text-sky-900 shadow-sm">
          <span>{stepLabel}</span>
        </div>

        {/* Mini Animated Stage */}
        <div className="relative mx-auto h-[210px] sm:h-[250px] lg:h-[280px] 2xl:h-[420px] w-full overflow-hidden rounded-3xl border-3 border-white/80 bg-gradient-to-b from-sky-500/80 via-cyan-600/80 to-blue-900/90 shadow-inner">
          {/* Prompt pill */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 rounded-2xl border-2 border-amber-300 bg-slate-950/80 px-4 py-1 sm:px-6 sm:py-1.5 shadow-lg">
            <span className="text-base sm:text-xl 2xl:text-3xl font-black text-white tracking-wide">
              3 + 2 = <span className="text-amber-300">?</span>
            </span>
          </div>

          {/* Mini Ship */}
          <img
            src={NUMBER_RUSH_ASSETS.ship}
            alt=""
            draggable={false}
            className="pointer-events-none absolute top-11 sm:top-12 left-1/2 -translate-x-1/2 h-11 sm:h-14 2xl:h-24 w-auto object-contain z-10 drop-shadow-md"
          />

          {/* Projectile */}
          {demoPhase === 'shoot' && (
            <img
              src={NUMBER_RUSH_ASSETS.projectile}
              alt=""
              draggable={false}
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 h-8 sm:h-10 2xl:h-16 w-auto object-contain z-15 transition-all duration-500"
              style={{
                top: '56%',
                animation: 'nr-tutorial-shot 0.65s ease-out forwards',
              }}
            />
          )}

          {/* Left decoy bubble (3) */}
          <div className="absolute left-[18%] top-[52%] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
            <div className="relative h-12 w-12 sm:h-14 sm:w-14 2xl:h-24 2xl:w-24 flex items-center justify-center">
              <img
                src={NUMBER_RUSH_ASSETS.bubbles.pink}
                alt=""
                draggable={false}
                className="h-full w-full object-contain opacity-90"
              />
              <span className="absolute text-lg sm:text-xl 2xl:text-3xl font-black text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.75)]">
                3
              </span>
            </div>
          </div>

          {/* Center target bubble (5) or Pop */}
          <div className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
            {demoPhase === 'pop' ? (
              <div className="relative flex flex-col items-center">
                <img
                  src={NUMBER_RUSH_ASSETS.popFrames[popFrameIdx]}
                  alt=""
                  draggable={false}
                  className="h-16 w-16 sm:h-20 sm:w-20 2xl:h-32 2xl:w-32 object-contain"
                />
                <span className="absolute -top-4 rounded-full bg-emerald-400 px-2.5 py-0.5 text-xs sm:text-sm font-black text-slate-950 shadow">
                  +10!
                </span>
              </div>
            ) : (
              <div
                className={`relative h-14 w-14 sm:h-16 sm:w-16 2xl:h-28 2xl:w-28 flex items-center justify-center transition-transform duration-200 ${
                  demoPhase === 'shoot' ? 'scale-110' : ''
                }`}
              >
                <img
                  src={NUMBER_RUSH_ASSETS.bubbles.blue}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-contain"
                />
                <span className="absolute text-xl sm:text-2xl 2xl:text-4xl font-black text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.75)]">
                  5
                </span>
              </div>
            )}
          </div>

          {/* Right decoy bubble (8) */}
          <div className="absolute left-[82%] top-[50%] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
            <div className="relative h-12 w-12 sm:h-14 sm:w-14 2xl:h-24 2xl:w-24 flex items-center justify-center">
              <img
                src={NUMBER_RUSH_ASSETS.bubbles.yellow}
                alt=""
                draggable={false}
                className="h-full w-full object-contain opacity-90"
              />
              <span className="absolute text-lg sm:text-xl 2xl:text-3xl font-black text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.75)]">
                8
              </span>
            </div>
          </div>

          {/* Mini Numpad Bar at bottom */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 sm:gap-2 rounded-2xl bg-slate-950/75 px-3 py-1.5 border border-cyan-300/40">
            {[3, 4, 5, 6, 7].map((num) => {
              const isTarget = num === 5;
              const isTapped = isTarget && (demoPhase === 'tap' || demoPhase === 'shoot');
              return (
                <div
                  key={num}
                  className={`relative flex h-8 w-8 sm:h-10 sm:w-10 2xl:h-14 2xl:w-14 items-center justify-center rounded-xl border-b-3 font-black text-sm sm:text-base 2xl:text-2xl transition-transform duration-150 ${
                    isTapped
                      ? 'scale-110 bg-emerald-400 border-emerald-700 text-slate-950'
                      : 'bg-sky-300 border-blue-800 text-slate-950'
                  }`}
                >
                  {num}
                  {isTarget && (
                    <span
                      className={`pointer-events-none absolute -bottom-3 -right-2 transition-all duration-300 ${
                        demoPhase === 'tap'
                          ? 'opacity-100 scale-95 translate-y-0'
                          : demoPhase === 'prompt'
                            ? 'opacity-70 translate-x-4 translate-y-2'
                            : 'opacity-0'
                      }`}
                    >
                      <Hand className="h-5 w-5 sm:h-6 sm:w-6 text-amber-300 fill-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <style>{`
          @keyframes nr-tutorial-shot {
            0% { transform: translate(-50%, -28px) scale(0.8); opacity: 0.9; }
            100% { transform: translate(-50%, 6px) scale(1.1); opacity: 1; }
          }
        `}</style>

        {/* Action Button */}
        <div className="mt-4 sm:mt-5 flex items-center justify-center">
          <button
            type="button"
            onClick={onContinue}
            className="relative inline-flex aspect-[2064/1152] w-40 sm:w-48 2xl:w-64 cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none"
          >
            <img
              src={EDUPLAY_UI_ICONS.framePlay}
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_8px_16px_rgba(8,47,73,0.4)]"
            />
            <span className="relative z-10 inline-flex items-center justify-center gap-1 pr-2 pb-[3%] text-lg sm:text-xl 2xl:text-3xl font-black text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]">
              <img
                src={EDUPLAY_UI_ICONS.playGlyph}
                alt=""
                draggable={false}
                className="-mx-2 h-8 w-8 sm:h-10 sm:w-10 object-contain"
              />
              <span>Lanjut</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
