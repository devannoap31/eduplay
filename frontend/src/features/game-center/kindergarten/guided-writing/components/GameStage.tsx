import React from 'react';

interface GameStageProps {
  backgroundUrl: string;
  children: React.ReactNode;
}

export const GameStage: React.FC<GameStageProps> = ({ backgroundUrl, children }) => {
  return (
    <div
      className="fixed inset-0 z-40 flex h-dvh w-screen flex-col overflow-hidden bg-sky-500 select-none gw-font-latin"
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

      {/* Konten operasional terkunci 1 layar agar navigasi atas selalu diam & tidak ikut ter-scroll */}
      <div className="relative z-10 flex min-h-0 flex-1 w-full flex-col overflow-hidden">
        {children}
      </div>
    </div>
  );
};
