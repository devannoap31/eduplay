import React, { useEffect, useState } from 'react';
import { STAGE_HEIGHT, STAGE_WIDTH } from '../constants';

interface GameStageProps {
  backgroundUrl: string;
  children: React.ReactNode;
}

function computeStageScale(): number {
  if (typeof window === 'undefined') return 1;
  return Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT);
}

export const GameStage: React.FC<GameStageProps> = ({ backgroundUrl, children }) => {
  const [scale, setScale] = useState<number>(computeStageScale);

  useEffect(() => {
    const handleResize = () => {
      setScale(computeStageScale());
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-slate-950 select-none gw-font-latin"
      style={{ touchAction: 'none' }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        className="relative overflow-hidden shadow-2xl"
        style={{
          width: `${STAGE_WIDTH}px`,
          height: `${STAGE_HEIGHT}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
          flexShrink: 0,
        }}
      >
        {backgroundUrl && (
          <img
            src={backgroundUrl}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
          />
        )}
        <div className="relative z-10 h-full w-full">{children}</div>
      </div>
    </div>
  );
};
