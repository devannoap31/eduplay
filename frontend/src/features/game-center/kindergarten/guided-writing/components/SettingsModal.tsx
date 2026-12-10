import React from 'react';
import { createPortal } from 'react-dom';
import { GUIDED_WRITING_ASSETS } from '../assets';
import { GuidedWritingSettings } from '../types';
import { useStagePortalContainer } from '../utils/stagePortalContext';

interface SettingsModalProps {
  isOpen: boolean;
  settings: GuidedWritingSettings;
  onClose: () => void;
  onGoToMenu: () => void;
  onUpdateSettings: (partial: Partial<GuidedWritingSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onClose,
  onGoToMenu,
  onUpdateSettings,
}) => {
  const portalTarget = useStagePortalContainer();

  if (!isOpen) return null;

  const { close, btnMusic, btnPlay } = GUIDED_WRITING_ASSETS.icons;

  return createPortal(
    <div
      className="gw-font-latin fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-6 backdrop-blur-xs select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Game"
    >
      <div className="gw-modal-pop relative flex w-full max-w-[580px] flex-col items-center rounded-[38px] border-6 border-amber-400 bg-gradient-to-b from-amber-50 to-orange-50 px-8 py-9 shadow-2xl lg:px-10 lg:py-10">
        {/* Tombol Close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pengaturan"
          className="absolute -top-7 -right-7 flex h-[84px] w-[84px] cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-90 focus:outline-none lg:h-[98px] lg:w-[98px]"
        >
          <img
            src={close}
            alt="Tutup"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-xl"
          />
        </button>

        <h2 className="gw-font-latin mb-7 text-center text-3xl font-bold text-amber-950 lg:text-4xl">
          Pengaturan
        </h2>

        {/* Volume dengan icon btn-music.svg dan geret kapasitas di sampingnya */}
        <div className="flex w-full items-center gap-5 rounded-[28px] border-4 border-amber-200 bg-white px-6 py-5 shadow-sm">
          <img
            src={btnMusic}
            alt="Volume Musik"
            draggable={false}
            className="h-[80px] w-[80px] shrink-0 object-contain drop-shadow lg:h-[92px] lg:w-[92px]"
          />

          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="gw-font-latin text-xl font-bold text-slate-800 lg:text-2xl">
                Volume
              </span>
              <span className="gw-font-latin text-xl font-bold text-amber-700 lg:text-2xl">
                {Math.round(settings.volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.volume * 100)}
              onChange={(e) => {
                const vol = Number(e.target.value) / 100;
                onUpdateSettings({
                  volume: vol,
                  musicEnabled: vol > 0,
                  sfxEnabled: vol > 0,
                });
              }}
              aria-label="Atur besar volume"
              className="h-8 w-full cursor-pointer accent-amber-500"
            />
          </div>
        </div>

        {/* Di bawah volume: tombol play menuju kembali ke halaman pilih menu GuidedWriting */}
        <button
          type="button"
          onClick={onGoToMenu}
          aria-label="Kembali ke menu pilihan Guided Writing"
          className="mt-7 flex h-[92px] w-[92px] cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none lg:h-[108px] lg:w-[108px]"
        >
          <img
            src={btnPlay}
            alt="Ke Menu Pilihan"
            draggable={false}
            className="h-full w-full object-contain drop-shadow-xl"
          />
        </button>
      </div>
    </div>,
    portalTarget,
  );
};
