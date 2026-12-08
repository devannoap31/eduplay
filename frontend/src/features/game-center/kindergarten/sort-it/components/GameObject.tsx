import React, { forwardRef, useMemo, useRef, useState } from 'react'
import type { GameObjectItem } from '../types'
import { ObjectIllustration } from './ObjectIllustration'

interface GameObjectProps {
  item: GameObjectItem
  isSelected: boolean
  isLocked: boolean
  isRetrying: boolean
  isFlying: boolean
  floatIndex: number
  onSelect: (id: string) => void
  onDragMove: (payload: { id: string; clientX: number; clientY: number }) => void
  onDragEnd: (payload: { id: string; clientX: number; clientY: number }) => void
}

const TILTS = [-4, 3, -2, 4, -3, 2, -5, 3, -2]

export const GameObject = forwardRef<HTMLDivElement, GameObjectProps>(
  (
    {
      item,
      isSelected,
      isLocked,
      isRetrying,
      isFlying,
      floatIndex,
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

    const haloBgClass = useMemo(() => {
      switch (item.color) {
        case 'red':
          return 'from-rose-100/95 to-red-200/80 border-rose-300'
        case 'yellow':
          return 'from-amber-100/95 to-yellow-200/80 border-amber-300'
        case 'blue':
          return 'from-sky-100/95 to-blue-200/80 border-sky-300'
        case 'green':
          return 'from-emerald-100/95 to-green-200/80 border-emerald-300'
        case 'orange':
          return 'from-orange-100/95 to-amber-200/80 border-orange-300'
        case 'purple':
          return 'from-purple-100/95 to-violet-200/80 border-purple-300'
      }
    }, [item.color])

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

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
      if (isLocked || item.sorted) return
      if (event.button !== 0 && event.pointerType === 'mouse') return

      activePointerIdRef.current = event.pointerId
      startPosRef.current = { x: event.clientX, y: event.clientY }
      movedEnoughRef.current = false
      setDragOffset({ x: 0, y: 0 })
      event.currentTarget.setPointerCapture(event.pointerId)
    }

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
          className={`object-bubble relative flex h-28 w-28 items-center justify-center rounded-full p-3 transition-all sm:h-34 sm:w-34 sm:p-4 ${
            isSelected
              ? 'ring-6 ring-amber-300 shadow-[0_0_24px_rgba(253,224,71,0.75)]'
              : isDragging
                ? 'ring-6 ring-white shadow-2xl'
                : ''
          }`}
        >
          <div
            className="pointer-events-none absolute top-2.5 left-5 h-4 w-9 -rotate-22 rounded-full bg-white/80"
            aria-hidden="true"
          />
          <div
            className={`pointer-events-none absolute inset-2.5 rounded-full bg-gradient-to-b opacity-45 ${haloBgClass}`}
            aria-hidden="true"
          />
          <div className="pointer-events-none relative z-10 h-20 w-20 sm:h-25 sm:w-25">
            <ObjectIllustration variant={item.variant} color={item.color} />
          </div>
        </div>

        <span
          className={`pointer-events-none -mt-3 z-10 rounded-full border-2 px-4 py-0.5 text-base font-black shadow-md sm:text-lg ${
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
