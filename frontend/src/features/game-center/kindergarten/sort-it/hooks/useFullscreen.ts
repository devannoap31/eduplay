/**
 * useFullscreen.ts — Hook untuk memantau status & mengubah mode layar penuh browser.
 * Dipakai oleh BottomQuickMenu.tsx agar tombol Layar Penuh selalu sinkron dengan status browser (termasuk jika ditekan Esc).
 */
import { useCallback, useEffect, useState } from 'react'
import { gameAudio } from '../services/audio'

/** Hook bersama untuk memantau dan mengubah mode layar penuh (fullscreen). */
export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Sinkronkan state isFullscreen setiap kali browser masuk/keluar fullscreen
  useEffect(() => {
    const handleFullscreenChange = (): void => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
    }
  }, [])

  // Pemicu masuk/keluar mode layar penuh (dipanggil saat tombol Layar Penuh di BottomQuickMenu diklik)
  const toggleFullscreen = useCallback(async (): Promise<void> => {
    gameAudio.playPop()
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      // Abaikan jika browser atau iframe tidak mengizinkan fullscreen API
    }
  }, [])

  return { isFullscreen, toggleFullscreen }
}
