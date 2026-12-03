import React, { useEffect, useRef, useState } from 'react';
import { animate } from 'animejs';
import { NUMBER_RUSH_ASSETS } from '../assets';
import type { BubbleEntity, PopEffectEntity } from '../types';

interface NumberBubbleProps {
  bubble: BubbleEntity;
  swayAmplitudePx: number;
  isStopped: boolean;
  isCompact: boolean;
  registerRef: (id: string, el: HTMLDivElement | null) => void;
}

export const NumberBubble: React.FC<NumberBubbleProps> = ({
  bubble,
  swayAmplitudePx,
  isStopped,
  isCompact,
  registerRef,
}) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    registerRef(bubble.id, outerRef.current);
    return () => {
      registerRef(bubble.id, null);
    };
  }, [bubble.id, registerRef]);

  // Spawn pop-in animation using Anime.js v5
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const spawnAnim = animate(body, {
      scale: [0.35, 1],
      opacity: [0, 1],
      duration: 360,
      ease: 'outBack',
    });
    return () => {
      spawnAnim.cancel();
    };
  }, []);

  // Continuous horizontal sway & subtle pulse while bubble is active
  useEffect(() => {
    const body = bodyRef.current;
    if (!body || isStopped || bubble.status === 'missed') return;

    const sway = Math.max(4, swayAmplitudePx * (isCompact ? 0.65 : 1));
    const floatAnim = animate(body, {
      translateX: [-sway, sway],
      duration: bubble.swayDurationMs,
      loop: true,
      alternate: true,
      ease: 'inOutSine',
    });

    return () => {
      floatAnim.cancel();
    };
  }, [bubble.status, bubble.swayDurationMs, isCompact, isStopped, swayAmplitudePx]);

  // Fade out smoothly when missed at surface
  useEffect(() => {
    const body = bodyRef.current;
    if (!body || bubble.status !== 'missed') return;
    const missAnim = animate(body, {
      opacity: [1, 0],
      scale: [1, 0.72],
      duration: 240,
      ease: 'outQuad',
    });
    return () => {
      missAnim.cancel();
    };
  }, [bubble.status]);

  const baseRem = isCompact
    ? 'clamp(56px, 6.2vw, 130px)'
    : 'clamp(70px, 6.4vw, 170px)';

  return (
    <div
      ref={outerRef}
      data-testid={`bubble-${bubble.value}`}
      data-bubble-id={bubble.id}
      style={{
        left: `${bubble.xPct}%`,
        top: `${bubble.yPct}%`,
        width: `calc(${baseRem} * ${bubble.sizeScale.toFixed(2)})`,
        transform: 'translate(-50%, -50%)',
      }}
      className="absolute aspect-square pointer-events-none select-none will-change-transform z-10"
    >
      <div ref={bodyRef} className="relative w-full h-full flex items-center justify-center">
        <img
          src={NUMBER_RUSH_ASSETS.bubbles[bubble.color]}
          alt={`Bubble ${bubble.value}`}
          draggable={false}
          className="w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(0,24,60,0.4)]"
        />
        <span
          className={`absolute inset-0 flex items-center justify-center pb-[4%] font-black text-white leading-none select-none ${
            isCompact
              ? 'text-2xl md:text-3xl 2xl:text-6xl'
              : 'text-3xl md:text-4xl 2xl:text-7xl'
          }`}
          style={{
            textShadow:
              '0 3px 0 rgba(7,35,79,0.95), 0 0 10px rgba(7,35,79,0.75), -2px -2px 0 rgba(7,35,79,0.9), 2px -2px 0 rgba(7,35,79,0.9)',
          }}
        >
          {bubble.value}
        </span>
      </div>
    </div>
  );
};

interface PopEffectBurstProps {
  effect: PopEffectEntity;
  isStopped: boolean;
  onFinish: (id: string) => void;
}

export const PopEffectBurst: React.FC<PopEffectBurstProps> = ({
  effect,
  isStopped,
  onFinish,
}) => {
  const [frameIndex, setFrameIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || isStopped) return;

    const scaleAnim = animate(el, {
      scale: [0.85, 1.32],
      opacity: [1, 0.9, 0],
      duration: 300,
      ease: 'outCubic',
    });

    const t1 = window.setTimeout(() => setFrameIndex(1), 70);
    const t2 = window.setTimeout(() => setFrameIndex(2), 140);
    const t3 = window.setTimeout(() => setFrameIndex(3), 210);
    const tEnd = window.setTimeout(() => onFinishRef.current(effect.id), 310);

    return () => {
      scaleAnim.cancel();
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(tEnd);
    };
  }, [effect.id, isStopped]);

  return (
    <div
      ref={containerRef}
      style={{
        left: `${effect.xPct}%`,
        top: `${effect.yPct}%`,
        width: `${effect.sizePx}px`,
        transform: 'translate(-50%, -50%)',
      }}
      className="absolute aspect-square pointer-events-none z-20"
    >
      <img
        src={NUMBER_RUSH_ASSETS.popFrames[frameIndex]}
        alt=""
        draggable={false}
        className="w-full h-full object-contain"
      />
    </div>
  );
};
