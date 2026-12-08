import React, { useEffect, useRef } from 'react'
import type { ObjectVariant, SortColor } from '../types'
import { GameMascot } from './GameMascot'
import { ObjectIllustration } from './ObjectIllustration'

interface CorrectCelebrationPopupProps {
  praiseTitle: string
  sentence: string
  itemVariant?: ObjectVariant
  itemColor?: SortColor
  streak?: number
  onDismiss?: () => void
}

const SPARKLE_STARS = [
  { id: 1, className: '-top-7 left-6 h-10 w-10 text-amber-300', delay: '0s' },
  { id: 2, className: '-top-9 left-1/2 -translate-x-1/2 h-12 w-12 text-yellow-300', delay: '0.15s' },
  { id: 3, className: '-top-7 right-6 h-10 w-10 text-amber-400', delay: '0.3s' },
  { id: 4, className: 'top-1/3 -left-7 h-9 w-9 text-yellow-200', delay: '0.2s' },
  { id: 5, className: 'top-1/3 -right-7 h-9 w-9 text-amber-300', delay: '0.4s' },
  { id: 6, className: '-bottom-6 left-10 h-9 w-9 text-amber-300', delay: '0.1s' },
  { id: 7, className: '-bottom-7 right-10 h-11 w-11 text-yellow-300', delay: '0.25s' },
]

export const CorrectCelebrationPopup: React.FC<CorrectCelebrationPopupProps> = ({
  praiseTitle,
  sentence,
  itemVariant,
  itemColor,
  streak = 0,
  onDismiss,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (onDismiss) {
      overlayRef.current?.focus({ preventScroll: true })
    }
  }, [onDismiss])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>): void => {
    if (!onDismiss) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onDismiss()
    }
  }

  return (
    <div
      ref={overlayRef}
      role={onDismiss ? 'button' : undefined}
      tabIndex={onDismiss ? 0 : undefined}
      data-tv-modal={onDismiss ? 'true' : undefined}
      aria-label={onDismiss ? `${praiseTitle} ${sentence}. Ketuk di mana saja untuk lanjut.` : undefined}
      aria-live="polite"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-sky-950/25 p-4 backdrop-blur-[2px] focus:outline-none ${
        onDismiss ? 'cursor-pointer' : 'pointer-events-none'
      }`}
      onClick={onDismiss}
      onKeyDown={handleKeyDown}
    >
      <div className="animate-celebrate-pop relative w-full max-w-md sm:max-w-lg">
        {/* Bintang-bintang berkilau di sekeliling popup */}
        {SPARKLE_STARS.map((star) => (
          <svg
            key={star.id}
            viewBox="0 0 24 24"
            className={`animate-star-twinkle pointer-events-none absolute z-20 drop-shadow-[0_3px_6px_rgba(120,53,15,0.45)] ${star.className}`}
            style={{ animationDelay: star.delay }}
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
          </svg>
        ))}

        {/* Kartu Popup Selebrasi di Tengah Layar */}
        <div className="ocean-panel relative flex flex-col items-center rounded-[40px] px-6 py-6 text-center ring-6 ring-amber-300/90 shadow-[0_0_55px_rgba(253,224,71,0.65)] sm:px-8 sm:py-7">
          {/* Lencana Pujian Besar */}
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
            <span className="bubble-btn bubble-btn--pill bubble-btn--sun pointer-events-none px-7 py-2 text-2xl font-black tracking-wide uppercase sm:text-3xl">
              {praiseTitle}
            </span>
            {streak >= 2 && (
              <span className="bubble-btn bubble-btn--pill bubble-btn--mint pointer-events-none px-4 py-1.5 text-base font-black sm:text-lg">
                {streak}x Beruntun!
              </span>
            )}
          </div>

          {/* Maskot Bimo Menari Besar + Gambar Benda yang Dijawab */}
          <div className="my-2 flex items-center justify-center gap-4 sm:gap-6">
            <div className="shrink-0 scale-110 sm:scale-120">
              <GameMascot mood="dance" size="md" showBubble={false} />
            </div>

            {itemVariant && itemColor && (
              <div className="object-bubble flex h-28 w-28 shrink-0 items-center justify-center rounded-full p-3 ring-6 ring-emerald-300 shadow-2xl sm:h-34 sm:w-34 sm:p-4">
                <div className="h-21 w-21 sm:h-26 sm:w-26">
                  <ObjectIllustration variant={itemVariant} color={itemColor} />
                </div>
              </div>
            )}
          </div>

          {/* Kalimat Selamat / Hebat */}
          <p className="mt-3 rounded-2xl border-2 border-white/90 bg-white/85 px-5 py-2.5 text-xl font-black text-sky-950 shadow-sm sm:text-2xl">
            {sentence}
          </p>

          {onDismiss && (
            <span className="mt-2.5 text-xs font-extrabold tracking-wide text-sky-800/80 sm:text-sm">
              Sentuh di mana saja untuk lanjut
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
