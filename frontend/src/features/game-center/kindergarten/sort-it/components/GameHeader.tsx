/**
 * GameHeader.tsx — Bilah header atas pada game Sort It! (dipanggil langsung oleh SortItGame.tsx).
 * Kiri: kapsul identitas game (klik untuk kembali ke menu Welcome atau keluar ke Game Center).
 * Kanan: indikator mutiara progres (saat bermain) atau lencana babak aktif.
 */
import React from 'react'
import type { GameState } from '../types'

interface GameHeaderProps {
  gameState: GameState
  correctCount: number
  totalObjects: number
  isEndless?: boolean
  levelTitle: string
  levelBadge?: string
  onBackHome: () => void
  onExitGame?: () => void
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  gameState,
  correctCount,
  totalObjects,
  isEndless = false,
  levelTitle,
  levelBadge,
  onBackHome,
  onExitGame,
}) => {

  // Menentukan apakah pemain sedang berada di layar bermain aktif (ngaruh ke tampilan titik progres vs lencana babak)
  const isInGameplay =
    gameState === 'playing' ||
    gameState === 'checking' ||
    gameState === 'correct' ||
    gameState === 'retry'

  return (
    <header className="relative z-30 flex flex-wrap items-center justify-between gap-1.5 px-3 py-1.5 sm:flex-nowrap sm:gap-3 sm:px-6 sm:py-2">
      {/* Kiri: Identitas Game */}
      <div className="flex max-w-full items-center gap-2.5">
        <button
          type="button"
          className="ocean-card flex min-h-[44px] min-w-0 max-w-full cursor-pointer items-center gap-2.5 rounded-full px-3.5 py-1.5 transition hover:scale-[1.03] active:scale-95 sm:min-h-[50px] sm:min-w-[210px] sm:gap-3 sm:px-6 xl:min-h-[54px] xl:min-w-[230px] xl:px-7"
          onClick={gameState === 'welcome' && onExitGame ? onExitGame : onBackHome}
        >
          <span
            className="bubble-btn bubble-btn--sun pointer-events-none h-8 w-8 shrink-0 text-base font-black sm:h-9 sm:w-9 sm:text-lg xl:h-10 xl:w-10 xl:text-xl"
            aria-hidden="true"
          >
            S
          </span>
          <div className="pr-2 text-left leading-tight">
            <p className="text-base font-black text-sky-950 sm:text-lg xl:text-xl">Sort It!</p>
            <p className="text-[11px] font-extrabold text-sky-700 sm:text-xs xl:text-sm">
              {levelTitle}
            </p>
          </div>
        </button>
      </div>

      {/* Kanan: Progres Mutiara & Lencana Babak Aktif */}
      <div className="flex max-w-full items-center gap-2">
        {isInGameplay ? (
          <div className="ocean-card flex min-h-[44px] max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full px-3 py-1.5 sm:min-h-[50px] sm:flex-nowrap sm:gap-2.5 sm:px-4 xl:min-h-[54px] xl:px-5">
            {levelBadge && (
              <span className="rounded-full border-2 border-white bg-sky-500 px-2.5 py-0.5 text-xs font-black text-white shadow-xs sm:text-sm">
                {levelBadge}
              </span>
            )}
            {isEndless || totalObjects <= 0 ? (
              <div className="flex items-center gap-1.5">
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-amber-400" aria-hidden="true">
                  <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
                </svg>
                <span className="text-sm font-black text-sky-950 sm:text-base xl:text-lg">
                  {correctCount} Benar
                </span>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  {Array.from({ length: totalObjects }, (_, idx) => {
                    const n = idx + 1
                    const isDone = n <= correctCount
                    return (
                      <span
                        key={n}
                        className={`inline-block h-3 w-3 rounded-full border-2 transition-all duration-300 sm:h-3.5 sm:w-3.5 xl:h-4 xl:w-4 ${
                          isDone
                            ? 'scale-115 border-white bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]'
                            : 'border-white/80 bg-sky-200/70'
                        }`}
                      />
                    )
                  })}
                </div>
                <span className="text-sm font-black text-sky-950 sm:text-base xl:text-lg">
                  {correctCount} / {totalObjects}
                </span>
              </>
            )}
          </div>
        ) : (
          <div className="ocean-card flex min-h-[44px] max-w-full items-center gap-2 rounded-full px-3 py-1.5 sm:min-h-[50px] sm:px-4 xl:min-h-[54px] xl:px-5">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-white bg-amber-400 shadow-xs sm:h-8 sm:w-8"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white">
                <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
              </svg>
            </span>
            <span className="max-w-[165px] truncate text-xs font-black text-sky-950 sm:max-w-none sm:text-base xl:text-lg">
              {gameState === 'completed'
                ? `Misi Selesai • ${levelTitle}`
                : levelBadge
                  ? `${levelBadge} • ${levelTitle}`
                  : levelTitle}
            </span>
          </div>
        )}
      </div>
    </header>
  )
}
