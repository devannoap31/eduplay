import React from 'react';
import { EDUPLAY_UI_ICONS } from '../assets';

export type EduPlayBubbleIconName =
  | 'back'
  | 'close'
  | 'home'
  | 'music'
  | 'playBubble'
  | 'previous'
  | 'settings'
  | 'soundOff'
  | 'soundOn';

interface IconBubbleButtonProps {
  icon: EduPlayBubbleIconName;
  label: string;
  onClick: () => void;
  sizeClass?: string;
  className?: string;
  disabled?: boolean;
  title?: string;
}

export const IconBubbleButton: React.FC<IconBubbleButtonProps> = ({
  icon,
  label,
  onClick,
  sizeClass = 'w-12 h-12 md:w-14 md:h-14 2xl:w-20 2xl:h-20',
  className = '',
  disabled = false,
  title,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={title ?? label}
      className={`relative inline-flex items-center justify-center aspect-square shrink-0 rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${sizeClass} ${className}`}
    >
      <img
        src={EDUPLAY_UI_ICONS[icon]}
        alt=""
        draggable={false}
        className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(0,32,64,0.45)] pointer-events-none"
      />
    </button>
  );
};

interface FramedActionButtonProps {
  variant: 'play' | 'next';
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  showPlayGlyph?: boolean;
  testId?: string;
}

export const FramedActionButton: React.FC<FramedActionButtonProps> = ({
  variant,
  label,
  onClick,
  disabled = false,
  className = '',
  showPlayGlyph = false,
  testId,
}) => {
  const frameSrc =
    variant === 'play' ? EDUPLAY_UI_ICONS.framePlay : EDUPLAY_UI_ICONS.frameNext;

  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      disabled={disabled}
      className={`relative inline-flex items-center justify-center aspect-[2064/1152] min-w-[200px] md:min-w-[250px] 2xl:min-w-[360px] transition-transform duration-150 hover:scale-[1.03] active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300 disabled:opacity-45 disabled:grayscale disabled:pointer-events-none cursor-pointer ${className}`}
    >
      <img
        src={frameSrc}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,25,65,0.45)] pointer-events-none"
      />
      <span className="relative z-10 inline-flex items-center justify-center gap-2 md:gap-3 px-6 text-white font-black tracking-wide text-base md:text-xl 2xl:text-3xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]">
        {showPlayGlyph && (
          <img
            src={EDUPLAY_UI_ICONS.playGlyph}
            alt=""
            draggable={false}
            className="w-5 h-5 md:w-6 md:h-6 2xl:w-9 2xl:h-9 object-contain"
          />
        )}
        <span>{label}</span>
      </span>
    </button>
  );
};
