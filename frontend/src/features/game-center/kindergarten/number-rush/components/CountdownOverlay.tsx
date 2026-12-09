import React, { useEffect, useRef } from 'react';
import { animate } from 'animejs';

interface CountdownOverlayProps {
  value: number;
}

export const CountdownOverlay: React.FC<CountdownOverlayProps> = ({ value }) => {
  const badgeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = badgeRef.current;
    if (!el) return;

    const anim = animate(el, {
      scale: [0.45, 1.15, 1],
      opacity: [0, 1],
      duration: 520,
      ease: 'outBack',
    });

    return () => {
      anim.cancel();
    };
  }, [value]);

  return (
    <div
      data-testid="countdown-overlay"
      className="absolute inset-0 z-45 flex flex-col items-center justify-center bg-slate-950/60 backdrop-blur-xs pointer-events-auto select-none"
    >
      <p className="font-kid-display text-xl md:text-3xl 2xl:text-5xl font-bold text-cyan-200 tracking-wide mb-4 drop-shadow">
        Bersiap Menembak Gelembung!
      </p>
      <div
        ref={badgeRef}
        className="flex h-36 w-36 md:h-48 md:w-48 2xl:h-72 2xl:w-72 items-center justify-center rounded-full border-6 border-white bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 shadow-[0_14px_45px_rgba(245,158,11,0.6)]"
      >
        <span
          data-testid="countdown-number"
          className="font-kid-display text-7xl md:text-8xl 2xl:text-[9rem] font-black text-white leading-none"
          style={{
            textShadow: '0 5px 0 rgba(120, 53, 15, 0.85)',
          }}
        >
          {value}
        </span>
      </div>
    </div>
  );
};
