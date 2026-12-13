/**
 * BubbleButton.tsx — Tombol gelembung kaca serbaguna dengan ikon SVG & kilau air (gelembung satelit).
 * Dipakai di hampir semua screen (Welcome, Tutorial, Learning, Result) dan BottomQuickMenu / GameMascot.
 */
import React from 'react'

export type BubbleIconName =
  | 'play'
  | 'home'
  | 'next'
  | 'prev'
  | 'sound-on'
  | 'sound-off'
  | 'music'
  | 'undo'
  | 'replay'
  | 'pause'
  | 'fullscreen'
  | 'exit-fullscreen'
  | 'info'
  | 'close'
  | 'none'

interface BubbleButtonProps {
  variant?: 'aqua' | 'sun' | 'mint' | 'coral'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  pill?: boolean
  icon?: BubbleIconName
  label?: string
  title?: string
  ariaLabel?: string
  hideSatellites?: boolean
  className?: string
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void
  children?: React.ReactNode
}

/** Menentukan ukuran tinggi/lebar tombol & padding berdasarkan bentuk (pill atau bulat) dan prop size. */
function getSizeClass(pill: boolean, size: NonNullable<BubbleButtonProps['size']>): string {
  if (pill) {
    switch (size) {
      case 'sm':
        return 'h-12 gap-2 px-5 text-sm sm:text-base'
      case 'lg':
        return 'h-16 gap-3 px-8 text-xl sm:h-[70px] sm:px-9 sm:text-2xl'
      case 'xl':
        return 'h-[72px] gap-3.5 px-10 text-2xl sm:h-20 sm:px-12 sm:text-3xl'
      default:
        return 'h-14 gap-2.5 px-6 text-base sm:text-lg'
    }
  }
  switch (size) {
    case 'sm':
      return 'h-12 w-12'
    case 'lg':
      return 'h-16 w-16 sm:h-[70px] sm:w-[70px]'
    case 'xl':
      return 'h-20 w-20 sm:h-22 sm:w-22'
    default:
      return 'h-13 w-13 sm:h-14 sm:w-14'
  }
}

function getIconSizeClass(size: NonNullable<BubbleButtonProps['size']>): string {
  switch (size) {
    case 'sm':
      return 'h-6 w-6'
    case 'lg':
      return 'h-8 w-8'
    case 'xl':
      return 'h-9 w-9 sm:h-10 sm:w-10'
    default:
      return 'h-7 w-7'
  }
}

