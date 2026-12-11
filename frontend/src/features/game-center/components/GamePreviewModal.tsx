import React, { useEffect } from 'react';
import { GameDefinition } from '@/types';
import { KindergartenCardArt } from './KindergartenCardArt';

interface GamePreviewModalProps {
  definition: GameDefinition | null;
  framePlayUrl: string;
  playGlyphUrl: string;
  closeIconUrl: string;
  onClose: () => void;
  onStartPlay: (slug: string) => void;
}

export const GamePreviewModal: React.FC<GamePreviewModalProps> = ({
  definition,
  framePlayUrl,
  playGlyphUrl,
  closeIconUrl,
  onClose,
  onStartPlay,
}) => {
  useEffect(() => {
    if (!definition) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [definition, onClose]);

  if (!definition) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm select-none font-kid-body"
      role="dialog"
      aria-modal="true"
      aria-label={definition.title}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-[400px] flex-col items-center rounded-[38px] border-3 border-white/85 bg-gradient-to-b from-white/58 via-sky-100/36 to-cyan-200/46 px-5 pt-6 pb-5 backdrop-blur-md"
        style={{
          boxShadow:
            'inset 0 12px 26px rgba(255,255,255,0.88), inset 0 -10px 22px rgba(56,189,248,0.34), 0 24px 52px rgba(8,47,73,0.56)',
        }}
      >
        {/* Kilau gelembung laut selaras widget TIRTANUSA */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3.5 left-6 h-3 w-12 -rotate-10 rounded-full bg-white/75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-5 bottom-4 h-2.5 w-2.5 rounded-full bg-white/75"
        />

        {/* Tombol Tutup Bulat Khas Ocean UI */}
        <button
          type="button"
          onClick={onClose}
          data-testid="btn-close-game-preview"
          aria-label="Tutup detail permainan"
          className="absolute -top-4 -right-4 z-20 flex h-[58px] w-[58px] cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-90 focus:outline-none sm:h-[64px] sm:w-[64px]"
        >
          <img
            src={closeIconUrl}
            alt="Tutup"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-xl"
          />
        </button>

        {/* Bingkai Ilustrasi Permainan Pas & Ringkas */}
        <div className="h-40 w-full overflow-hidden rounded-[24px] border-3 border-white/85 shadow-inner sm:h-44">
          <KindergartenCardArt slug={definition.slug} />
        </div>

        {/* Judul & Deskripsi Singkat */}
        <div className="mt-3.5 text-center">
          <h2 className="font-kid-display text-2xl font-bold text-white [text-shadow:0_2px_6px_rgba(8,47,73,0.75)] sm:text-[1.7rem]">
            {definition.title}
          </h2>
          <p className="mt-1 px-2 text-xs font-extrabold leading-relaxed text-sky-50 [text-shadow:0_1px_3px_rgba(8,47,73,0.75)] sm:text-sm">
            {definition.description}
          </p>
        </div>

        {/* Tombol Utama EduPlay Hijau "Mulai Main!" */}
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            data-testid={`btn-start-game-${definition.slug}`}
            onClick={() => onStartPlay(definition.slug)}
            className="group relative inline-flex aspect-[2064/1152] w-48 cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:w-52"
          >
            <img
              src={framePlayUrl}
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_6px_14px_rgba(12,74,110,0.34)]"
            />
            <span className="relative z-10 inline-flex items-center justify-center gap-1 pr-2 pb-[3%] font-kid-display text-lg font-bold text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.55)] sm:text-xl">
              <img
                src={playGlyphUrl}
                alt=""
                draggable={false}
                className="-mx-3 h-11 w-11 object-contain sm:h-12 sm:w-12"
              />
              <span>Mulai Main!</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
