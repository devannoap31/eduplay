/**
 * BottomQuickMenu.tsx — Tombol menu cepat mengambang di pojok kanan bawah (dipakai di SortItGame.tsx).
 * Menyediakan akses cepat: Matikan/Nyalakan Suara (audio.ts), Ulangi Aktivitas, Keluar Game,
 * Layar Penuh (useFullscreen.ts), dan kembali ke Menu Utama, lengkap dengan backdrop blur saat dibuka.
 */
import React, { useEffect, useRef, useState } from 'react'
import { useFullscreen } from '../hooks/useFullscreen'
import { gameAudio, useAudioMuted } from '../services/audio'
import type { GameState } from '../types'
import { BubbleButton, type BubbleIconName } from './BubbleButton'

interface BottomQuickMenuProps {
  gameState: GameState
  onResetGame: () => void
  onBackHome: () => void
  onExitGame?: () => void
}

interface QuickActionItem {
  id: string
  label: string
  icon: BubbleIconName
  variant: 'aqua' | 'sun' | 'mint' | 'coral'
  onSelect: () => void
}

/** Menu cepat di pojok kanan bawah untuk layar IFP yang tinggi: ketuk ikon Home untuk membuka daftar fitur ke atas. */
export const BottomQuickMenu: React.FC<BottomQuickMenuProps> = ({
  gameState,
  onResetGame,
  onBackHome,
  onExitGame,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const isMuted = useAudioMuted()
  const { isFullscreen, toggleFullscreen } = useFullscreen()

  // Menutup menu cepat otomatis saat pengguna klik di luar menu atau menekan tombol Escape
  useEffect(() => {
    if (!isOpen) return
    const handlePointerDown = (event: PointerEvent): void => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  // Daftar tombol aksi dinamis sesuai layar & status gameState saat ini
  const actions: QuickActionItem[] = [
    {
      id: 'sound',
      label: isMuted ? 'Nyalakan Suara' : 'Matikan Suara',
      icon: isMuted ? 'sound-off' : 'sound-on',
      variant: isMuted ? 'coral' : 'aqua',
      onSelect: () => {
        gameAudio.toggleMute()
      },
    },
    ...(gameState === 'playing' || gameState === 'completed'
      ? [
          {
            id: 'undo',
            label: 'Ulangi Aktivitas',
            icon: 'undo' as const,
            variant: 'aqua' as const,
            onSelect: () => {
              onResetGame()
              setIsOpen(false)
            },
          },
        ]
      : []),
    ...(onExitGame
      ? [
          {
            id: 'exit',
            label: 'Keluar Game',
            icon: 'close' as const,
            variant: 'coral' as const,
            onSelect: () => {
              setIsOpen(false)
              onExitGame()
            },
          },
        ]
      : []),
    {
      id: 'fullscreen',
      label: isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh',
      icon: isFullscreen ? 'exit-fullscreen' : 'fullscreen',
      variant: 'aqua',
      onSelect: () => {
        void toggleFullscreen()
        setIsOpen(false)
      },
    },
    ...(gameState !== 'welcome'
      ? [
          {
            id: 'home',
            label: 'Menu Utama',
            icon: 'home' as const,
            variant: 'mint' as const,
            onSelect: () => {
              onBackHome()
              setIsOpen(false)
            },
          },
        ]
      : []),
  ]

  return (
    <>
      {/* Lapisan backdrop redup + blur saat menu cepat terbuka agar tidak bertabrakan visual dengan kartu di belakangnya */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[35] bg-sky-950/35 backdrop-blur-xs transition-opacity"
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div
        ref={containerRef}
        className="pointer-events-auto absolute right-[17px] bottom-[19px] z-40 flex flex-col items-end sm:right-[21px] sm:bottom-[23px]"
      >
        {/* Lapisan backdrop redup + blur saat menu cepat terbuka agar tidak bertabrakan visual dengan kartu di belakangnya */}
      {isOpen && (
          <div
            className="animate-quick-menu-up mb-2.5 flex max-h-[65dvh] flex-col items-end gap-2 overflow-y-auto overscroll-contain px-1.5 py-1"
            role="menu"
            aria-label="Menu cepat bawah kanan"
          >
            {actions.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={item.onSelect}
                className="ocean-card group flex cursor-pointer items-center gap-2.5 rounded-full py-1.5 pr-2 pl-4 transition hover:scale-[1.03] active:scale-95"
              >
                <span className="text-sm font-black whitespace-nowrap text-sky-950 sm:text-base">
                  {item.label}
                </span>
                <span
                  className={`bubble-btn bubble-btn--${item.variant} pointer-events-none h-11 w-11 shrink-0 sm:h-12 sm:w-12`}
                  aria-hidden="true"
                >
                  <QuickActionSvg icon={item.icon} />
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="relative">
          <BubbleButton
            variant={isOpen ? 'sun' : 'aqua'}
            size="lg"
            icon={isOpen ? 'close' : 'home'}
            title={isOpen ? 'Tutup Menu Cepat' : 'Buka Menu Cepat'}
            ariaLabel={isOpen ? 'Tutup Menu Cepat' : 'Buka Menu Cepat'}
            onClick={() => {
              gameAudio.playPop()
              setIsOpen((prev) => !prev)
            }}
          />
          {!isOpen && (
            <span
              className="pointer-events-none absolute -top-1.5 left-1/2 flex h-5 w-7 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white bg-amber-400 shadow-sm"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-white">
                <path d="M12 7.5 5.5 14l1.7 1.7L12 10.9l4.8 4.8L18.5 14z" />
              </svg>
            </span>
          )}
        </div>
      </div>
    </>
  )
}

const QuickActionSvg: React.FC<{ icon: BubbleIconName }> = ({ icon }) => (
  <svg
    viewBox="0 0 24 24"
    className="relative z-10 h-6 w-6 fill-current drop-shadow-[0_2px_2px_rgba(7,56,115,0.45)]"
    aria-hidden="true"
  >
    {icon === 'home' && <path d="M12 3.5 3.5 10.6h2.2V20h5.1v-5.6h2.4V20h5.1v-9.4h2.2L12 3.5z" />}
    {icon === 'sound-on' && (
      <path d="M4 9.5v5h4l5 4.2V5.3L8 9.5H4zm12.2 2.5c0-1.6-.9-3-2.2-3.7v7.4c1.3-.7 2.2-2.1 2.2-3.7zm-2.2-7.8v2c2.8.8 4.8 3.1 4.8 5.8s-2 5-4.8 5.8v2c3.9-.9 6.8-4 6.8-7.8s-2.9-6.9-6.8-7.8z" />
    )}
    {icon === 'sound-off' && (
      <path d="M13 5.3 8 9.5H4v5h4l5 4.2V5.3zm7.2 3.1-1.4-1.4-2.3 2.3-2.3-2.3-1.4 1.4 2.3 2.3-2.3 2.3 1.4 1.4 2.3-2.3 2.3 2.3 1.4-1.4-2.3-2.3 2.3-2.3z" />
    )}
    {icon === 'undo' && (
      <path d="M12.5 8c-2.6 0-5 1-6.9 2.6L2.5 7.5V16h8.5l-3.4-3.4c1.4-1.2 3.1-1.9 5-1.9 3.6 0 6.6 2.3 7.6 5.5l2.3-.7C21.1 11.2 17.2 8 12.5 8z" />
    )}
    {icon === 'fullscreen' && (
      <path d="M4 9V4h5v2.2H6.2V9H4zm11-5h5v5h-2.2V6.2H15V4zM6.2 15v2.8H9V20H4v-5h2.2zm11.6 2.8V15H20v5h-5v-2.2h2.8z" />
    )}
    {icon === 'exit-fullscreen' && (
      <path d="M7.8 4v3.8H4V10h6V4H7.8zm8.4 3.8V4H14v6h6V7.8h-3.8zM4 16.2h3.8V20H10v-6H4v2.2zm10-2.2v6h2.2v-3.8H20V14h-6z" />
    )}
    {icon === 'close' && (
      <path d="M18.3 5.7 12 12l-6.3-6.3-1.4 1.4L10.6 13.4 4.3 19.7l1.4 1.4L12 14.8l6.3 6.3 1.4-1.4-6.3-6.3 6.3-6.3z" />
    )}
  </svg>
)
