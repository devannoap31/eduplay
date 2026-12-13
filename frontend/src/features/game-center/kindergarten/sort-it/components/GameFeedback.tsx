/**
 * GameFeedback.tsx — Lapisan umpan balik global (hujan konfeti saat babak selesai + modal jeda permainan).
 * Dipakai di SortItGame.tsx; modal jeda memakai data-tv-modal="true" agar fokus remote TV terkunci di dalamnya.
 */
import React from 'react'
import type { GameState } from '../types'
import { BubbleButton } from './BubbleButton'

interface GameFeedbackProps {
  gameState: GameState
  isPaused: boolean
  onResume: () => void
  onReset: () => void
  onHome: () => void
}

const CONFETTI_COLORS = ['#EF4444', '#FACC15', '#38BDF8', '#22C55E', '#A855F7', '#FB7185']

const CONFETTI_ITEMS = Array.from({ length: 28 }, (_, idx) => ({
  id: idx,
  left: `${(idx * 3.7) % 98}%`,
  delay: `${(idx % 7) * 0.35}s`,
  duration: `${3.2 + (idx % 4) * 0.7}s`,
  color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
  size: idx % 2 === 0 ? 'h-4 w-4 rounded-sm' : 'h-3.5 w-3.5 rounded-full',
}))

export const GameFeedback: React.FC<GameFeedbackProps> = ({
  gameState,
  isPaused,
  onResume,
  onReset,
  onHome,
}) => {
  return (
    <>
      {/* Efek hujan konfeti warna-warni saat gameState mencapai 'completed' */}
      {gameState === 'completed' && (
        <div
          className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
          aria-hidden="true"
        >
          {CONFETTI_ITEMS.map((piece) => (
            <div
              key={piece.id}
              className={`animate-confetti-fall absolute -top-6 ${piece.size}`}
              style={{
                left: piece.left,
                backgroundColor: piece.color,
                animationDelay: piece.delay,
                animationDuration: piece.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* Modal Jeda saat tombol Back/Esc ditekan di tengah permainan */}
      {isPaused && (
        <div
          data-tv-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-sky-950/50 p-6 backdrop-blur-xs"
        >
          <div className="animate-speech-pop ocean-panel flex w-full max-w-md flex-col items-center rounded-[36px] p-8 text-center">
            <div className="bubble-btn bubble-btn--sun pointer-events-none mb-4 h-20 w-20">
              <svg viewBox="0 0 24 24" className="h-10 w-10 fill-white" aria-hidden="true">
                <path d="M7.8 5.5A1.8 1.8 0 0 0 6 7.3v9.4a1.8 1.8 0 1 0 3.6 0V7.3a1.8 1.8 0 0 0-1.8-1.8zm8.4 0a1.8 1.8 0 0 0-1.8 1.8v9.4a1.8 1.8 0 1 0 3.6 0V7.3a1.8 1.8 0 0 0-1.8-1.8z" />
              </svg>
            </div>
            <h2 className="text-3xl font-black text-sky-950">Permainan Dijeda</h2>
            <p className="mt-2 text-lg font-bold text-sky-900/85">
              Tekan tombol lanjut jika sudah siap bermain lagi!
            </p>

            <div className="mt-7 flex w-full flex-col items-center gap-3.5">
              <BubbleButton
                variant="mint"
                size="lg"
                pill
                icon="play"
                label="Lanjutkan Bermain"
                className="w-full"
                onClick={onResume}
              />
              <div className="flex w-full items-center justify-center gap-4">
                <BubbleButton
                  variant="sun"
                  size="md"
                  pill
                  icon="replay"
                  label="Ulangi"
                  className="flex-1"
                  onClick={onReset}
                />
                <BubbleButton
                  variant="aqua"
                  size="md"
                  pill
                  icon="home"
                  label="Menu"
                  className="flex-1"
                  onClick={onHome}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
