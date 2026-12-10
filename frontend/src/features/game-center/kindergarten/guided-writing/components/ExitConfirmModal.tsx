import React from 'react';
import { createPortal } from 'react-dom';
import { LogOut } from 'lucide-react';
import { GUIDED_WRITING_ASSETS } from '../assets';
import { audioManager } from '../audio/AudioManager';
import { useStagePortalContainer } from '../utils/stagePortalContext';

interface ExitConfirmModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ExitConfirmModal: React.FC<ExitConfirmModalProps> = ({
  isOpen,
  onCancel,
  onConfirm,
}) => {
  const portalTarget = useStagePortalContainer();

  if (!isOpen) return null;

  const { home, textboxBlue, textboxRed } = GUIDED_WRITING_ASSETS.icons;

  return createPortal(
    <div
      className="gw-font-latin fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/65 p-6 backdrop-blur-sm select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Konfirmasi Keluar"
    >
      <div
        className="gw-modal-pop relative flex w-full max-w-[470px] flex-col items-center rounded-[40px] border-3 border-white/85 bg-gradient-to-b from-white/55 via-sky-100/32 to-cyan-200/44 px-7 pt-14 pb-6 text-center backdrop-blur-md lg:max-w-[500px] lg:px-9 lg:pt-16 lg:pb-7"
        style={{
          boxShadow:
            'inset 0 12px 28px rgba(255,255,255,0.88), inset 0 -10px 24px rgba(56,189,248,0.34), 0 26px 56px rgba(8,47,73,0.55)',
        }}
      >
        {/* Kilau gelembung laut */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-4 left-7 h-4 w-20 -rotate-12 rounded-full bg-white/80 blur-[1.5px]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-9 left-5 h-2.5 w-2.5 rounded-full bg-white/90"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-8 bottom-6 h-3 w-3 rounded-full bg-cyan-100/80"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-5 bottom-10 h-2 w-2 rounded-full bg-white/85"
        />

        {/* Lencana Ikon Rumah Mengapung di Puncak Kartu */}
        <div className="pointer-events-none absolute -top-11 left-1/2 flex -translate-x-1/2 items-center justify-center lg:-top-12">
          <span
            aria-hidden="true"
            className="absolute h-22 w-22 rounded-full bg-cyan-300/40 blur-xl lg:h-26 lg:w-26"
          />
          <img
            src={home}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="relative h-[82px] w-[82px] object-contain drop-shadow-[0_12px_20px_rgba(8,47,73,0.45)] lg:h-[92px] lg:w-[92px]"
          />
        </div>

        {/* Judul Pop-up */}
        <h2
          className="gw-font-latin relative z-10 mb-5 text-3xl font-bold text-white lg:mb-6 lg:text-4xl"
          style={{
            textShadow: '0 4px 0 #0c4a6e, 0 8px 18px rgba(15, 23, 42, 0.45)',
          }}
        >
          Keluar Permainan?
        </h2>

        {/* Tombol Aksi Bertema Laut TIRTANUSA */}
        <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tap');
              onCancel();
            }}
            aria-label="Batal keluar permainan"
            className="relative flex h-[82px] min-h-[82px] w-[172px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:w-[186px] lg:w-[196px]"
          >
            <img
              src={textboxBlue}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[96px] w-[172px] max-w-none shrink-0 object-contain drop-shadow-xl sm:h-[104px] sm:w-[186px] lg:h-[110px] lg:w-[196px]"
            />
            <span
              className="gw-font-latin pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center px-4 text-[18px] leading-none font-bold text-white lg:text-[20px]"
              style={{
                top: '48.5%',
                textShadow: '0 2px 0 rgba(15, 23, 42, 0.65), 0 0 8px rgba(15, 23, 42, 0.35)',
              }}
            >
              <span>Batal</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tap');
              onConfirm();
            }}
            aria-label="Ya, keluar ke menu utama"
            className="relative flex h-[82px] min-h-[82px] w-[172px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:w-[186px] lg:w-[196px]"
          >
            <img
              src={textboxRed}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[96px] w-[172px] max-w-none shrink-0 object-contain drop-shadow-xl sm:h-[104px] sm:w-[186px] lg:h-[110px] lg:w-[196px]"
            />
            <span
              className="gw-font-latin pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1.5 px-4 text-[18px] leading-none font-bold text-white lg:text-[20px]"
              style={{
                top: '48.5%',
                textShadow: '0 2px 0 rgba(127, 29, 29, 0.72), 0 0 8px rgba(15, 23, 42, 0.35)',
              }}
            >
              <LogOut className="h-4 w-4 shrink-0 stroke-[2.8] lg:h-5 lg:w-5" />
              <span>Ya, Keluar</span>
            </span>
          </button>
        </div>
      </div>
    </div>,
    portalTarget,
  );
};
