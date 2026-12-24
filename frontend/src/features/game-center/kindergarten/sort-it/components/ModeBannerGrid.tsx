/**
 * ModeBannerGrid.tsx — Grid 2 kartu banner ilustrasi WebP untuk layar pemilihan sub-mode
 * (dipakai oleh ColorModeScreen.tsx dan AdditionModeScreen.tsx agar konsisten & responsif di IFP).
 */
import React from 'react'

export interface ModeBannerItem {
  key: string
  imageSrc: string
  ariaLabel: string
  subtitle: string
  countBadge: string
  showCustomBadge: boolean
  isActive: boolean
  onSelect: () => void
}

interface ModeBannerGridProps {
  items: readonly ModeBannerItem[]
}

export const ModeBannerGrid: React.FC<ModeBannerGridProps> = ({ items }) => {
  return (
    <section className="animate-screen-enter ifp-compact-y relative z-20 mx-auto flex min-h-full w-full max-w-5xl flex-col items-center justify-center px-4 py-4 sm:px-8 md:h-full">
      <div className="grid w-full max-w-[920px] grid-cols-1 items-center gap-6 sm:grid-cols-2 sm:gap-10">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={item.onSelect}
            aria-label={item.ariaLabel}
            className={`group relative flex cursor-pointer flex-col items-center justify-center p-2 text-center transition-transform duration-200 select-none hover:scale-105 active:scale-95 focus:outline-none ${
              item.isActive ? 'scale-[1.03]' : ''
            }`}
          >
            <div className="relative flex w-full max-w-[360px] items-center justify-center sm:max-w-[450px]">
              <img
                src={item.imageSrc}
                alt=""
                aria-hidden="true"
                draggable={false}
                decoding="async"
                className="pointer-events-none h-[220px] w-auto max-w-full object-contain drop-shadow-[0_14px_24px_rgba(3,22,40,0.42)] sm:h-[260px] lg:h-[300px]"
              />
            </div>

            {item.showCustomBadge && (
              <div className="mt-1 inline-flex items-center gap-2 rounded-full border-2 border-white/85 bg-white/90 px-4 py-1 text-xs font-extrabold text-sky-950 shadow-md sm:text-sm">
                <span>{item.subtitle}</span>
                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-black text-amber-950">
                  {item.countBadge}
                </span>
              </div>
            )}
          </button>
        ))}
      </div>
    </section>
  )
}
