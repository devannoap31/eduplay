/**
 * GameObject.tsx — Kartu benda mengambang di dalam gelembung kaca untuk ditebak anak.
 * Dipakai oleh ColorSortScreen.tsx; mendukung 2 cara main via Pointer Events:
 * 1) Geser & lepas (drag > 12px) langsung ke atas keranjang, atau 2) Ketuk memilih lalu ketuk keranjang.
 */
import React, { forwardRef, useRef, useState } from 'react'
import type { GameObjectItem, SortColor } from '../types'
import { ObjectIllustration } from './ObjectIllustration'

interface GameObjectProps {
  item: GameObjectItem
  isSelected: boolean
  isLocked: boolean
  isRetrying: boolean
  isFlying: boolean
  floatIndex: number
  dense?: boolean
  onSelect: (id: string) => void
  onDragMove: (payload: { id: string; clientX: number; clientY: number }) => void
  onDragEnd: (payload: { id: string; clientX: number; clientY: number }) => void
}

const TILTS = [-4, 3, -2, 4, -3, 2, -5, 3, -2]

// Warna gradien radial bagian dalam gelembung sesuai warna benda (ngaruh ke tampilan tint gelembung)
const TINT_RGB_BY_COLOR: Record<SortColor, { inner: string; mid: string; peak: number }> = {
  red: { inner: '239, 68, 68', mid: '254, 165, 165', peak: 0.56 },
  yellow: { inner: '250, 204, 21', mid: '254, 232, 110', peak: 0.6 },
  blue: { inner: '59, 130, 246', mid: '147, 197, 253', peak: 0.56 },
  green: { inner: '34, 197, 94', mid: '134, 239, 172', peak: 0.56 },
  orange: { inner: '249, 115, 22', mid: '253, 186, 116', peak: 0.58 },
  purple: { inner: '168, 85, 247', mid: '216, 180, 254', peak: 0.56 },
  pink: { inner: '236, 72, 153', mid: '249, 168, 212', peak: 0.56 },
  brown: { inner: '180, 83, 9', mid: '245, 196, 110', peak: 0.54 },
}

