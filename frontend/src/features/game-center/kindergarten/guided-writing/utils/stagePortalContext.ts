import { createContext, useContext } from 'react';

export const DESIGN_MIN_WIDTH = 1140;
export const DESIGN_MIN_HEIGHT = 760;

export interface StageMetrics {
  scale: number;
  width: number;
  height: number;
}

export function computeStageMetrics(vw: number, vh: number): StageMetrics {
  if (vw <= 0 || vh <= 0) {
    return { scale: 1, width: DESIGN_MIN_WIDTH, height: DESIGN_MIN_HEIGHT };
  }
  const scale = Math.min(1, vw / DESIGN_MIN_WIDTH, vh / DESIGN_MIN_HEIGHT);
  return {
    scale,
    width: Math.ceil(vw / scale),
    height: Math.ceil(vh / scale),
  };
}

export const StagePortalContext = createContext<HTMLElement | null>(null);

export function useStagePortalContainer(): HTMLElement {
  const target = useContext(StagePortalContext);
  return target ?? document.body;
}
