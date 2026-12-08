import { useCallback, useEffect, useRef, useState } from 'react';
import { audioManager } from '../audio/AudioManager';

export type PopVariant = 'leave' | 'stay';

export interface DropletParticle {
  id: number;
  dx: number;
  dy: number;
  gravity: number;
  size: number;
  scale: number;
  rotationDeg: number;
  durationMs: number;
  delayMs: number;
  tone: 'blue' | 'white' | 'cyan';
  teardrop: boolean;
}

export interface BubbleShardParticle {
  id: number;
  dx: number;
  dy: number;
  width: number;
  height: number;
  startX: number;
  startY: number;
  rotationDeg: number;
  spinDeg: number;
  durationMs: number;
  delayMs: number;
}

export interface UsePopEffectOptions {
  variant?: PopVariant;
  particleRadiusPx?: number;
  /** Jeda sebelum callback navigasi/aksi dipanggil (varian leave ~480ms agar pecah & semburan air terlihat jelas). */
  actionDelayMs?: number;
  /** Durasi total animasi sebelum partikel dibersihkan dari DOM (~660ms untuk leave). */
  cleanupDelayMs?: number;
  onTrigger?: () => void;
}

export interface UsePopEffectResult {
  isPopping: boolean;
  isReducedMotion: boolean;
  droplets: DropletParticle[];
  shards: BubbleShardParticle[];
  triggerPop: (overrideCallback?: () => void) => void;
  getBodyAnimationClass: () => string;
  getIconAnimationClass: () => string;
  getTextAnimationClass: () => string;
}

let dropletIdCounter = 0;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function createWaterDroplets(variant: PopVariant, maxRadius: number): DropletParticle[] {
  const count = variant === 'leave' ? 16 : 10;
  const minRadius = maxRadius * 0.52;
  const list: DropletParticle[] = [];

  for (let i = 0; i < count; i += 1) {
    const baseAngle = (Math.PI * 2 * i) / count;
    const jitter = (Math.random() - 0.5) * 0.36;
    const angle = baseAngle + jitter;
    const distance = minRadius + Math.random() * (maxRadius - minRadius);

    dropletIdCounter += 1;
    list.push({
      id: dropletIdCounter,
      dx: Math.round(Math.cos(angle) * distance),
      dy: Math.round(Math.sin(angle) * distance),
      gravity: Math.round(variant === 'leave' ? 20 + Math.random() * 24 : 10 + Math.random() * 14),
      size: Math.round(variant === 'leave' ? 12 + Math.random() * 12 : 8 + Math.random() * 6),
      scale: Number((0.9 + Math.random() * 0.45).toFixed(2)),
      rotationDeg: Math.round((angle * 180) / Math.PI + 90),
      durationMs: Math.round(variant === 'leave' ? 420 + Math.random() * 90 : 320 + Math.random() * 70),
      delayMs: Math.round(variant === 'leave' ? 28 + Math.random() * 28 : 18 + Math.random() * 25),
      tone: i % 3 === 0 ? 'white' : i % 3 === 1 ? 'cyan' : 'blue',
      teardrop: i % 4 !== 0,
    });
  }

  return list;
}

function createBubbleShards(variant: PopVariant, maxRadius: number): BubbleShardParticle[] {
  if (variant !== 'leave') return [];
  const count = 8;
  const startRing = maxRadius * 0.36;
  const travelRadius = maxRadius * 0.78;
  const list: BubbleShardParticle[] = [];

  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const dist = travelRadius * (0.85 + Math.random() * 0.3);

    dropletIdCounter += 1;
    list.push({
      id: dropletIdCounter,
      startX: Math.round(Math.cos(angle) * startRing),
      startY: Math.round(Math.sin(angle) * startRing),
      dx: Math.round(Math.cos(angle) * dist),
      dy: Math.round(Math.sin(angle) * dist + 14),
      width: Math.round(22 + Math.random() * 16),
      height: Math.round(12 + Math.random() * 8),
      rotationDeg: Math.round((angle * 180) / Math.PI + 90),
      spinDeg: Math.round((i % 2 === 0 ? 1 : -1) * (35 + Math.random() * 45)),
      durationMs: Math.round(360 + Math.random() * 70),
      delayMs: Math.round(45 + Math.random() * 25),
    });
  }

  return list;
}

/**
 * Hook reusable untuk animasi bubble meletus ('leave' atau 'stay') + kepingan selaput + semburan air.
 * Seluruh partikel dan timer dibersihkan otomatis saat animasi selesai atau unmount.
 */
export function usePopEffect({
  variant = 'leave',
  particleRadiusPx,
  actionDelayMs,
  cleanupDelayMs,
  onTrigger,
}: UsePopEffectOptions = {}): UsePopEffectResult {
  const [isPopping, setIsPopping] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [droplets, setDroplets] = useState<DropletParticle[]>([]);
  const [shards, setShards] = useState<BubbleShardParticle[]>([]);
  const timersRef = useRef<number[]>([]);
  const activeRef = useRef(false);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      activeRef.current = false;
    };
  }, [clearTimers]);

  const triggerPop = useCallback(
    (overrideCallback?: () => void) => {
      if (activeRef.current) return;
      activeRef.current = true;

      const reduced = prefersReducedMotion();
      setIsReducedMotion(reduced);
      setIsPopping(true);

      audioManager.playSfx(variant === 'leave' ? 'bubblePop' : 'bubblePopSoft');

      const callback = overrideCallback ?? onTrigger;
      const radius = particleRadiusPx ?? (variant === 'leave' ? 190 : 96);
      const fireDelay = reduced
        ? 180
        : (actionDelayMs ?? (variant === 'leave' ? 480 : 300));
      const cleanDelay = reduced
        ? 220
        : (cleanupDelayMs ?? (variant === 'leave' ? 660 : 440));

      if (!reduced) {
        setDroplets(createWaterDroplets(variant, radius));
        setShards(createBubbleShards(variant, radius));
      } else {
        setDroplets([]);
        setShards([]);
      }

      const actionTimer = window.setTimeout(() => {
        callback?.();
      }, fireDelay);

      const cleanTimer = window.setTimeout(() => {
        setDroplets([]);
        setShards([]);
        setIsPopping(false);
        activeRef.current = false;
      }, cleanDelay);

      timersRef.current.push(actionTimer, cleanTimer);
    },
    [actionDelayMs, cleanupDelayMs, onTrigger, particleRadiusPx, variant],
  );

  const getBodyAnimationClass = useCallback(() => {
    if (!isPopping) return '';
    if (isReducedMotion) {
      return variant === 'leave' ? 'gw-pop-reduced-leave' : '';
    }
    return variant === 'leave' ? 'gw-pop-body-leave' : 'gw-pop-body-stay';
  }, [isPopping, isReducedMotion, variant]);

  const getIconAnimationClass = useCallback(() => {
    if (!isPopping || isReducedMotion) return '';
    return variant === 'leave' ? 'gw-pop-icon-leave' : 'gw-pop-hop-stay';
  }, [isPopping, isReducedMotion, variant]);

  const getTextAnimationClass = useCallback(() => {
    if (!isPopping || isReducedMotion) return '';
    return variant === 'leave' ? 'gw-pop-text-leave' : 'gw-pop-hop-stay';
  }, [isPopping, isReducedMotion, variant]);

  return {
    isPopping,
    isReducedMotion,
    droplets,
    shards,
    triggerPop,
    getBodyAnimationClass,
    getIconAnimationClass,
    getTextAnimationClass,
  };
}
