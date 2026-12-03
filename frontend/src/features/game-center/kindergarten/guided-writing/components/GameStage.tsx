import React from 'react';

interface GameStageProps {
  backgroundUrl: string;
  children: React.ReactNode;
}

export const GameStage: React.FC<GameStageProps> = ({ backgroundUrl, children }) => {
  return (
    <div
      className="fixed inset-0 z-40 overflow-x-hidden overflow-y-auto bg-sky-500 select-none gw-font-latin"
      style={{ touchAction: 'pan-y' }}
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

      {/* Konten operasional full layar & responsif (bisa scroll jika konten memanjang) */}
      <div className="relative z-10 flex min-h-full w-full flex-col">{children}</div>
    </div>
  );
};
