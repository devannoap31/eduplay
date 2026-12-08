import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CorrectCelebrationPopup } from '../components/CorrectCelebrationPopup'
import { GameMascot } from '../components/GameMascot'
import { GameObject } from '../components/GameObject'
import { SortingBasket } from '../components/SortingBasket'
import { gameAudio } from '../services/audio'
import type { BasketConfig, GameObjectItem, GameState, MascotMood } from '../types'

interface ColorSortScreenProps {
  gameState: GameState
  baskets: BasketConfig[]
  remainingObjects: GameObjectItem[]
  selectedObjectId: string | null
  isLocked: boolean
  sortedByBasket: Record<string, GameObjectItem[]>
  mascotMood: MascotMood
  mascotMessage: string
  lastCorrectBasket: string | null
  lastRetryObjectId: string | null
  lastRetryBasket: string | null
  hintBasketKey: string | null
  lastPraiseText: string
  correctBannerText: string
  currentStreak: number
  onSelectObject: (id: string) => void
  onSubmitSort: (basketKey: string, explicitObjectId?: string) => void
  onAnimationComplete: () => void
  onSpeak: () => void
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export const ColorSortScreen: React.FC<ColorSortScreenProps> = ({
  gameState,
  baskets,
  remainingObjects,
  selectedObjectId,
  isLocked,
  sortedByBasket,
  mascotMood,
  mascotMessage,
  lastCorrectBasket,
  lastRetryObjectId,
  lastRetryBasket,
  hintBasketKey,
  lastPraiseText,
  correctBannerText,
  currentStreak,
  onSelectObject,
  onSubmitSort,
  onAnimationComplete,
  onSpeak,
}) => {
  const objectRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const basketRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const [hoveredBasket, setHoveredBasket] = useState<string | null>(null)
  const [flyingObjectId, setFlyingObjectId] = useState<string | null>(null)
  const [popupVisible, setPopupVisible] = useState(false)

  const activeCorrectItem = useMemo(
    () =>
      gameState === 'correct' && selectedObjectId
        ? remainingObjects.find((item) => item.id === selectedObjectId) ?? null
        : null,
    [gameState, remainingObjects, selectedObjectId]
  )

  const prevSelectedIdRef = useRef<string | null>(null)
  const hasPlayedEntranceRef = useRef(false)
  const dismissPopupRef = useRef<(() => void) | null>(null)
  const isLastItemRef = useRef(false)
  const onAnimationCompleteRef = useRef(onAnimationComplete)

  useEffect(() => {
    onAnimationCompleteRef.current = onAnimationComplete
    isLastItemRef.current = remainingObjects.length <= 1
  }, [onAnimationComplete, remainingObjects.length])

  const basketGridClass = useMemo(() => {
    const count = baskets.length
    if (count === 3) return 'grid-cols-3 gap-4 sm:gap-6'
    if (count >= 6) return 'grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-3.5'
    return 'grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5'
  }, [baskets.length])

  const registerObjectRef = (id: string) => (el: HTMLDivElement | null): void => {
    if (el) {
      objectRefs.current.set(id, el)
    } else {
      objectRefs.current.delete(id)
    }
  }

  const registerBasketRef = (targetKey: string) => (el: HTMLButtonElement | null): void => {
    if (el) {
      basketRefs.current.set(targetKey, el)
    } else {
      basketRefs.current.delete(targetKey)
    }
  }

  const findBasketAtPoint = useCallback(
    (clientX: number, clientY: number): string | null => {
      for (const basket of baskets) {
        const el = basketRefs.current.get(basket.targetKey)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        const pad = 24
        if (
          clientX >= rect.left - pad &&
          clientX <= rect.right + pad &&
          clientY >= rect.top - pad &&
          clientY <= rect.bottom + pad
        ) {
          return basket.targetKey
        }
      }
      return null
    },
    [baskets]
  )

  const handleDragMove = useCallback(
    (payload: { id: string; clientX: number; clientY: number }) => {
      setHoveredBasket(findBasketAtPoint(payload.clientX, payload.clientY))
    },
    [findBasketAtPoint]
  )

  const handleDragEnd = useCallback(
    (payload: { id: string; clientX: number; clientY: number }) => {
      const targetKey = findBasketAtPoint(payload.clientX, payload.clientY)
      setHoveredBasket(null)
      if (!targetKey) return
      onSubmitSort(targetKey, payload.id)
    },
    [findBasketAtPoint, onSubmitSort]
  )

  const handleBasketSelect = useCallback(
    (targetKey: string) => {
      if (isLocked) return
      onSubmitSort(targetKey)
    },
    [isLocked, onSubmitSort]
  )

  // Animasi masuk saat panggung game pertama muncul
  useEffect(() => {
    if (hasPlayedEntranceRef.current || prefersReducedMotion()) {
      hasPlayedEntranceRef.current = true
      return
    }
    hasPlayedEntranceRef.current = true
    const els = Array.from(objectRefs.current.values())
    els.forEach((el, idx) => {
      if (typeof el.animate !== 'function') return
      el.animate(
        [
          { transform: 'scale(0.6) translateY(28px)', opacity: 0 },
          { transform: 'scale(1) translateY(0px)', opacity: 1 },
        ],
        {
          duration: 420,
          delay: idx * 45,
          easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
          fill: 'backwards',
        }
      )
    })
  }, [])

  // Animasi benar / coba lagi + auto-fokus keranjang untuk remote TV
  useEffect(() => {
    const prevSelectedId = prevSelectedIdRef.current
    prevSelectedIdRef.current = selectedObjectId

    if (gameState === 'correct' && lastCorrectBasket && selectedObjectId) {
      const objEl = objectRefs.current.get(selectedObjectId)
      const basketEl = basketRefs.current.get(lastCorrectBasket)

      let done = false
      let anim: Animation | null = null

      const finishAll = (wasManualDismiss = false): void => {
        if (done) return
        done = true
        clearTimeout(popupShowTimer)
        clearTimeout(celebrationDoneTimer)
        dismissPopupRef.current = null
        if (objEl) {
          objEl.style.zIndex = ''
        }
        anim?.cancel()
        setFlyingObjectId(null)
        setPopupVisible(false)
        if (wasManualDismiss) {
          gameAudio.playPop()
          if (isLastItemRef.current) {
            gameAudio.stopSpeech()
          }
        }
        onAnimationCompleteRef.current()
      }

      dismissPopupRef.current = () => finishAll(true)

      const popupShowTimer = setTimeout(() => {
        if (!done) setPopupVisible(true)
      }, 220)

      const celebrationDoneTimer = setTimeout(() => finishAll(false), 1450)

      if (!objEl || !basketEl || prefersReducedMotion() || typeof objEl.animate !== 'function') {
        return () => {
          done = true
          dismissPopupRef.current = null
          clearTimeout(popupShowTimer)
          clearTimeout(celebrationDoneTimer)
        }
      }

      setFlyingObjectId(selectedObjectId)
      const objRect = objEl.getBoundingClientRect()
      const basketRect = basketEl.getBoundingClientRect()

      const targetX = basketRect.left + basketRect.width / 2 - (objRect.left + objRect.width / 2)
      const targetY = basketRect.top + basketRect.height * 0.35 - (objRect.top + objRect.height / 2)

      objEl.style.zIndex = '50'
      anim = objEl.animate(
        [
          { transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)', opacity: 1, offset: 0 },
          {
            transform: `translate3d(${targetX * 0.5}px, ${targetY * 0.5 - 40}px, 0) scale(1.15) rotate(8deg)`,
            opacity: 1,
            offset: 0.42,
          },
          {
            transform: `translate3d(${targetX}px, ${targetY}px, 0) scale(0.3) rotate(-8deg)`,
            opacity: 0,
            offset: 1,
          },
        ],
        { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      )

      return () => {
        done = true
        dismissPopupRef.current = null
        clearTimeout(popupShowTimer)
        clearTimeout(celebrationDoneTimer)
        objEl.style.zIndex = ''
        anim?.cancel()
      }
    }

    if (gameState === 'retry' && lastRetryObjectId) {
      const objEl = objectRefs.current.get(lastRetryObjectId)
      if (!objEl || prefersReducedMotion() || typeof objEl.animate !== 'function') {
        onAnimationCompleteRef.current()
        return
      }

      const anim = objEl.animate(
        [
          { transform: 'translateX(0px) rotate(0deg)' },
          { transform: 'translateX(-14px) rotate(-7deg)', offset: 0.22 },
          { transform: 'translateX(14px) rotate(7deg)', offset: 0.48 },
          { transform: 'translateX(-9px) rotate(-4deg)', offset: 0.74 },
          { transform: 'translateX(0px) rotate(0deg)', offset: 1 },
        ],
        { duration: 440, easing: 'ease-out' }
      )

      let done = false
      const finish = (): void => {
        if (done) return
        done = true
        anim.cancel()
        onAnimationCompleteRef.current()
      }

      anim.onfinish = finish
      const fallback = setTimeout(finish, 500)
      return () => {
        done = true
        clearTimeout(fallback)
        anim.cancel()
      }
    }

    if (gameState === 'playing' && selectedObjectId && selectedObjectId !== prevSelectedId) {
      const active = document.activeElement
      if (active && active.getAttribute('role') === 'button' && baskets.length > 0) {
        basketRefs.current.get(baskets[0].targetKey)?.focus()
      }
    }
  }, [gameState, lastCorrectBasket, selectedObjectId, lastRetryObjectId, baskets])

  return (
    <section className="animate-screen-enter relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col justify-between gap-2 px-4 pt-1 pb-4 sm:px-8 sm:pb-6">
      {/* Baris Atas: Maskot Bimo + Badge Beruntun */}
      <div className="relative flex flex-wrap items-center justify-center gap-3">
        <GameMascot mood={mascotMood} size="sm" message={mascotMessage} onSpeak={onSpeak} />

        {currentStreak >= 2 && (
          <div className="animate-speech-pop bubble-btn bubble-btn--sun pointer-events-none inline-flex items-center gap-1.5 px-4 py-1.5 text-base font-black">
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white" aria-hidden="true">
              <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
            </svg>
            <span>{currentStreak}x Beruntun!</span>
          </div>
        )}
      </div>

      {/* Popup Selebrasi Besar di Tengah Layar Saat Benar */}
      {gameState === 'correct' && popupVisible && correctBannerText && (
        <CorrectCelebrationPopup
          praiseTitle={lastPraiseText.replace(/\s*\(\d+x!\)$/, '')}
          sentence={correctBannerText}
          itemVariant={activeCorrectItem?.variant}
          itemColor={activeCorrectItem?.color}
          streak={currentStreak}
          onDismiss={() => dismissPopupRef.current?.()}
        />
      )}

      {/* Panggung Terbuka Dunia Bermain */}
      <div className="relative flex flex-1 items-center justify-center px-2 py-2">
        <div className="flex max-w-5xl flex-wrap items-center justify-center gap-5 sm:gap-8">
          {remainingObjects.map((item, idx) => (
            <GameObject
              key={item.id}
              ref={registerObjectRef(item.id)}
              item={item}
              floatIndex={idx}
              isSelected={selectedObjectId === item.id}
              isLocked={isLocked}
              isRetrying={gameState === 'retry' && lastRetryObjectId === item.id}
              isFlying={flyingObjectId === item.id}
              onSelect={onSelectObject}
              onDragMove={handleDragMove}
              onDragEnd={handleDragEnd}
            />
          ))}
        </div>
      </div>

      {/* Area Bawah: Keranjang Dinamis */}
      <div className={`grid ${basketGridClass}`}>
        {baskets.map((basket) => (
          <SortingBasket
            key={basket.id}
            ref={registerBasketRef(basket.targetKey)}
            basket={basket}
            sortedItems={sortedByBasket[basket.targetKey] ?? []}
            isHighlighted={hoveredBasket === basket.targetKey}
            isCelebrating={gameState === 'correct' && lastCorrectBasket === basket.targetKey}
            isGentleRetry={gameState === 'retry' && lastRetryBasket === basket.targetKey}
            isInviting={Boolean(selectedObjectId) && gameState === 'playing'}
            isHinted={hintBasketKey === basket.targetKey}
            praiseText={lastPraiseText}
            onSelectBasket={handleBasketSelect}
          />
        ))}
      </div>
    </section>
  )
}
