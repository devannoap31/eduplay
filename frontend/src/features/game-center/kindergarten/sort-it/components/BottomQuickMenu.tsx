/**
 * BottomQuickMenu.tsx — Modal pengaturan cepat (dibuka lewat tombol roda gigi di pojok kanan atas GameHeader).
 * Menyediakan kontrol Suara, Layar Penuh, Ulangi Aktivitas, Daftar Murid, dan Pilih Game / Babak.
 */
import React, { useEffect } from 'react'
import { useFullscreen } from '../hooks/useFullscreen'
import { gameAudio, useAudioMuted } from '../services/audio'
import type { GameState } from '../types'
import { BubbleButton } from './BubbleButton'

interface BottomQuickMenuProps {
  isOpen: boolean
  gameState: GameState
  onClose: () => void
  onResetGame: () => void
  onBackHome: () => void
  onSwitchStudent?: () => void
}

export const BottomQuickMenu: React.FC<BottomQuickMenuProps> = ({
  isOpen,
  gameState,
  onClose,
  onResetGame,
  onBackHome,
  onSwitchStudent,
}) => {
  const isMuted = useAudioMuted()
  const { isFullscreen, toggleFullscreen } = useFullscreen()

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      data-tv-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-sky-950/58 p-4"
      onClick={onClose}
    >
      <div
        className="animate-speech-pop ocean-panel flex w-full max-w-sm flex-col items-center rounded-[32px] p-6 text-center shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="text-2xl font-black text-sky-950">Pengaturan</h2>
        <p className="mt-1 text-sm font-bold text-sky-800/85">
          Atur suara, layar penuh, atau navigasi permainan
        </p>

        <div className="mt-5 flex w-full flex-col gap-3">
          <BubbleButton
            variant={isMuted ? 'coral' : 'aqua'}
            size="md"
            pill
            icon={isMuted ? 'sound-off' : 'sound-on'}
            label={isMuted ? 'Nyalakan Suara' : 'Matikan Suara'}
            className="w-full"
            onClick={() => {
              gameAudio.toggleMute()
            }}
          />

          <BubbleButton
            variant="aqua"
            size="md"
            pill
            icon={isFullscreen ? 'exit-fullscreen' : 'fullscreen'}
            label={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
            className="w-full"
            onClick={() => {
              void toggleFullscreen()
              onClose()
            }}
          />

          {(gameState === 'playing' || gameState === 'completed') && (
            <BubbleButton
              variant="sun"
              size="md"
              pill
              icon="undo"
              label="Ulangi Babak"
              className="w-full"
              onClick={() => {
                onResetGame()
                onClose()
              }}
            />
          )}

          {gameState !== 'welcome' && gameState !== 'students' && onSwitchStudent && (
            <BubbleButton
              variant="mint"
              size="md"
              pill
              icon="prev"
              label="Daftar Murid"
              className="w-full"
              onClick={() => {
                onSwitchStudent()
                onClose()
              }}
            />
          )}

          {gameState !== 'welcome' && (
            <BubbleButton
              variant="mint"
              size="md"
              pill
              icon="home"
              label="Pilih Game / Babak"
              className="w-full"
              onClick={() => {
                onBackHome()
                onClose()
              }}
            />
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 cursor-pointer rounded-full border-2 border-white bg-white/85 px-6 py-1.5 text-sm font-black text-sky-900 shadow-xs transition hover:bg-white active:scale-95"
        >
          Tutup
        </button>
      </div>
    </div>
  )
}
