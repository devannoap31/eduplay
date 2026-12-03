import React, { useEffect, useRef } from 'react';
import { createTimeline } from 'animejs';

interface WaveBannerProps {
  wave: 1 | 2 | 3;
  speedBadge: string;
  isCompact: boolean;
  onDismiss: () => void;
}

export const WaveBanner: React.FC<WaveBannerProps> = ({
  wave,
  speedBadge,
  isCompact,
  onDismiss,
}) => {
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    const el = bannerRef.current;
    if (!el) return;

    const tl = createTimeline();
    tl.add(el, {
      scale: [0.6, 1.05, 1],
      opacity: [0, 1],
      duration: 320,
      ease: 'outBack',
    })
      .add(el, {
        opacity: [1, 0],
        scale: [1, 0.92],
        duration: 280,
        delay: 750,
        ease: 'inQuad',
        onComplete: () => onDismissRef.current(),
      });

    return () => {
      tl.cancel();
    };
  }, [wave]);

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
      <div
        ref={bannerRef}
        className={`rounded-3xl bg-gradient-to-br from-amber-300 via-yellow-300 to-orange-400 border-4 border-white text-slate-950 shadow-[0_16px_45px_rgba(0,0,0,0.5)] text-center ${
          isCompact ? 'px-6 py-3 md:px-8 md:py-4' : 'px-10 py-5 2xl:px-16 2xl:py-8'
        }`}
      >
        <p className="text-xs md:text-sm 2xl:text-2xl font-black uppercase tracking-widest text-slate-800">
          Naik Level!
        </p>
        <p className="text-3xl md:text-5xl 2xl:text-7xl font-black leading-tight">
          WAVE {wave}
        </p>
        <p className="text-sm md:text-lg 2xl:text-3xl font-extrabold text-slate-900">
          Kecepatan: {speedBadge}
        </p>
      </div>
    </div>
  );
};
