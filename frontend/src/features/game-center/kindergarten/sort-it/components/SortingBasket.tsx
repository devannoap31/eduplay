import { forwardRef } from 'react'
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
  onSelectBasket: (targetKey: string) => void
}

const REWARD_BURSTS = [
  { id: 1, rx: '-72px', ry: '-64px', delay: '0.16s', kind: 'star', color: '#FACC15', size: 'h-7 w-7' },
  { id: 2, rx: '74px', ry: '-60px', delay: '0.18s', kind: 'star', color: '#FBBF24', size: 'h-7 w-7' },
  { id: 3, rx: '-44px', ry: '-92px', delay: '0.2s', kind: 'bubble', color: '#38BDF8', size: 'h-5 w-5' },
  { id: 4, rx: '46px', ry: '-90px', delay: '0.22s', kind: 'bubble', color: '#34D399', size: 'h-5 w-5' },
  { id: 5, rx: '-88px', ry: '-16px', delay: '0.19s', kind: 'bubble', color: '#FB7185', size: 'h-4 w-4' },
  { id: 6, rx: '88px', ry: '-18px', delay: '0.21s', kind: 'bubble', color: '#A855F7', size: 'h-4 w-4' },
  { id: 7, rx: '0px', ry: '-104px', delay: '0.15s', kind: 'star', color: '#FDE047', size: 'h-8 w-8' },
  { id: 8, rx: '-24px', ry: '-70px', delay: '0.24s', kind: 'star', color: '#FB923C', size: 'h-5 w-5' },
  { id: 9, rx: '26px', ry: '-72px', delay: '0.25s', kind: 'star', color: '#4ADE80', size: 'h-5 w-5' },
] as const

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
      onSelectBasket,
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type="button"
        aria-label={`Keranjang ${basket.label}`}
        className={`relative flex min-h-[156px] w-full cursor-pointer touch-manipulation flex-col items-center justify-end rounded-[30px] border-4 px-2.5 pt-3 pb-3 transition-all duration-200 focus:outline-none active:scale-95 sm:min-h-[188px] sm:px-3 ${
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
        {isCelebrating && (
          <>
            {/* Gelombang cahaya membesar di sekitar keranjang */}
            <span
              className="animate-reward-ring pointer-events-none absolute -inset-2 rounded-[34px] border-4 border-amber-300 shadow-[0_0_24px_rgba(250,204,21,0.8)]"
              aria-hidden="true"
            />

            {/* Letupan bintang & gelembung warna-warni */}
            <div className="pointer-events-none absolute inset-0 z-30" aria-hidden="true">
              {REWARD_BURSTS.map((p) => (
                <div
                  key={p.id}
                  className="animate-reward-particle absolute top-1/2 left-1/2"
                  style={
                    {
                      '--rx': p.rx,
                      '--ry': p.ry,
                      animationDelay: p.delay,
                    } as React.CSSProperties
                  }
                >
                  {p.kind === 'star' ? (
                    <svg
                      viewBox="0 0 24 24"
                      className={`${p.size} drop-shadow-[0_2px_4px_rgba(15,23,42,0.35)]`}
                      fill={p.color}
                    >
                      <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
                    </svg>
                  ) : (
                    <span
                      className={`block rounded-full border-2 border-white shadow-md ${p.size}`}
                      style={{ backgroundColor: p.color }}
                    />
                  )}
                </div>
              ))}
            </div>

            <div
              className="pointer-events-none absolute -top-12 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center whitespace-nowrap"
              aria-hidden="true"
            >
              <span className="animate-star-burst inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-amber-400 px-4 py-1 text-base font-black text-white shadow-lg sm:text-lg">
                <span>{praiseText}</span>
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white">
                  <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
                </svg>
              </span>
            </div>
          </>
        )}

        {isHinted && !isCelebrating && (
          <span className="pointer-events-none absolute -top-5 inline-flex items-center gap-1 rounded-full border-2 border-white bg-amber-400 px-3 py-0.5 text-xs font-black text-white shadow-md animate-bounce">
            <span>Coba sini!</span>
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-white" aria-hidden="true">
              <path d="M12 17.5 5 10.5l1.8-1.8L12 13.9l5.2-5.2L19 10.5z" />
            </svg>
          </span>
        )}

        {sortedItems.length > 0 && (
          <div className="pointer-events-none mb-1.5 flex flex-wrap items-center justify-center gap-1">
            {sortedItems.map((item) => (
              <div
                key={item.id}
                className="animate-mini-pop flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-white/95 p-1 shadow-sm sm:h-11 sm:w-11"
              >
                <ObjectIllustration variant={item.variant} color={item.color} />
              </div>
            ))}
          </div>
        )}

        <div className="pointer-events-none relative h-22 w-30 sm:h-26 sm:w-36">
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
              /* Medali Gambar Buah (Apel + Pisang) agar langsung paham tanpa membaca */
              <g>
                <circle cx="80" cy="73" r="27" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
                {/* Apel merah kecil */}
                <path d="M 68 58 C 68 52 72 50 75 49" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 70 53 C 75 49 80 51 78 55 C 75 57 72 56 70 53 Z" fill="#4ADE80" stroke="#1E293B" strokeWidth="1.8" />
                <path
                  d="M 68 59 C 60 55 54 61 54 71 C 54 81 61 88 67 87 C 68 86.5 69 86.5 70 87 C 76 88 83 81 83 71 C 83 61 76 55 68 59 Z"
                  fill="#EF4444"
                  stroke="#1E293B"
                  strokeWidth="2.4"
                />
                {/* Pisang kuning melengkung */}
                <path
                  d="M 76 84 C 82 90 98 87 101 70 C 103 62 100 55 96 54 C 95 54 94 56 94 58 C 95 64 91 75 80 79 C 76 80 74 82 76 84 Z"
                  fill="#FACC15"
                  stroke="#1E293B"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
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
          className={`mt-1 rounded-full px-4 py-1 text-base font-black tracking-wide text-white shadow-sm sm:px-5 sm:text-lg ${basket.badgeBgClass}`}
        >
          {basket.label}
        </span>
      </button>
    )
  }
)

SortingBasket.displayName = 'SortingBasket'
