import React from 'react';
import { EDUPLAY_UI_ICONS } from '../assets';
import { FramedActionButton, IconBubbleButton } from './UiIconButton';

interface SettingsPauseModalProps {
  isOpen: boolean;
  volume: number;
  soundEnabled: boolean;
  onChangeVolume: (volume: number) => void;
  onResume: () => void;
  onRestart: () => void;
  onBackToMenu: () => void;
}

export const SettingsPauseModal: React.FC<SettingsPauseModalProps> = ({
  isOpen,
  volume,
  soundEnabled,
  onChangeVolume,
  onResume,
  onRestart,
  onBackToMenu,
}) => {
  if (!isOpen) return null;

  const displayPercent = soundEnabled ? Math.round(volume * 100) : 0;

  return (
    <div
      data-testid="pause-settings-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan dan Jeda Permainan"
      className="fixed inset-0 z-55 flex items-center justify-center bg-slate-950/65 p-6 backdrop-blur-xs select-none"
    >
      <div className="relative flex w-full max-w-[560px] 2xl:max-w-[780px] flex-col items-center rounded-[36px] border-6 border-amber-400 bg-gradient-to-b from-amber-50 to-orange-50 px-7 py-8 2xl:px-12 2xl:py-12 shadow-2xl">
        {/* Tombol Close identik dengan Guided Writing */}
        <IconBubbleButton
          icon="close"
          label="Tutup dan lanjutkan"
          onClick={onResume}
          className="!absolute -top-6 -right-6"
          sizeClass="h-[74px] w-[74px] md:h-[86px] md:w-[86px] 2xl:h-[112px] 2xl:w-[112px]"
        />

        <h2 className="font-kid-display mb-6 text-center text-3xl md:text-4xl 2xl:text-5xl font-bold text-amber-950">
          Permainan Dijeda
        </h2>

        {/* Slider Volume Efek Suara dengan btn-music.svg */}
        <div className="mb-7 flex w-full items-center gap-5 rounded-[28px] border-4 border-amber-200 bg-white px-5 py-4 shadow-sm">
          <img
            src={EDUPLAY_UI_ICONS.music}
            alt="Volume Suara"
            draggable={false}
            className="h-[68px] w-[68px] md:h-[80px] md:w-[80px] 2xl:h-[104px] 2xl:w-[104px] shrink-0 object-contain drop-shadow"
          />
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-kid-display text-lg md:text-xl 2xl:text-3xl font-bold text-slate-800">
                Volume Suara
              </span>
              <span className="font-kid-display text-lg md:text-xl 2xl:text-3xl font-bold text-amber-700 tabular-nums">
                {displayPercent}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={displayPercent}
              onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
              className="h-3 w-full cursor-pointer accent-amber-500"
            />
          </div>
        </div>

        {/* Tombol Aksi Memakai Aset Frame EduPlay */}
        <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4">
          <FramedActionButton
            variant="play"
            label="Lanjutkan"
            showPlayGlyph
            size="md"
            onClick={onResume}
          />
          <FramedActionButton
            variant="next"
            label="Ulangi"
            size="md"
            onClick={onRestart}
          />
        </div>

        <div className="mt-4 flex items-center justify-center gap-4">
          <IconBubbleButton
            icon="previous"
            label="Kembali ke Menu Number Rush"
            title="Kembali ke Menu Number Rush"
            onClick={onBackToMenu}
          />
        </div>
      </div>
    </div>
  );
};
