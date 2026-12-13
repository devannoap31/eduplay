/**
 * useTvNavigation.ts — Hook navigasi tombol arah (D-pad remote TV / arrow keyboard) & tombol kembali.
 * Dipanggil di SortItGame.tsx agar anak atau guru bisa mengoperasikan game lewat remote TV tanpa layar sentuh.
 */
import { useEffect, useRef } from 'react'

type Direction = 'up' | 'down' | 'left' | 'right'

const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
}

/** Mengumpulkan seluruh tombol yang terlihat & bisa difokus; jika ada modal terbuka (data-tv-modal), fokus dikunci di modal itu. */
function getFocusableElements(): HTMLElement[] {
  const modal = document.querySelector<HTMLElement>('[data-tv-modal="true"]')
  const root: ParentNode = modal ?? document.querySelector('.sort-it-root') ?? document
  const nodes = Array.from(
    root.querySelectorAll<HTMLElement>('button:not(:disabled), [role="button"]:not([tabindex="-1"])')
  )
  return nodes.filter((el) => {
    const style = window.getComputedStyle(el)
    if (style.display === 'none' || style.visibility === 'hidden' || style.pointerEvents === 'none') {
      return false
    }
    const rect = el.getBoundingClientRect()
    return rect.width > 0 && rect.height > 0
  })
}

/** Menghitung tombol terdekat searah panah yang ditekan agar perpindahan fokus terasa alami di grid/baris. */
function findNextElement(current: HTMLElement, candidates: HTMLElement[], dir: Direction): HTMLElement | null {
  const curRect = current.getBoundingClientRect()
  const curX = curRect.left + curRect.width / 2
  const curY = curRect.top + curRect.height / 2

  let best: HTMLElement | null = null
  let bestScore = Number.POSITIVE_INFINITY

  for (const el of candidates) {
    if (el === current) continue
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = cx - curX
    const dy = cy - curY

    let primary = 0
    let perp = 0

    switch (dir) {
      case 'right':
        if (dx <= 8) continue
        primary = dx
        perp = Math.abs(dy)
        break
      case 'left':
        if (dx >= -8) continue
        primary = -dx
        perp = Math.abs(dy)
        break
      case 'down':
        if (dy <= 8) continue
        primary = dy
        perp = Math.abs(dx)
        break
      case 'up':
        if (dy >= -8) continue
        primary = -dy
        perp = Math.abs(dx)
        break
    }

    const score = primary + perp * 2.2
    if (score < bestScore) {
      bestScore = score
      best = el
    }
  }

  return best
}

/** Mendaftarkan listener keydown global untuk tombol kembali (Esc/Backspace) dan tombol arah (ArrowKeys). */
export function useTvNavigation(onBack: () => void): void {
  const onBackRef = useRef(onBack)

  useEffect(() => {
    onBackRef.current = onBack
  }, [onBack])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return
      }

      if (event.key === 'Escape' || event.key === 'Backspace' || event.key === 'BrowserBack') {
        event.preventDefault()
        onBackRef.current()
        return
      }

      const dir = KEY_TO_DIRECTION[event.key]
      if (!dir) return

      const candidates = getFocusableElements()
      if (candidates.length === 0) return

      event.preventDefault()

      const active = document.activeElement as HTMLElement | null
      if (!active || !candidates.includes(active)) {
        const stageTarget =
          candidates.find((el) => Boolean(el.closest('[data-tv-stage="true"]'))) ?? candidates[0]
        stageTarget.focus()
        stageTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        return
      }

      const next = findNextElement(active, candidates, dir)
      if (next) {
        next.focus()
        next.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])
}
