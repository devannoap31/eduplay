import React, { useEffect, useRef } from 'react';
import { animate } from 'animejs';
import { NUMPAD_VALUES } from '../wave.config';

interface NumpadProps {
  onPressNumber: (value: number) => void;
  disabled: boolean;
  isCompact: boolean;
  feedbackState: {
    key: number;
    value: number;
    type: 'correct' | 'wrong';
  } | null;
}

export const Numpad: React.FC<NumpadProps> = ({
  onPressNumber,
  disabled,
  isCompact,
  feedbackState,
}) => {
  const btnRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!feedbackState) return;
    const btn = btnRefs.current[feedbackState.value];
    if (!btn) return;

    const anim =
      feedbackState.type === 'correct'
        ? animate(btn, {
            scale: [1, 1.12, 1],
            duration: 240,
            ease: 'outBack',
          })
        : animate(btn, {
            translateX: [-8, 8, -6, 6, 0],
            duration: 280,
            ease: 'outQuad',
          });

    return () => {
      anim.cancel();
    };
  }, [feedbackState]);

  return (
    <div
      className={`w-full rounded-3xl bg-slate-950/75 backdrop-blur-md border-2 border-cyan-300/35 shadow-[0_-8px_30px_rgba(0,20,50,0.55)] ${
        isCompact
          ? 'p-2 md:p-2.5 2xl:p-4'
          : 'p-2.5 md:p-3.5 2xl:p-5 max-w-4xl 2xl:max-w-[1600px] mx-auto'
      }`}
    >
      <div className="grid grid-cols-5 gap-1.5 md:gap-2.5 2xl:gap-4">
        {NUMPAD_VALUES.map((num) => {
          const isFeedback = feedbackState?.value === num;
          const colorStyle =
            isFeedback && feedbackState.type === 'correct'
              ? 'bg-emerald-400 border-emerald-700 text-slate-950 shadow-[0_0_22px_rgba(52,211,153,0.7)]'
              : isFeedback && feedbackState.type === 'wrong'
                ? 'bg-rose-500 border-rose-800 text-white shadow-[0_0_22px_rgba(244,63,94,0.65)]'
                : 'bg-gradient-to-b from-cyan-300 via-sky-400 to-blue-500 hover:from-amber-200 hover:to-amber-400 border-blue-900 text-slate-950 shadow-md';

          return (
            <button
              key={num}
              ref={(el) => {
                btnRefs.current[num] = el;
              }}
              type="button"
              data-testid={`numpad-${num}`}
              disabled={disabled}
              onClick={() => onPressNumber(num)}
              style={{
                height: isCompact ? 'clamp(42px, 6.4vh, 118px)' : 'clamp(46px, 7.2vh, 134px)',
                fontSize: isCompact ? 'clamp(1.2rem, 2.8vh, 3.6rem)' : 'clamp(1.4rem, 3.2vh, 4.2rem)',
              }}
              className={`relative flex items-center justify-center rounded-2xl border-b-4 md:border-b-[6px] font-black transition-colors duration-100 active:translate-y-0.5 active:border-b-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 disabled:opacity-55 disabled:pointer-events-none cursor-pointer select-none ${colorStyle}`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
};
