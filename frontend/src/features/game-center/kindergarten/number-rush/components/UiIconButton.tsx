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
  testId?: string;
}

export const IconBubbleButton: React.FC<IconBubbleButtonProps> = ({
  icon,
  label,
  onClick,
  sizeClass = 'h-[60px] w-[60px] md:h-[74px] md:w-[74px] 2xl:h-[108px] 2xl:w-[108px]',
  className = '',
  disabled = false,
  title,
  testId,
}) => {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={title ?? label}
      className={`relative inline-flex aspect-square shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-90 focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300 disabled:pointer-events-none disabled:opacity-50 ${sizeClass} ${className}`}
    >
      <img
        src={EDUPLAY_UI_ICONS[icon]}
        alt=""
        draggable={false}
        className="pointer-events-none h-full w-full object-contain drop-shadow-lg"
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
  size?: 'md' | 'lg';
  testId?: string;
}

export const FramedActionButton: React.FC<FramedActionButtonProps> = ({
  variant,
  label,
  onClick,
  disabled = false,
  className = '',
  showPlayGlyph = false,
  size = 'lg',
  testId,
}) => {
  const frameSrc =
    variant === 'play' ? EDUPLAY_UI_ICONS.framePlay : EDUPLAY_UI_ICONS.frameNext;

  const isCompactSize = size === 'md';

  const buttonDimensions = isCompactSize
    ? 'h-[66px] w-[200px] md:h-[78px] md:w-[240px] 2xl:h-[112px] 2xl:w-[340px]'
    : 'h-[76px] w-[245px] md:h-[90px] md:w-[295px] 2xl:h-[134px] 2xl:w-[440px]';

  const frameImageDimensions = isCompactSize
    ? 'h-[112px] w-[200px] md:h-[134px] md:w-[240px] 2xl:h-[192px] 2xl:w-[340px]'
    : 'h-[134px] w-[245px] md:h-[162px] md:w-[295px] 2xl:h-[240px] 2xl:w-[440px]';

  const textClasses = isCompactSize
    ? 'text-lg md:text-xl 2xl:text-3xl'
    : 'text-xl md:text-2xl 2xl:text-4xl';

  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      disabled={disabled}
      className={`relative flex shrink-0 cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300 disabled:pointer-events-none disabled:opacity-45 disabled:grayscale ${buttonDimensions} ${className}`}
    >
      <img
        src={frameSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`pointer-events-none max-w-none shrink-0 object-contain drop-shadow-xl ${frameImageDimensions}`}
      />
      <div
        className={`pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center ${
          showPlayGlyph ? 'gap-0.5 pr-3' : 'px-4'
        }`}
        style={{ top: '48.5%' }}
      >
        {showPlayGlyph && (
          <img
            src={EDUPLAY_UI_ICONS.playGlyph}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`shrink-0 object-contain drop-shadow ${
              isCompactSize
                ? '-mx-3 h-[54px] w-[54px] md:-mx-3.5 md:h-[66px] md:w-[66px] 2xl:-mx-5 2xl:h-[94px] 2xl:w-[94px]'
                : '-mx-3.5 h-[62px] w-[62px] md:-mx-4 md:h-[78px] md:w-[78px] 2xl:-mx-6 2xl:h-[116px] 2xl:w-[116px]'
            }`}
          />
        )}
        <span
          className={`font-kid-display font-bold tracking-wide text-white whitespace-nowrap ${textClasses}`}
          style={{
            textShadow: '0 3px 0 rgba(15, 23, 42, 0.5)',
          }}
        >
          {label}
        </span>
      </div>
    </button>
  );
};