/** Komponen tombol utama bergaya gelembung air; menerima varian warna (aqua, sun, mint, coral). */
export const BubbleButton: React.FC<BubbleButtonProps> = ({
  variant = 'aqua',
  size = 'md',
  pill = false,
  icon = 'none',
  label = '',
  title,
  ariaLabel,
  hideSatellites = false,
  className = '',
  onClick,
  children,
}) => {
  const variantClass = `bubble-btn--${variant}`
  const sizeClass = getSizeClass(pill, size)
  const iconSizeClass = getIconSizeClass(size)

  return (
    <button
      type="button"
      className={`bubble-btn shrink-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/80 ${
        pill ? 'bubble-btn--pill' : ''
      } ${variantClass} ${sizeClass} ${className}`}
      title={title ?? label}
      aria-label={ariaLabel ?? label ?? title}
      onClick={onClick}
    >
      {!hideSatellites && (
        <>
          <span
            className="bubble-satellite -top-1 -right-0.5 h-3.5 w-3.5"
            aria-hidden="true"
          />
          <span
            className="bubble-satellite top-3 -right-2 h-2 w-2"
            aria-hidden="true"
          />
        </>
      )}

      {icon !== 'none' && (
        <svg
          viewBox="0 0 24 24"
          className={`relative z-10 shrink-0 drop-shadow-[0_2px_2px_rgba(7,56,115,0.45)] ${iconSizeClass}`}
          fill="currentColor"
          aria-hidden="true"
        >
          {icon === 'play' && (
            <path d="M8.2 5.4c-.9-.6-2.2.1-2.2 1.2v10.8c0 1.1 1.3 1.8 2.2 1.2l9.2-5.4c.9-.5.9-1.9 0-2.4L8.2 5.4z" />
          )}
          {icon === 'home' && (
            <path d="M11.3 3.7a1.1 1.1 0 0 1 1.4 0l7.6 6.4c.7.6.3 1.7-.6 1.7H18v7.1c0 .7-.6 1.3-1.3 1.3h-2.9c-.5 0-.9-.4-.9-.9v-3.6a.9.9 0 0 0-.9-.9c-.5 0-.9.4-.9.9v3.6c0 .5-.4.9-.9.9H7.3c-.7 0-1.3-.6-1.3-1.3v-7.1H4.3c-.9 0-1.3-1.1-.6-1.7l7.6-6.4z" />
          )}
          {icon === 'next' && (
            <path d="M6.4 6.1c-.8-.5-1.9.1-1.9 1.1v9.6c0 1 1.1 1.6 1.9 1.1l7.1-4.8c.7-.5.7-1.6 0-2.1L6.4 6.1zm10.6-.3a1.5 1.5 0 0 0-1.5 1.5v9.4a1.5 1.5 0 0 0 3 0V7.3a1.5 1.5 0 0 0-1.5-1.5z" />
          )}
          {icon === 'prev' && (
            <path d="M17.6 6.1c.8-.5 1.9.1 1.9 1.1v9.6c0 1-1.1 1.6-1.9 1.1l-7.1-4.8c-.7-.5-.7-1.6 0-2.1l7.1-4.8zM7 5.8a1.5 1.5 0 0 1 1.5 1.5v9.4a1.5 1.5 0 0 1-3 0V7.3A1.5 1.5 0 0 1 7 5.8z" />
          )}
          {icon === 'sound-on' && (
            <path d="M11.6 5.2 7.8 8.4H5.1c-.8 0-1.5.7-1.5 1.5v4.2c0 .8.7 1.5 1.5 1.5h2.7l3.8 3.2c.8.7 2 .1 2-.9V6.1c0-1-1.2-1.6-2-.9zm4.6 3.1a1.1 1.1 0 0 0-1.4 1.7c.7.6 1.1 1.3 1.1 2s-.4 1.4-1.1 2a1.1 1.1 0 1 0 1.4 1.7c1.2-1 1.9-2.3 1.9-3.7s-.7-2.7-1.9-3.7zm2.5-2.6a1.1 1.1 0 0 0-1.4 1.7c1.5 1.3 2.3 2.9 2.3 4.6s-.8 3.3-2.3 4.6a1.1 1.1 0 0 0 1.4 1.7c2-1.7 3.1-3.9 3.1-6.3s-1.1-4.6-3.1-6.3z" />
          )}
          {icon === 'sound-off' && (
            <path d="M11.6 5.2 7.8 8.4H5.1c-.8 0-1.5.7-1.5 1.5v4.2c0 .8.7 1.5 1.5 1.5h2.7l3.8 3.2c.8.7 2 .1 2-.9V6.1c0-1-1.2-1.6-2-.9zm8.1 4.1a1.1 1.1 0 0 0-1.6 0L16.7 10.7l-1.4-1.4a1.1 1.1 0 1 0-1.6 1.6l1.4 1.4-1.4 1.4a1.1 1.1 0 1 0 1.6 1.6l1.4-1.4 1.4 1.4a1.1 1.1 0 0 0 1.6-1.6l-1.4-1.4 1.4-1.4a1.1 1.1 0 0 0 0-1.6z" />
          )}
          {icon === 'undo' && (
            <path d="M10.2 6.2a1.2 1.2 0 0 0-2-.9L3.6 9.8a1.2 1.2 0 0 0 0 1.8l4.6 4.5a1.2 1.2 0 0 0 2-.9v-2.4c3.3 0 5.6 1.2 7.2 3.8.4.6 1.3.4 1.3-.3 0-4.9-3.1-8.2-8.5-8.4V6.2z" />
          )}
          {icon === 'replay' && (
            <path d="M12 4.5a7.5 7.5 0 1 0 7.1 9.8 1.2 1.2 0 1 0-2.3-.7A5.1 5.1 0 1 1 12 6.9c1.4 0 2.7.6 3.6 1.5l-1.9 1.9c-.6.6-.2 1.7.7 1.7h4.9c.6 0 1-.4 1-1V6.1c0-.9-1.1-1.3-1.7-.7l-1.3 1.3A7.4 7.4 0 0 0 12 4.5z" />
          )}
          {icon === 'pause' && (
            <path d="M7.8 5.5A1.8 1.8 0 0 0 6 7.3v9.4a1.8 1.8 0 1 0 3.6 0V7.3a1.8 1.8 0 0 0-1.8-1.8zm8.4 0a1.8 1.8 0 0 0-1.8 1.8v9.4a1.8 1.8 0 1 0 3.6 0V7.3a1.8 1.8 0 0 0-1.8-1.8z" />
          )}
          {icon === 'fullscreen' && (
            <path d="M5 10a1.2 1.2 0 0 0 1.2-1.2V6.2h2.6a1.2 1.2 0 1 0 0-2.4H5A1.2 1.2 0 0 0 3.8 5v3.8A1.2 1.2 0 0 0 5 10zm14 0a1.2 1.2 0 0 0 1.2-1.2V5A1.2 1.2 0 0 0 19 3.8h-3.8a1.2 1.2 0 1 0 0 2.4h2.6v2.6A1.2 1.2 0 0 0 19 10zM5 14a1.2 1.2 0 0 0-1.2 1.2V19A1.2 1.2 0 0 0 5 20.2h3.8a1.2 1.2 0 1 0 0-2.4H6.2v-2.6A1.2 1.2 0 0 0 5 14zm14 0a1.2 1.2 0 0 0-1.2 1.2v2.6h-2.6a1.2 1.2 0 1 0 0 2.4H19a1.2 1.2 0 0 0 1.2-1.2v-3.8A1.2 1.2 0 0 0 19 14z" />
          )}
          {icon === 'exit-fullscreen' && (
            <path d="M8.8 10A1.2 1.2 0 0 0 10 8.8V5a1.2 1.2 0 1 0-2.4 0v2.6H5a1.2 1.2 0 1 0 0 2.4h3.8zm6.4 0H19a1.2 1.2 0 1 0 0-2.4h-2.6V5a1.2 1.2 0 1 0-2.4 0v3.8a1.2 1.2 0 0 0 1.2 1.2zM8.8 14H5a1.2 1.2 0 1 0 0 2.4h2.6V19a1.2 1.2 0 1 0 2.4 0v-3.8A1.2 1.2 0 0 0 8.8 14zm6.4 0a1.2 1.2 0 0 0-1.2 1.2V19a1.2 1.2 0 1 0 2.4 0v-2.6H19a1.2 1.2 0 1 0 0-2.4h-3.8z" />
          )}
          {icon === 'close' && (
            <path d="M18.3 5.7a1.3 1.3 0 0 0-1.8 0L12 10.2 7.5 5.7a1.3 1.3 0 1 0-1.8 1.8L10.2 12l-4.5 4.5a1.3 1.3 0 1 0 1.8 1.8l4.5-4.5 4.5 4.5a1.3 1.3 0 1 0 1.8-1.8L13.8 12l4.5-4.5a1.3 1.3 0 0 0 0-1.8z" />
          )}
          {icon === 'info' && (
            <path d="M12 5.5a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zm0 5.2a1.5 1.5 0 0 0-1.5 1.5v5.5a1.5 1.5 0 1 0 3 0v-5.5a1.5 1.5 0 0 0-1.5-1.5z" />
          )}
        </svg>
      )}

      {label && (
        <span className="relative z-10 font-black tracking-wide drop-shadow-[0_2px_3px_rgba(7,56,115,0.45)]">
          {label}
        </span>
      )}
      {children}
    </button>
  )
}
