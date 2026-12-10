import React, { useEffect, useRef, useState } from 'react';
import {
  DESIGN_MIN_HEIGHT,
  DESIGN_MIN_WIDTH,
  StageMetrics,
  StagePortalContext,
  computeStageMetrics,
} from '../utils/stagePortalContext';

interface GameStageProps {
  backgroundUrl: string;
  children: React.ReactNode;
}

export const GameStage: React.FC<GameStageProps> = ({ backgroundUrl, children }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [portalHost, setPortalHost] = useState<HTMLDivElement | null>(null);
  const [metrics, setMetrics] = useState<StageMetrics>(() =>
    typeof window !== 'undefined'
      ? computeStageMetrics(window.innerWidth, window.innerHeight)
      : { scale: 1, width: DESIGN_MIN_WIDTH, height: DESIGN_MIN_HEIGHT },
  );

  useEffect(() => {
    const updateSize = () => {
      const el = rootRef.current;
      const vw = el?.clientWidth || window.innerWidth;
      const vh = el?.clientHeight || window.innerHeight;
      setMetrics(computeStageMetrics(vw, vh));
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    const vv = window.visualViewport;
    vv?.addEventListener('resize', updateSize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && rootRef.current) {
      observer = new ResizeObserver(updateSize);
      observer.observe(rootRef.current);
    }

    return () => {
      window.removeEventListener('resize', updateSize);
      vv?.removeEventListener('resize', updateSize);
      observer?.disconnect();
    };
  }, []);

  const stageStyle = {
    width: `${metrics.width}px`,
    height: `${metrics.height}px`,
    transform: metrics.scale < 1 ? `scale(${metrics.scale})` : undefined,
    transformOrigin: 'top left',
    '--gw-stage-w': `${metrics.width}px`,
    '--gw-stage-h': `${metrics.height}px`,
  } as React.CSSProperties;

  return (
    <div
      ref={rootRef}
      className="gw-font-latin fixed inset-0 z-40 h-dvh w-screen overflow-hidden bg-sky-500 select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Background tetap full layar mengikuti ukuran viewport/IFP tanpa bar hitam */}
      {backgroundUrl && (
        <img
          src={backgroundUrl}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover select-none"
        />
      )}

      {/* Panggung terskala proporsional agar seluruh konten & pop-up muat utuh di layar IFP tanpa terpotong */}
      <StagePortalContext.Provider value={portalHost}>
        <div style={stageStyle} className="relative z-10 flex flex-col overflow-hidden">
          {children}
          <div ref={setPortalHost} />
        </div>
      </StagePortalContext.Provider>
    </div>
  );
};
