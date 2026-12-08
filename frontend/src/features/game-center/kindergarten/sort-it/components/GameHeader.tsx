import React, { useCallback, useEffect, useState } from 'react'
import { gameAudio, useAudioMuted } from '../services/audio'
import type { GameState } from '../types'
import { BubbleButton } from './BubbleButton'

interface GameHeaderProps {
  gameState: GameState
  isPaused: boolean
  correctCount: number
  totalObjects: number
  levelTitle: string
  onTogglePause: () => void
  onRepeatInstruction: () => void
  onResetGame: () => void
  onBackHome: () => void
  onExitGame?: () => void
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  gameState,
  isPaused,
  correctCount,
  totalObjects,
  levelTitle,
  onTogglePause,
  onRepeatInstruction,
  onResetGame,
  onBackHome,
  onExitGame,
}) => {
  const isMuted = useAudioMuted()
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const handleFullscreenChange = (): void => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
    }
  }, [])

  const toggleFullscreen = useCallback(async () => {
    gameAudio.playPop()
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      // Abaikan jika browser/iframe tidak mengizinkan fullscreen API
    }
  }, [])

  const isInGameplay =
    gameState === 'playing' ||
    gameState === 'checking' ||
    gameState === 'correct' ||
    gameState === 'retry'

  return (
    <header className="relative z-30 flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
      {/* Kiri: Identitas Game & Progres Mutiara */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="ocean-card flex min-h-[52px] cursor-pointer items-center gap-2.5 rounded-full px-3.5 py-1.5 transition hover:scale-[1.03] active:scale-95"
          onClick={gameState === 'welcome' && onExitGame ? onExitGame : onBackHome}
        >
          <span
            className="bubble-btn bubble-btn--sun pointer-events-none h-9 w-9 text-lg font-black"
            aria-hidden="true"
          >
            S
          </span>
          <div className="pr-1.5 text-left leading-tight">
            <p className="text-base font-black text-sky-950 sm:text-lg">Sort It!</p>
            <p className="text-xs font-extrabold text-sky-700">{levelTitle}</p>
          </div>
        </button>

        {isInGameplay && (
          <div className="ocean-card flex min-h-[52px] items-center gap-2.5 rounded-full px-4 py-2">
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalObjects }, (_, idx) => {
                const n = idx + 1
                const isDone = n <= correctCount
                return (
                  <span
                    key={n}
                    className={`inline-block h-3.5 w-3.5 rounded-full border-2 transition-all duration-300 sm:h-4 sm:w-4 ${
                      isDone
                        ? 'scale-115 border-white bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]'
                        : 'border-white/80 bg-sky-200/70'
                    }`}
                  />
                )
              })}
            </div>
            <span className="text-sm font-black text-sky-950 sm:text-base">
              {correctCount} / {totalObjects}
            </span>
          </div>
        )}
      </div>

      {/* Kanan: Tombol Gelembung Air */}
      <div className="flex flex-wrap items-center gap-2.5">
        <BubbleButton
          variant="aqua"
          size="md"
          icon="replay"
          title="Ulangi Suara"
          onClick={onRepeatInstruction}
        />

        <BubbleButton
          variant={isMuted ? 'coral' : 'aqua'}
          size="md"
          icon={isMuted ? 'sound-off' : 'sound-on'}
          title={isMuted ? 'Nyalakan Suara' : 'Matikan Suara'}
          onClick={() => gameAudio.toggleMute()}
        />

        {isInGameplay && (
          <BubbleButton
            variant={isPaused ? 'sun' : 'aqua'}
            size="md"
            icon={isPaused ? 'play' : 'pause'}
            title={isPaused ? 'Lanjut' : 'Jeda Permainan'}
            onClick={onTogglePause}
          />
        )}

        {(gameState === 'playing' || gameState === 'completed') && (
          <BubbleButton
            variant="aqua"
            size="md"
            icon="undo"
            title="Ulangi Aktivitas"
            onClick={onResetGame}
          />
        )}

        {gameState !== 'welcome' && (
          <BubbleButton
            variant="aqua"
            size="md"
            icon="home"
            title="Kembali ke Menu"
            onClick={onBackHome}
          />
        )}

        {gameState === 'welcome' && onExitGame && (
          <BubbleButton
            variant="coral"
            size="md"
            icon="close"
            title="Keluar ke Game Center"
            onClick={onExitGame}
          />
        )}

        <BubbleButton
          variant="aqua"
          size="md"
          icon={isFullscreen ? 'exit-fullscreen' : 'fullscreen'}
          title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
          onClick={() => void toggleFullscreen()}
        />
      </div>
    </header>
  )
}
