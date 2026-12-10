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

  const isInGameplay =
    gameState === 'playing' ||
    gameState === 'checking' ||
    gameState === 'correct' ||
    gameState === 'retry'

  return (
    <header className="relative z-30 flex flex-wrap items-center justify-between gap-2 px-4 py-2 sm:flex-nowrap sm:gap-3 sm:px-6 sm:py-3">
      {/* Kiri: Identitas Game */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="ocean-card flex min-h-[58px] cursor-pointer items-center gap-3 rounded-full px-4 py-2 transition hover:scale-[1.03] active:scale-95 sm:min-h-[64px] xl:min-h-[68px] xl:px-5"
          onClick={gameState === 'welcome' && onExitGame ? onExitGame : onBackHome}
        >
          <span
            className="bubble-btn bubble-btn--sun pointer-events-none h-10 w-10 text-xl font-black sm:h-11 sm:w-11 xl:h-12 xl:w-12 xl:text-2xl"
            aria-hidden="true"
          >
            S
          </span>
          <div className="pr-1.5 text-left leading-tight">
            <p className="text-lg font-black text-sky-950 sm:text-xl xl:text-2xl">Sort It!</p>
            <p className="text-xs font-extrabold text-sky-700 sm:text-sm xl:text-base">
              {levelTitle}
            </p>
          </div>
        </button>
      </div>

      {/* Kanan: Progres Mutiara & Lencana Babak Aktif */}
      <div className="flex items-center gap-2.5">
        {isInGameplay ? (
          <div className="ocean-card flex min-h-[58px] items-center gap-3 rounded-full px-4 py-2 sm:min-h-[64px] sm:px-5 xl:min-h-[68px] xl:px-6">
            {levelBadge && (
              <span className="rounded-full border-2 border-white bg-sky-500 px-3.5 py-1 text-sm font-black text-white shadow-xs sm:text-base xl:text-lg">
                {levelBadge}
              </span>
            )}
            {isEndless || totalObjects <= 0 ? (
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="h-6 w-6 fill-amber-400" aria-hidden="true">
                  <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
                </svg>
                <span className="text-base font-black text-sky-950 sm:text-lg xl:text-xl">
                  {correctCount} Benar
                </span>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {Array.from({ length: totalObjects }, (_, idx) => {
                    const n = idx + 1
                    const isDone = n <= correctCount
                    return (
                      <span
                        key={n}
                        className={`inline-block h-4 w-4 rounded-full border-2 transition-all duration-300 sm:h-4.5 sm:w-4.5 xl:h-5 xl:w-5 ${
                          isDone
                            ? 'scale-115 border-white bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]'
                            : 'border-white/80 bg-sky-200/70'
                        }`}
                      />
                    )
                  })}
                </div>
                <span className="text-base font-black text-sky-950 sm:text-lg xl:text-xl">
                  {correctCount} / {totalObjects}
                </span>
              </>
            )}
          </div>
        ) : (
          <div className="ocean-card flex min-h-[58px] items-center gap-2.5 rounded-full px-4 py-2 sm:min-h-[64px] sm:px-5 xl:min-h-[68px] xl:px-6">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-amber-400 shadow-xs sm:h-9 sm:w-9 xl:h-10 xl:w-10"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white">
                <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
              </svg>
            </span>
            <span className="text-base font-black text-sky-950 sm:text-lg xl:text-xl">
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
