/**
 * ShapeShadowSlot.tsx — Kotak slot bayangan target untuk mode Tebak Bentuk & Tebak Bayangan.
 * Dipakai oleh ColorSortScreen.tsx & TutorialScreen.tsx:
 * - Mode Bentuk: menggambar siluet bentuk SVG putus-putus (Lingkaran/Segitiga/Persegi/Bintang).
 * - Mode Bayangan: menampilkan gambar bayangan .webp (basket.shadowImageSrc).
 * Jika benda benar masuk, gambar bendanya menempel di tengah slot (plus lencana 2x jika >1 benda).
 */
import { forwardRef } from 'react'
import type { BasketConfig, GameObjectItem, ShapeKind } from '../types'
import { ObjectIllustration } from './ObjectIllustration'

interface ShapeShadowSlotProps {
  basket: BasketConfig
  sortedItems: GameObjectItem[]
  isHighlighted: boolean
  isCelebrating: boolean
  isGentleRetry: boolean
  isInviting: boolean
  isHinted?: boolean
  praiseText?: string
  hideLabel?: boolean
  compact?: boolean
  onSelectBasket: (targetKey: string) => void
}

/** Menggambar siluet bentuk geometri putus-putus untuk mode Tebak Bentuk. */
function renderShapeSilhouette(shapeKind: ShapeKind | undefined) {
  switch (shapeKind) {
    case 'circle':
      return (
        <circle
          cx="60"
          cy="60"
          r="42"
          fill="rgba(15, 23, 42, 0.22)"
          stroke="rgba(15, 23, 42, 0.5)"
          strokeWidth="4.5"
          strokeDasharray="8 6"
        />
      )
    case 'triangle':
      return (
        <polygon
          points="60,14 106,98 14,98"
          fill="rgba(15, 23, 42, 0.22)"
          stroke="rgba(15, 23, 42, 0.5)"
          strokeWidth="4.5"
          strokeLinejoin="round"
          strokeDasharray="8 6"
        />
      )
    case 'square':
      return (
        <rect
          x="18"
          y="18"
          width="84"
          height="84"
          rx="14"
          fill="rgba(15, 23, 42, 0.22)"
          stroke="rgba(15, 23, 42, 0.5)"
          strokeWidth="4.5"
          strokeDasharray="8 6"
        />
      )
    case 'rectangle':
      return (
        <rect
          x="10"
          y="28"
          width="100"
          height="64"
          rx="12"
          fill="rgba(15, 23, 42, 0.22)"
          stroke="rgba(15, 23, 42, 0.5)"
          strokeWidth="4.5"
          strokeDasharray="8 6"
        />
      )
    case 'oval':
      return (
        <ellipse
          cx="60"
          cy="60"
          rx="48"
          ry="31"
          fill="rgba(15, 23, 42, 0.22)"
          stroke="rgba(15, 23, 42, 0.5)"
          strokeWidth="4.5"
          strokeDasharray="8 6"
        />
      )
    case 'heart':
      return (
        <path
          d="M 60 100 C 60 100 15 73 15 43 C 15 26 28 16 42 16 C 51 16 58 22 60 28 C 62 22 69 16 78 16 C 92 16 105 26 105 43 C 105 73 60 100 60 100 Z"
          fill="rgba(15, 23, 42, 0.22)"
          stroke="rgba(15, 23, 42, 0.5)"
          strokeWidth="4.5"
          strokeLinejoin="round"
          strokeDasharray="8 6"
        />
      )
    case 'diamond':
      return (
        <polygon
          points="60,12 104,60 60,108 16,60"
          fill="rgba(15, 23, 42, 0.22)"
          stroke="rgba(15, 23, 42, 0.5)"
          strokeWidth="4.5"
          strokeLinejoin="round"
          strokeDasharray="8 6"
        />
      )
    case 'star':
    default:
      return (
        <polygon
          points="60,12 73,41 105,45 81,67 87,99 60,84 33,99 39,67 15,45 47,41"
          fill="rgba(15, 23, 42, 0.22)"
          stroke="rgba(15, 23, 42, 0.5)"
          strokeWidth="4.2"
          strokeLinejoin="round"
          strokeDasharray="8 6"
        />
      )
  }
}

