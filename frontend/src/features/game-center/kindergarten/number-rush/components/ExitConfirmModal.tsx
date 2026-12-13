import React from 'react';
import { EDUPLAY_UI_ICONS } from '../assets';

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
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/65 p-4 sm:p-6 backdrop-blur-sm select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Konfirmasi Keluar"
    >
      <div
        className="relative flex w-full max-w-[440px] flex-col items-center rounded-[32px] sm:rounded-[40px] border-3 border-white/85 bg-gradient-to-b from-white/55 via-sky-100/32 to-cyan-200/44 px-5 pt-13 pb-6 text-center backdrop-blur-md lg:max-w-[500px] lg:px-9 lg:pt-16 lg:pb-7"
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

        {/* Lencana Ikon Rumah Mengapung di Puncak Kartu */}
        <div className="pointer-events-none absolute -top-10 left-1/2 flex -translate-x-1/2 items-center justify-center lg:-top-12">
          <span
            aria-hidden="true"
            className="absolute h-20 w-20 rounded-full bg-cyan-300/40 blur-xl lg:h-24 lg:w-24"
          />
          <img
            src={EDUPLAY_UI_ICONS.home}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="relative h-[74px] w-[74px] object-contain drop-shadow-[0_12px_20px_rgba(8,47,73,0.45)] lg:h-[92px] lg:w-[92px]"
          />
        </div>

        <h2
          className="relative z-10 mb-5 text-2xl sm:text-3xl lg:text-4xl font-black text-white"
          style={{
            textShadow: '0 4px 0 #0c4a6e, 0 8px 18px rgba(15, 23, 42, 0.45)',
          }}
        >
          Keluar Permainan?
        </h2>

        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={onCancel}
            className="relative inline-flex h-[52px] sm:h-[60px] w-[138px] sm:w-[165px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none"
          >
            <img
              src={EDUPLAY_UI_ICONS.textboxBlue}
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain drop-shadow-md"
            />
            <span className="relative z-10 text-base sm:text-lg font-black text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]">
              Batal
            </span>
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="relative inline-flex h-[52px] sm:h-[60px] w-[150px] sm:w-[175px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none"
          >
            <img
              src={EDUPLAY_UI_ICONS.textboxRed}
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain drop-shadow-md"
            />
            <span className="relative z-10 text-base sm:text-lg font-black text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]">
              Ya, Keluar
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
