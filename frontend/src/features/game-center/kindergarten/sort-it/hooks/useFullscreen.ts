import { useCallback, useEffect, useState } from 'react'
import { gameAudio } from '../services/audio'

/** Hook bersama untuk memantau dan mengubah mode layar penuh (fullscreen). */
export function useFullscreen() {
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
