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
  showAmbientBubbles?: boolean;
  children: React.ReactNode;
}

const AMBIENT_OCEAN_BUBBLES = [
  { left: '5%', top: '76%', size: 16, delay: '0s', dur: '5.8s', drift: '14px' },
  { left: '10%', top: '64%', size: 24, delay: '1.2s', dur: '6.4s', drift: '-12px' },
  { left: '15%', top: '84%', size: 12, delay: '2.4s', dur: '5.2s', drift: '10px' },
  { left: '21%', top: '74%', size: 18, delay: '0.7s', dur: '6.0s', drift: '-14px' },
  { left: '28%', top: '88%', size: 14, delay: '3.1s', dur: '5.5s', drift: '12px' },
  { left: '36%', top: '82%', size: 22, delay: '1.8s', dur: '6.6s', drift: '-10px' },
  { left: '48%', top: '86%', size: 13, delay: '0.4s', dur: '5.4s', drift: '15px' },
  { left: '58%', top: '84%', size: 20, delay: '2.7s', dur: '6.2s', drift: '-12px' },
  { left: '68%', top: '79%', size: 15, delay: '1.0s', dur: '5.7s', drift: '13px' },
  { left: '76%', top: '86%', size: 26, delay: '0.5s', dur: '6.8s', drift: '-16px' },
  { left: '83%', top: '70%', size: 14, delay: '2.1s', dur: '5.3s', drift: '11px' },
  { left: '89%', top: '78%', size: 22, delay: '3.5s', dur: '6.3s', drift: '-14px' },
  { left: '94%', top: '64%', size: 16, delay: '1.5s', dur: '5.6s', drift: '-12px' },
  { left: '12%', top: '38%', size: 12, delay: '2.9s', dur: '5.9s', drift: '10px' },
  { left: '86%', top: '40%', size: 14, delay: '0.9s', dur: '6.1s', drift: '-11px' },
] as const;

export const GameStage: React.FC<GameStageProps> = ({
  backgroundUrl,
  showAmbientBubbles = false,
  children,
}) => {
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

      {/* Gelembung transparan dekoratif khusus halaman Mode, Kategori, Pilih Kelas & Daftar Murid */}
      {showAmbientBubbles && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
        >
          {AMBIENT_OCEAN_BUBBLES.map((b, idx) => (
            <span
              key={idx}
              className="gw-ambient-bubble-orb gw-ambient-bubble absolute rounded-full"
              style={
                {
                  left: b.left,
                  top: b.top,
                  width: `${b.size}px`,
                  height: `${b.size}px`,
                  '--gw-bdelay': b.delay,
                  '--gw-bdur': b.dur,
                  '--gw-bdrift': b.drift,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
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
