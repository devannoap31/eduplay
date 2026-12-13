/**
 * SortingBasket.tsx — Wadah/keranjang target untuk mode Tebak Warna dan Tebak Tempat (Laut, Darat, Udara).
 * Dipakai di ColorSortScreen.tsx & TutorialScreen.tsx; menampung ikon benda yang sudah berhasil masuk,
 * efek sorot saat benda diseret di atasnya (isHighlighted), animasi jelly saat benar, dan petunjuk hint.
 */
import { forwardRef } from 'react'
import appleRedImg from '../assets/fruits/apple-red.webp'
import bananaImg from '../assets/fruits/banana.webp'
import type { BasketConfig, GameObjectItem } from '../types'
import { ObjectIllustration } from './ObjectIllustration'

interface SortingBasketProps {
  basket: BasketConfig
  sortedItems: GameObjectItem[]
  isHighlighted: boolean
  isCelebrating: boolean
  isGentleRetry: boolean
  isInviting: boolean
  isHinted?: boolean
  praiseText?: string
  compact?: boolean
  onSelectBasket: (targetKey: string) => void
}

export const SortingBasket = forwardRef<HTMLButtonElement, SortingBasketProps>(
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
      compact = false,
      onSelectBasket,
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type="button"
        aria-label={`Keranjang ${basket.label}`}
        className={`relative flex w-full cursor-pointer touch-manipulation flex-col items-center justify-end rounded-[22px] border-4 px-2 pt-2 pb-2 transition-all duration-200 focus:outline-none active:scale-95 sm:px-2.5 ${
          compact
            ? 'min-h-[90px] sm:min-h-[106px] xl:min-h-[118px]'
            : 'min-h-[110px] sm:min-h-[128px] xl:min-h-[144px]'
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
        {/* Balon pujian "Yey!/Hebat!" melayang di atas keranjang saat benda benar baru saja masuk */}
        {isCelebrating && (
          <div
            className="pointer-events-none absolute -top-11 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center whitespace-nowrap"
            aria-hidden="true"
          >
            <span className="animate-star-burst inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-amber-400 px-4 py-1 text-base font-black text-white shadow-lg sm:text-lg">
              <span>{praiseText}</span>
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white">
                <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
              </svg>
            </span>
          </div>
        )}

        {isHinted && !isCelebrating && (
          <span className="pointer-events-none absolute -top-5 inline-flex items-center gap-1 rounded-full border-2 border-white bg-amber-400 px-3 py-0.5 text-xs font-black text-white shadow-md animate-bounce">
            <span>Coba sini!</span>
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-white" aria-hidden="true">
              <path d="M12 17.5 5 10.5l1.8-1.8L12 13.9l5.2-5.2L19 10.5z" />
            </svg>
          </span>
        )}

        {/* Daftar miniatur benda yang sudah berhasil dimasukkan ke keranjang ini */}
        {sortedItems.length > 0 && (
          <div className="pointer-events-none mb-1 flex flex-wrap items-center justify-center gap-1">
            {sortedItems.map((item) => (
              <div
                key={item.id}
                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-white/95 p-0.5 shadow-sm sm:h-9 sm:w-9"
              >
                <ObjectIllustration variant={item.variant} color={item.color} />
              </div>
            ))}
          </div>
        )}

        <div
          className={`pointer-events-none relative ${
            compact ? 'h-12 w-18 sm:h-14 sm:w-21' : 'h-15 w-21 sm:h-17 sm:w-24'
          }`}
        >
          <svg viewBox="0 0 160 114" className="h-full w-full drop-shadow-sm">
            <path
              d="M 42 30 C 42 6 118 6 118 30"
              fill="none"
              stroke={basket.shadowHex}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M 20 34 L 140 34 L 126 100 C 124 107 118 110 110 110 L 50 110 C 42 110 36 107 34 100 Z"
              fill={basket.accentHex}
              stroke="#1E293B"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <rect
              x="12"
              y="24"
              width="136"
              height="18"
              rx="9"
              fill={basket.rimHex}
              stroke="#1E293B"
              strokeWidth="4.5"
            />

            {/* Simbol Bentuk Besar untuk anak TK */}
            {basket.shapeKind === 'circle' ? (
              <circle cx="80" cy="73" r="24" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
            ) : basket.shapeKind === 'triangle' ? (
              <polygon
                points="80,47 108,95 52,95"
                fill="#FFFFFF"
                stroke="#1E293B"
                strokeWidth="4"
                strokeLinejoin="round"
              />
            ) : basket.shapeKind === 'square' ? (
              <rect
                x="57"
                y="50"
                width="46"
                height="46"
                rx="6"
                fill="#FFFFFF"
                stroke="#1E293B"
                strokeWidth="4"
              />
            ) : basket.shapeKind === 'star' ? (
              <polygon
                points="80,45 88,62 107,65 93,78 96,97 80,88 64,97 67,78 53,65 72,62"
                fill="#FFFFFF"
                stroke="#1E293B"
                strokeWidth="3.8"
                strokeLinejoin="round"
              />
            ) : basket.categoryKind === 'fruit' ? (
              /* Medali Gambar Buah (Apel + Pisang dari aset buah) agar langsung paham tanpa membaca */
              <g>
                <circle cx="80" cy="73" r="27" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
                <image href={appleRedImg} x="55" y="55" width="29" height="29" preserveAspectRatio="xMidYMid meet" />
                <image href={bananaImg} x="76" y="59" width="29" height="29" preserveAspectRatio="xMidYMid meet" />
              </g>
            ) : basket.categoryKind === 'animal' ? (
              /* Medali Gambar Hewan (Wajah Kucing Lucu) agar langsung paham tanpa membaca */
              <g>
                <circle cx="80" cy="73" r="27" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
                {/* Telinga kucing */}
                <polygon points="61,66 59,51 72,58" fill="#FB923C" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
                <polygon points="99,66 101,51 88,58" fill="#FB923C" stroke="#1E293B" strokeWidth="2.4" strokeLinejoin="round" />
                {/* Kepala kucing */}
                <ellipse cx="80" cy="75" rx="20" ry="16" fill="#FDBA74" stroke="#1E293B" strokeWidth="2.4" />
                {/* Mata & hidung */}
                <circle cx="72" cy="72" r="2.5" fill="#1E293B" />
                <circle cx="88" cy="72" r="2.5" fill="#1E293B" />
                <polygon points="77,77 83,77 80,80" fill="#FB7185" />
                <path d="M 75 82 Q 80 86 85 82" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
                {/* Kumis */}
                <line x1="56" y1="74" x2="66" y2="75" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="56" y1="79" x2="66" y2="78" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="94" y1="75" x2="104" y2="74" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="94" y1="78" x2="104" y2="79" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            ) : basket.categoryKind === 'school' ? (
              /* Medali Gambar Sekolah (Buku + Pensil) agar langsung paham tanpa membaca */
              <g>
                <circle cx="80" cy="73" r="27" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
                {/* Buku */}
                <rect x="59" y="56" width="26" height="32" rx="4" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.4" />
                <rect x="59" y="56" width="6" height="32" rx="2" fill="#0284C7" stroke="#1E293B" strokeWidth="2" />
                <rect x="69" y="62" width="12" height="7" rx="2" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.6" />
                {/* Pensil miring */}
                <g transform="rotate(-25 94 74)">
                  <rect x="88" y="56" width="10" height="28" rx="2" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" />
                  <rect x="88" y="54" width="10" height="6" rx="2" fill="#FB7185" stroke="#1E293B" strokeWidth="2.2" />
                  <polygon points="88,84 98,84 93,93" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
                  <polygon points="91,89 95,89 93,93" fill="#1E293B" />
                </g>
              </g>
            ) : basket.habitatKind === 'sea' ? (
              /* Medali Gambar Laut (Ombak Biru + Buih) */
              <g>
                <circle cx="80" cy="73" r="27" fill="#E0F2FE" stroke="#1E293B" strokeWidth="3.5" />
                <path
                  d="M 55 74 Q 62 66 70 74 Q 78 82 86 74 Q 94 66 105 74 L 105 87 Q 92 98 80 98 Q 68 98 55 87 Z"
                  fill="#0284C7"
                  stroke="#1E293B"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M 57 83 Q 66 77 75 83 Q 84 89 93 83 Q 98 80 103 82"
                  fill="none"
                  stroke="#7DD3FC"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <circle cx="71" cy="61" r="3" fill="#38BDF8" />
                <circle cx="89" cy="58" r="2.5" fill="#38BDF8" />
              </g>
            ) : basket.habitatKind === 'land' ? (
              /* Medali Gambar Darat (Bukit Hijau + Pohon) */
              <g>
                <circle cx="80" cy="73" r="27" fill="#ECFDF5" stroke="#1E293B" strokeWidth="3.5" />
                <path
                  d="M 55 83 Q 80 71 105 83 Q 95 98 80 98 Q 65 98 55 83 Z"
                  fill="#22C55E"
                  stroke="#1E293B"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <rect x="77" y="66" width="6" height="14" rx="2" fill="#92400E" stroke="#1E293B" strokeWidth="2" />
                <circle cx="80" cy="60" r="10.5" fill="#16A34A" stroke="#1E293B" strokeWidth="2.4" />
                <circle cx="74" cy="62" r="6.5" fill="#22C55E" stroke="#1E293B" strokeWidth="2" />
                <circle cx="86" cy="62" r="6.5" fill="#22C55E" stroke="#1E293B" strokeWidth="2" />
              </g>
            ) : basket.habitatKind === 'sky' ? (
              /* Medali Gambar Udara (Awan & Matahari) */
              <g>
                <circle cx="80" cy="73" r="27" fill="#F0F9FF" stroke="#1E293B" strokeWidth="3.5" />
                <circle cx="91" cy="61" r="8" fill="#FACC15" stroke="#1E293B" strokeWidth="2.2" />
                <path
                  d="M 62 82 C 57 82 55 75 60 72 C 60 66 67 62 74 64 C 78 60 86 62 88 68 C 93 69 94 76 90 80 C 89 82 86 82 83 82 Z"
                  fill="#FFFFFF"
                  stroke="#1E293B"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </g>
            ) : (
              /* Wajah tersenyum untuk keranjang Warna */
              <g>
                <line
                  x1="46"
                  y1="52"
                  x2="52"
                  y2="96"
                  stroke={basket.shadowHex}
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.4"
                />
                <line
                  x1="114"
                  y1="52"
                  x2="108"
                  y2="96"
                  stroke={basket.shadowHex}
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.4"
                />
                <circle cx="67" cy="70" r="4.2" fill="#FFFFFF" />
                <circle cx="93" cy="70" r="4.2" fill="#FFFFFF" />
                <path
                  d="M 71 81 Q 80 89 89 81"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              </g>
            )}
          </svg>
        </div>

        <span
          className={`mt-1 rounded-full font-black tracking-wide text-white shadow-sm ${
            compact
              ? 'px-2.5 py-0.5 text-xs sm:px-3 sm:text-sm'
              : 'px-3 py-0.5 text-xs sm:px-3.5 sm:text-sm'
          } ${basket.badgeBgClass}`}
        >
          {basket.label}
        </span>
      </button>
    )
  }
)

SortingBasket.displayName = 'SortingBasket'