export const GameObject = forwardRef<HTMLDivElement, GameObjectProps>(
  (
    {
      item,
      isSelected,
      isLocked,
      isRetrying,
      isFlying,
      floatIndex,
      dense = false,
      onSelect,
      onDragMove,
      onDragEnd,
    },
    ref
  ) => {
    const [isDragging, setIsDragging] = useState(false)
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

    const activePointerIdRef = useRef<number | null>(null)
    const startPosRef = useRef({ x: 0, y: 0 })
    const movedEnoughRef = useRef(false)

    const playfulTilt = TILTS[floatIndex % TILTS.length]

    const tint = TINT_RGB_BY_COLOR[item.color]
    const tintBackground = `radial-gradient(circle at 50% 52%, rgba(${tint.inner}, ${tint.peak}) 0%, rgba(${tint.mid}, 0.4) 68%, rgba(255, 255, 255, 0.16) 100%)`

    // Mengatur gaya saat benda sedang diseret (mengikuti posisi jari/kursor) vs diam mengambang dengan kemiringan acak
    const cardStyle: React.CSSProperties = isDragging
      ? {
          transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) scale(1.15) rotate(0deg)`,
          zIndex: 60,
          transition: 'none',
        }
      : {
          animationDelay: `${(floatIndex % 5) * 0.4}s`,
          rotate: isSelected ? '0deg' : `${playfulTilt}deg`,
        }

    const resetPointer = (): void => {
      activePointerIdRef.current = null
      setIsDragging(false)
      setDragOffset({ x: 0, y: 0 })
    }

    // Menangkap pointer awal saat benda mulai disentuh/diklik (setPointerCapture agar drag tetap mulus walau kursor keluar elemen)
    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
      if (isLocked || item.sorted) return
      if (event.button !== 0 && event.pointerType === 'mouse') return

      activePointerIdRef.current = event.pointerId
      startPosRef.current = { x: event.clientX, y: event.clientY }
      movedEnoughRef.current = false
      setDragOffset({ x: 0, y: 0 })
      event.currentTarget.setPointerCapture(event.pointerId)
    }

    // Membedakan ketukan biasa vs drag: jika jari bergerak > 12px, masuk mode seret dan laporkan koordinat ke ColorSortScreen
    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
      if (activePointerIdRef.current !== event.pointerId || isLocked) return

      const dx = event.clientX - startPosRef.current.x
      const dy = event.clientY - startPosRef.current.y

      if (!movedEnoughRef.current && Math.hypot(dx, dy) > 12) {
        movedEnoughRef.current = true
        setIsDragging(true)
      }

      if (movedEnoughRef.current) {
        setDragOffset({ x: dx, y: dy })
        onDragMove({
          id: item.id,
          clientX: event.clientX,
          clientY: event.clientY,
        })
      }
    }

    // Saat dilepas: jika tadi diseret panggil onDragEnd (cek jatuh di keranjang mana), jika hanya ketuk panggil onSelect
    const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>): void => {
      if (activePointerIdRef.current !== event.pointerId) return
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }

      const wasDrag = movedEnoughRef.current
      resetPointer()

      if (isLocked) return

      if (wasDrag) {
        onDragEnd({
          id: item.id,
          clientX: event.clientX,
          clientY: event.clientY,
        })
      } else {
        onSelect(item.id)
      }
    }

    const handlePointerCancel = (event: React.PointerEvent<HTMLDivElement>): void => {
      if (activePointerIdRef.current !== event.pointerId) return
      resetPointer()
      onDragEnd({
        id: item.id,
        clientX: -9999,
        clientY: -9999,
      })
    }

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>): void => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onSelect(item.id)
      }
    }

    return (
      <div
        ref={ref}
        role="button"
        tabIndex={0}
        aria-label={`${item.name}, sentuh untuk memilih`}
        aria-pressed={isSelected}
        className={`relative flex cursor-grab touch-none flex-col items-center justify-center transition-transform select-none active:cursor-grabbing ${
          isSelected ? 'animate-object-selected z-20' : ''
        } ${isRetrying ? 'animate-gentle-wiggle' : ''} ${
          !isSelected && !isDragging && !isFlying ? 'animate-object-float' : ''
        } ${isLocked && !isFlying ? 'pointer-events-none opacity-85' : ''}`}
        style={cardStyle}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onKeyDown={handleKeyDown}
      >
        {isSelected && !isDragging && (
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute -top-4 -right-2 z-20 h-8 w-8 animate-bounce text-amber-300 drop-shadow-[0_2px_4px_rgba(12,74,110,0.45)]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
          </svg>
        )}

        <div
          className={`object-bubble relative flex items-center justify-center rounded-full p-1.5 transition-all sm:p-2 ${
            dense ? 'ifp-object-bubble--dense' : 'ifp-object-bubble'
          } ${
            isSelected
              ? 'ring-6 ring-amber-300 shadow-[0_0_24px_rgba(253,224,71,0.75)]'
              : isDragging
                ? 'ring-6 ring-white shadow-2xl'
                : ''
          }`}
        >
          <div
            className="pointer-events-none absolute inset-1 rounded-full"
            style={{ background: tintBackground }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute top-2.5 left-5 z-10 h-4 w-9 -rotate-22 rounded-full bg-white/80"
            aria-hidden="true"
          />
          <div className={`pointer-events-none relative z-10 ${dense ? 'ifp-object-inner--dense' : 'ifp-object-inner'}`}>
            {item.imageSrc ? (
              <img
                src={item.imageSrc}
                alt=""
                draggable={false}
                aria-hidden="true"
                className="pointer-events-none h-full w-full select-none object-contain drop-shadow-sm"
              />
            ) : (
              <ObjectIllustration variant={item.variant} color={item.color} />
            )}
          </div>
        </div>

        <span
          className={`pointer-events-none -mt-2 z-10 rounded-full border-2 px-3 py-0.5 text-sm font-black shadow-md sm:px-3.5 sm:text-base ${
            isSelected ? 'border-white bg-amber-400 text-white' : 'border-white bg-white/95 text-sky-950'
          }`}
        >
          {item.name}
        </span>
      </div>
    )
  }
)

GameObject.displayName = 'GameObject'
