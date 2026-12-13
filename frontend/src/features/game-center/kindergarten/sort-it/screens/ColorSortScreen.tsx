/**
 * ColorSortScreen.tsx — Layar permainan inti untuk 4 babak: Tebak Warna, Tebak Bentuk, Tebak Bayangan, & Tebak Tempat.
 * Mengelola daftar benda mengambang (GameObject), keranjang/bayangan target (SortingBasket / ShapeShadowSlot),
 * deteksi jatuhan drag & drop via koordinat layar, animasi benda terbang ke keranjang, dan popup selebrasi.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CorrectCelebrationPopup } from '../components/CorrectCelebrationPopup'
import { GameMascot } from '../components/GameMascot'
import { GameObject } from '../components/GameObject'
import { ShapeShadowSlot } from '../components/ShapeShadowSlot'
import { SortingBasket } from '../components/SortingBasket'
import { COLOR_COUNT_OPTIONS } from '../data/gameLevels'
import { gameAudio } from '../services/audio'
import type {
  BasketConfig,
  ColorCountOption,
  GameMode,
  GameObjectItem,
  GameState,
  MascotMood,
} from '../types'

interface ColorSortScreenProps {
  gameState: GameState
  mode: GameMode
  colorCount: ColorCountOption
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
  keywordHint: string | null
  lastPraiseText: string
  correctBannerText: string
  currentStreak: number
  onSelectColorCount: (count: ColorCountOption) => void
  onRequestHint: () => void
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
  mode,
  colorCount,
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
  keywordHint,
  lastPraiseText,
  correctBannerText,
  currentStreak,
  onSelectColorCount,
  onRequestHint,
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

  const sortedCount = useMemo(
    () => Object.values(sortedByBasket).reduce((sum, list) => sum + list.length, 0),
    [sortedByBasket]
  )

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

  // Mengelola animasi saat gameState berubah: terbang ke keranjang (correct), goyang lembut (retry), atau fokus remote TV
  useEffect(() => {
    onAnimationCompleteRef.current = onAnimationComplete
    isLastItemRef.current = remainingObjects.length <= 1
  }, [onAnimationComplete, remainingObjects.length])

  // Menentukan susunan kolom grid keranjang/bayangan bawah agar tetap rapi di HP, tablet, maupun IFP
  const basketGridClass = useMemo(() => {
    const count = baskets.length
    if (count === 3) return 'grid-cols-3 gap-2 sm:gap-6'
    if (count >= 8) return 'grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-4'
    if (count === 5) return 'grid-cols-3 gap-2.5 md:grid-cols-5 md:gap-4'
    if (count === 6) return 'grid-cols-3 gap-2.5 md:grid-cols-6 md:gap-3.5'
    return 'grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-5'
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

  // Mengecek apakah titik jari/kursor saat drag berada di atas salah satu keranjang/bayangan (toleransi pad 28px)
  const findBasketAtPoint = useCallback(
    (clientX: number, clientY: number): string | null => {
      for (const basket of baskets) {
        const el = basketRefs.current.get(basket.targetKey)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        const pad = 28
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

  // Saat benda dilepas setelah digeser: jika jatuh di atas keranjang, langsung kirim ke submitSort di useSortGame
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
  // Mengelola animasi saat gameState berubah: terbang ke keranjang (correct), goyang lembut (retry), atau fokus remote TV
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
  // Mengelola animasi saat gameState berubah: terbang ke keranjang (correct), goyang lembut (retry), atau fokus remote TV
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
      }, 50)

      const celebrationDoneTimer = setTimeout(() => finishAll(false), 10050)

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
    <section className="animate-screen-enter ifp-compact-y relative z-10 mx-auto flex min-h-full w-full max-w-5xl flex-col justify-between gap-2 px-3 pt-1.5 pb-20 sm:px-8 sm:pt-2.5 sm:pb-24 md:h-full md:pb-4 2xl:max-w-[1260px]">
      {/* Baris Atas: Maskot Bimo + Kontrol Samping (Pilihan 4/6 Warna + Kata Kunci + Beruntun tetap sejajar di samping) */}
      <div className="relative flex flex-wrap items-center justify-center gap-2 pt-0.5 md:flex-nowrap md:gap-2.5">
        <GameMascot mood={mascotMood} size="sm" message={mascotMessage} onSpeak={onSpeak} />

        <div className="flex shrink-0 flex-wrap items-center justify-center gap-2">
          {mode === 'color' && (
            <div className="flex items-center gap-1 rounded-full border-2 border-white/90 bg-white/85 px-2.5 py-1 shadow-md backdrop-blur-xs">
              {COLOR_COUNT_OPTIONS.map((option) => {
                const isSelected = colorCount === option.count
                return (
                  <button
                    key={option.count}
                    type="button"
                    onClick={() => onSelectColorCount(option.count)}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-full border-2 px-2.5 py-0.5 text-xs font-black transition active:scale-95 sm:text-sm ${
                      isSelected
                        ? 'border-sky-600 bg-sky-500 text-white shadow-sm'
                        : 'border-sky-200 bg-white text-sky-900 hover:bg-sky-50'
                    }`}
                  >
                    <span className="flex items-center -space-x-1" aria-hidden="true">
                      {option.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="inline-block h-2.5 w-2.5 rounded-full border border-white"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </span>
                    <span>{option.label}</span>
                  </button>
                )
              })}
            </div>
          )}

          {gameState === 'playing' && (
            <button
              type="button"
              onClick={onRequestHint}
              className="flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-amber-200 bg-amber-400 px-3.5 py-1.5 text-xs font-black whitespace-nowrap text-white shadow-[0_3px_0_#d97706] transition hover:brightness-105 active:translate-y-0.5 active:scale-95 sm:px-4 sm:py-1.5 sm:text-sm"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" aria-hidden="true">
                <path d="M9 21h6v-1H9v1zm3-19C8.1 2 5 5.1 5 9c0 2.4 1.2 4.5 3 5.7V17c0 .6.4 1 1 1h6c.6 0 1-.4 1-1v-2.3c1.8-1.3 3-3.4 3-5.7 0-3.9-3.1-7-7-7z" />
              </svg>
              <span>Kata Kunci</span>
            </button>
          )}

          {currentStreak >= 2 && (
            <div className="animate-speech-pop bubble-btn bubble-btn--sun pointer-events-none inline-flex items-center gap-1.5 px-3 py-1 text-xs font-black whitespace-nowrap sm:text-sm">
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white sm:h-5 sm:w-5" aria-hidden="true">
                <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
              </svg>
              <span>{currentStreak}x Beruntun!</span>
            </div>
          )}
        </div>
      </div>

      {/* Banner Kata Kunci Otomatis atau Saat Diminta */}
      {keywordHint && gameState === 'playing' && (
        <div className="animate-speech-pop mx-auto flex items-center gap-2 rounded-full border-2 border-amber-300 bg-amber-50/95 px-4 py-1.5 text-center shadow-md backdrop-blur-xs">
          <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-amber-500" aria-hidden="true">
            <path d="M9 21h6v-1H9v1zm3-19C8.1 2 5 5.1 5 9c0 2.4 1.2 4.5 3 5.7V17c0 .6.4 1 1 1h6c.6 0 1-.4 1-1v-2.3c1.8-1.3 3-3.4 3-5.7 0-3.9-3.1-7-7-7z" />
          </svg>
          <p className="text-sm font-extrabold text-amber-950 sm:text-base">
            <span className="font-black text-amber-700">Kata Kunci:</span> {keywordHint}
          </p>
        </div>
      )}

      {/* Popup Selebrasi Besar di Tengah Layar Saat Benar */}
      {gameState === 'correct' && popupVisible && correctBannerText && (
        <CorrectCelebrationPopup
          praiseTitle={lastPraiseText.replace(/\s*\(\d+x!\)$/, '')}
          sentence={correctBannerText}
          itemVariant={activeCorrectItem?.variant}
          itemColor={activeCorrectItem?.color}
          itemImageSrc={activeCorrectItem?.imageSrc}
          streak={currentStreak}
          danceStyle={sortedCount}
          onDismiss={() => dismissPopupRef.current?.()}
        />
      )}

      {/* Panggung Terbuka Dunia Bermain */}
      <div className="relative flex flex-1 items-center justify-center px-1 py-1 sm:px-2">
        <div
          className={`flex max-w-5xl flex-wrap items-center justify-center ${
            baskets.length >= 8 || remainingObjects.length > 8 ? 'gap-2.5 sm:gap-5' : 'gap-3 sm:gap-7'
          }`}
        >
          {remainingObjects.map((item, idx) => (
            <GameObject
              key={item.id}
              ref={registerObjectRef(item.id)}
              item={item}
              floatIndex={idx}
              dense={baskets.length >= 8 || remainingObjects.length > 8}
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

      {/* Area Bawah: Keranjang Dinamis atau Bayangan Bentuk/Gambar */}
      <div className={`grid ${basketGridClass}`}>
        {baskets.map((basket) =>
          mode === 'shape' || mode === 'shadow' ? (
            <ShapeShadowSlot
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
              hideLabel={mode === 'shadow'}
              compact={baskets.length >= 8}
              onSelectBasket={handleBasketSelect}
            />
          ) : (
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
              compact={baskets.length >= 8}
              onSelectBasket={handleBasketSelect}
            />
          )
        )}
      </div>
    </section>
  )
}