export const ShapeShadowSlot = forwardRef<HTMLButtonElement, ShapeShadowSlotProps>(
  (
    {
      basket,
      sortedItems,
      isHighlighted,
      isCelebrating,
      isGentleRetry,
      isInviting,
      isHinted = false,
      praiseText = 'Hebat!',
      hideLabel = false,
      compact = false,
      onSelectBasket,
    },
    ref
  ) => {
    const latestItem = sortedItems.length > 0 ? sortedItems[sortedItems.length - 1] : null
    const labelText = hideLabel ? (latestItem ? latestItem.name : '?') : basket.label

    return (
      <button
        ref={ref}
        type="button"
        aria-label={`Bayangan ${basket.label}`}
        className={`relative flex w-full cursor-pointer touch-manipulation flex-col items-center justify-between rounded-[22px] border-4 px-2 transition-all duration-200 focus:outline-none active:scale-95 sm:px-2.5 ${
          compact
            ? 'min-h-[94px] pt-1.5 pb-1.5 sm:min-h-[110px] xl:min-h-[126px]'
            : 'min-h-[114px] pt-2 pb-2 sm:min-h-[132px] xl:min-h-[148px]'
        } ${
          isHighlighted
            ? `scale-108 ring-8 ${basket.ringClass} shadow-2xl`
            : isHinted
              ? 'animate-pulse ring-8 ring-amber-300 shadow-2xl'
              : 'shadow-[0_9px_0_rgba(15,23,42,0.14)]'
        } ${isCelebrating ? 'animate-basket-jelly' : ''} ${
          isGentleRetry ? 'animate-gentle-wiggle' : ''
        } ${isInviting && !isHighlighted && !isHinted ? 'scale-[1.03]' : ''}`}
        style={{
          backgroundColor: basket.lightHex,
          borderColor: basket.accentHex,
        }}
        onClick={() => onSelectBasket(basket.targetKey)}
      >
        {/* Ledakan Bintang Pujian Saat Berhasil Menempel */}
        {isCelebrating && (
          <div className="animate-star-burst pointer-events-none absolute -top-9 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border-2 border-white bg-amber-400 px-3 py-1 text-sm font-black whitespace-nowrap text-white shadow-lg">
            <span>{praiseText}</span>
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" aria-hidden="true">
              <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
            </svg>
          </div>
        )}

        {/* Area Bayangan Bentuk/Gambar + Gambar Stiker yang Sudah Ditempel */}
        <div className="pointer-events-none relative flex flex-1 w-full items-center justify-center">
          {basket.shadowImageSrc ? (
            <img
              src={basket.shadowImageSrc}
              alt=""
              draggable={false}
              aria-hidden="true"
              className={`pointer-events-none select-none object-contain transition-all duration-200 ${
                compact
                  ? 'h-16 w-16 sm:h-20 sm:w-20 xl:h-24 xl:w-24'
                  : 'h-20 w-20 sm:h-24 sm:w-24 xl:h-28 xl:w-28'
              } ${
                isInviting ? 'scale-105' : ''
              } ${latestItem ? 'opacity-15' : 'opacity-90 drop-shadow-xs'}`}
            />
          ) : (
            <svg
              viewBox="0 0 120 120"
              className={`transition-transform duration-200 ${
                compact
                  ? 'h-16 w-16 sm:h-20 sm:w-20 xl:h-24 xl:w-24'
                  : 'h-20 w-20 sm:h-24 sm:w-24 xl:h-28 xl:w-28'
              } ${
                isInviting ? 'scale-105' : ''
              } ${latestItem ? 'opacity-45' : 'opacity-100'}`}
              aria-hidden="true"
            >
              {renderShapeSilhouette(basket.shapeKind)}
            </svg>
          )}

          {/* Gambar benda yang berhasil ditempel pas di tengah bayangan */}
          {latestItem && (
            <div className="absolute inset-0 flex items-center justify-center">
              {latestItem.imageSrc ? (
                <div
                  className={`animate-speech-pop flex items-center justify-center ${
                    compact
                      ? 'h-18 w-18 sm:h-22 sm:w-22 xl:h-26 xl:w-26'
                      : 'h-20 w-20 sm:h-24 sm:w-24 xl:h-28 xl:w-28'
                  }`}
                >
                  <img
                    src={latestItem.imageSrc}
                    alt=""
                    draggable={false}
                    aria-hidden="true"
                    className="pointer-events-none h-full w-full select-none object-contain drop-shadow-[0_4px_10px_rgba(15,23,42,0.22)]"
                  />
                </div>
              ) : (
                <div
                  className={`animate-speech-pop flex items-center justify-center rounded-full border-3 border-white bg-white/95 p-1.5 shadow-md ${
                    compact
                      ? 'h-16 w-16 sm:h-20 sm:w-20 xl:h-24 xl:w-24'
                      : 'h-18 w-18 sm:h-22 sm:w-22 xl:h-26 xl:w-26'
                  }`}
                >
                  <ObjectIllustration variant={latestItem.variant} color={latestItem.color} />
                </div>
              )}
              {sortedItems.length > 1 && (
                <span className="absolute top-0 right-1 rounded-full border-2 border-white bg-amber-400 px-2 py-0.5 text-xs font-black text-white shadow-sm">
                  {sortedItems.length}x
                </span>
              )}
            </div>
          )}
        </div>

        <span
          className={`mt-1 rounded-full px-3.5 py-0.5 text-sm font-black tracking-wide text-white shadow-sm sm:px-4 sm:text-base ${
            hideLabel && !latestItem ? 'bg-slate-400' : basket.badgeBgClass
          }`}
        >
          {labelText}
        </span>
      </button>
    )
  }
)

ShapeShadowSlot.displayName = 'ShapeShadowSlot'
