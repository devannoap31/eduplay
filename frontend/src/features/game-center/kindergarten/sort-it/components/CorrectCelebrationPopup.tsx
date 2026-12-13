/**
 * CorrectCelebrationPopup.tsx — Popup selebrasi layar penuh saat jawaban anak benar.
 * Dipakai oleh LearningScreen, ColorSortScreen, dan AdditionScreen via createPortal ke document.body.
 * Menampilkan maskot Bimo menari, gambar benda yang baru dijawab, dan kalimat pujian; bisa diketuk kapan saja untuk lanjut.
 */
import React, { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { ObjectVariant, SortColor } from '../types'
import { GameMascot } from './GameMascot'
import { ObjectIllustration } from './ObjectIllustration'

interface CorrectCelebrationPopupProps {
  praiseTitle: string
  sentence: string
  itemVariant?: ObjectVariant
  itemColor?: SortColor
  itemImageSrc?: string
  streak?: number
  danceStyle?: number
  onDismiss?: () => void
}

const SPARKLE_STARS = [
  { id: 1, className: '-top-7 left-6 h-10 w-10 text-amber-300', delay: '0s' },
  { id: 2, className: '-top-9 left-1/2 -translate-x-1/2 h-12 w-12 text-yellow-300', delay: '0.15s' },
  { id: 3, className: '-top-7 right-6 h-10 w-10 text-amber-400', delay: '0.3s' },
  { id: 4, className: 'top-1/3 -left-3 h-8 w-8 text-yellow-200 sm:-left-7 sm:h-9 sm:w-9', delay: '0.2s' },
  { id: 5, className: 'top-1/3 -right-3 h-8 w-8 text-amber-300 sm:-right-7 sm:h-9 sm:w-9', delay: '0.4s' },
  { id: 6, className: '-bottom-6 left-10 h-9 w-9 text-amber-300', delay: '0.1s' },
  { id: 7, className: '-bottom-7 right-10 h-11 w-11 text-yellow-300', delay: '0.25s' },
]

export const CorrectCelebrationPopup: React.FC<CorrectCelebrationPopupProps> = ({
  praiseTitle,
  sentence,
  itemVariant,
  itemColor,
  itemImageSrc,
  streak = 0,
  danceStyle,
  onDismiss,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null)

  // Memfokuskan overlay saat muncul agar pengguna keyboard/remote TV bisa menutup popup dengan Enter/Spasi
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

  const overlayNode = (
    <div
      ref={overlayRef}
      role={onDismiss ? 'button' : undefined}
      tabIndex={onDismiss ? 0 : undefined}
      data-tv-modal={onDismiss ? 'true' : undefined}
      aria-label={onDismiss ? `${praiseTitle} ${sentence}. Ketuk di mana saja untuk lanjut.` : undefined}
      aria-live="polite"
      className={`sort-it-root fixed inset-0 z-[60] flex h-dvh w-screen items-center justify-center bg-sky-950/35 p-4 backdrop-blur-[2px] focus:outline-none ${
        onDismiss ? 'cursor-pointer' : 'pointer-events-none'
      }`}
      onPointerDown={(event) => {
        if (onDismiss) {
          event.stopPropagation()
        }
      }}
      onClick={() => onDismiss?.()}
      onKeyDown={handleKeyDown}
    >
      <div className="animate-celebrate-pop relative w-full max-w-lg sm:max-w-xl">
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
        <div className="ocean-panel relative flex flex-col items-center rounded-[32px] px-4 py-5 text-center ring-6 ring-amber-300/90 shadow-[0_0_55px_rgba(253,224,71,0.65)] sm:rounded-[40px] sm:px-8 sm:py-7">
          {/* Lencana Pujian Besar */}
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
            <span className="bubble-btn bubble-btn--pill bubble-btn--sun pointer-events-none px-5 py-1.5 text-xl font-black tracking-wide uppercase sm:px-7 sm:py-2 sm:text-3xl">
              {praiseTitle}
            </span>
            {streak >= 2 && (
              <span className="bubble-btn bubble-btn--pill bubble-btn--mint pointer-events-none px-4 py-1.5 text-base font-black sm:text-lg">
                {streak}x Beruntun!
              </span>
            )}
          </div>

          {/* Maskot Bimo Menari Besar + Gambar Benda yang Dijawab */}
          <div className="my-2 flex items-center justify-center gap-3 sm:my-3 sm:gap-8">
            <div className="shrink-0">
              <GameMascot
                mood="dance"
                size="lg"
                showBubble={false}
                danceStyle={danceStyle ?? streak}
              />
            </div>

            {(itemImageSrc || (itemVariant && itemColor)) && (
              <div className="animate-celebrate-item-bob object-bubble flex h-24 w-24 shrink-0 items-center justify-center rounded-full p-2.5 ring-6 ring-emerald-300 shadow-2xl sm:h-36 sm:w-36 sm:p-4">
                <div className="h-18 w-18 sm:h-28 sm:w-28">
                  {itemImageSrc ? (
                    <img
                      src={itemImageSrc}
                      alt=""
                      draggable={false}
                      aria-hidden="true"
                      className="pointer-events-none h-full w-full select-none object-contain drop-shadow-sm"
                    />
                  ) : (
                    itemVariant && itemColor && (
                      <ObjectIllustration variant={itemVariant} color={itemColor} />
                    )
                  )}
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

  // Merender popup langsung ke document.body (via React Portal) agar selalu berada di atas seluruh elemen game
  if (typeof document !== 'undefined') {
    return createPortal(overlayNode, document.body)
  }

  return overlayNode
}
