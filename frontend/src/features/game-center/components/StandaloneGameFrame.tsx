import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getAssetUrl } from '@/utils/asset.util';

interface StandaloneGameFrameProps {
  title: string;
  src: string;
}

const HOME_ICON_URL = getAssetUrl('icons/btn-home.svg');

export const StandaloneGameFrame: React.FC<StandaloneGameFrameProps> = ({
  title,
  src,
}) => {
  const navigate = useNavigate();

  return (
    <div
      data-testid="standalone-game-wrapper"
      className="fixed inset-0 z-50 w-screen h-[100dvh] bg-slate-950 flex flex-col overflow-hidden select-none"
    >
      {/* Slim Isolated Navigation Bar */}
      <header className="h-12 md:h-14 2xl:h-18 px-3 md:px-6 bg-slate-900 border-b border-slate-700/80 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => navigate('/game-center')}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-500/20 hover:bg-sky-500/35 border border-sky-300/40 text-white font-kid-display font-bold text-sm md:text-base 2xl:text-xl transition-colors cursor-pointer"
        >
          <img
            src={HOME_ICON_URL}
            alt=""
            draggable={false}
            className="w-7 h-7 md:w-8 md:h-8 2xl:w-11 2xl:h-11 object-contain"
          />
          <span>Kembali ke Game Center</span>
        </button>

        <span className="font-kid-display font-bold text-amber-200 text-sm md:text-lg 2xl:text-2xl truncate max-w-[48vw]">
          {title}
        </span>
      </header>

      {/* Standalone Game Iframe */}
      <iframe
        title={title}
        src={src}
        className="flex-1 w-full h-full border-0 bg-slate-950"
        allow="autoplay; fullscreen"
      />
    </div>
  );
};
