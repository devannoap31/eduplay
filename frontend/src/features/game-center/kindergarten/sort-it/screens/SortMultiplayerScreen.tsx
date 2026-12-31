/**
 * SortMultiplayerScreen.tsx — Arena Split-Screen Multiplayer untuk babak mencocokkan
 * (Tebak 4 Warna, Tebak Bentuk, Tebak Bayangan, dan Tebak Tempat).
 * Kedua sisi memiliki daftar benda, keranjang/bayangan target, hint 2x salah, serta pelacakan pointerId independen
 * agar dua anak dapat mengetuk atau menggeser benda bersamaan di papan IFP.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, Lightbulb, Sparkles } from 'lucide-react'
import { ObjectIllustration } from '../components/ObjectIllustration'
import { ShapeShadowSlot } from '../components/ShapeShadowSlot'
import { SortingBasket } from '../components/SortingBasket'
import { createShadowRound, generateBalancedRandomizedItems } from '../data/gameLevels'
import { gameAudio } from '../services/audio'
import type {
  BasketConfig,
  GameLevel,
  GameObjectItem,
  MultiplayerPlayerSummary,
  SortStudent,
} from '../types'

interface SortMultiplayerScreenProps {
  level: GameLevel
  leftStudent: SortStudent
  rightStudent: SortStudent
  isPaused: boolean
  onComplete: (results: [MultiplayerPlayerSummary, MultiplayerPlayerSummary]) => void
}

const PRAISE_SHORT = ['Hebat!', 'Pintar!', 'Yey!', 'Keren!']

function buildEqualMultiplayerRounds(level: GameLevel): {
  baskets: BasketConfig[]
  leftItems: GameObjectItem[]
  rightItems: GameObjectItem[]
} {
  if (level.mode === 'shadow') {
    const leftRound = createShadowRound()
    const rightRound = createShadowRound()
    return {
      baskets: leftRound.baskets,
      leftItems: leftRound.items,
      rightItems: rightRound.items,
    }
  }

  const minCount = level.minDrawCount ?? level.drawCount
  const sharedCount =
    minCount < level.drawCount
      ? minCount + Math.floor(Math.random() * (level.drawCount - minCount + 1))
      : level.drawCount

  return {
    baskets: level.baskets,
    leftItems: generateBalancedRandomizedItems(level, sharedCount),
    rightItems: generateBalancedRandomizedItems(level, sharedCount),
  }
}

interface DraggablePanelObjectProps {
  item: GameObjectItem
  side: 'left' | 'right'
  isSelected: boolean
  isShaking: boolean
  disabled: boolean
  onSelect: (id: string) => void
  onDragMove: (clientX: number, clientY: number) => void
  onDragDrop: (itemId: string, clientX: number, clientY: number) => void
}

/** Kartu benda gelembung multi-touch aman per pointerId agar drag sisi Kiri & Kanan tidak bertabrakan. */
const DraggablePanelObject: React.FC<DraggablePanelObjectProps> = ({
  item,
  side,
  isSelected,
  isShaking,
  disabled,
  onSelect,
  onDragMove,
  onDragDrop,
}) => {
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null)
  const pointerIdRef = useRef<number | null>(null)
  const startRef = useRef<{ x: number; y: number; moved: boolean }>({ x: 0, y: 0, moved: false })

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>): void => {
    if (disabled || pointerIdRef.current !== null) return
    e.preventDefault()
    gameAudio.unlock()
    pointerIdRef.current = e.pointerId
    startRef.current = { x: e.clientX, y: e.clientY, moved: false }
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Abaikan jika browser tidak mendukung pointer capture
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>): void => {
    if (pointerIdRef.current !== e.pointerId) return
    const dx = e.clientX - startRef.current.x
    const dy = e.clientY - startRef.current.y
    if (!startRef.current.moved && Math.hypot(dx, dy) > 8) {
      startRef.current.moved = true
      onSelect(item.id)
    }
    if (startRef.current.moved) {
      setDragOffset({ x: dx, y: dy })
      onDragMove(e.clientX, e.clientY)
    }
  }

  const finishPointer = (e: React.PointerEvent<HTMLButtonElement>, cancelled: boolean): void => {
    if (pointerIdRef.current !== e.pointerId) return
    pointerIdRef.current = null
    const wasDrag = startRef.current.moved
    setDragOffset(null)
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    } catch {
      // Abaikan jika sudah terlepas
    }
    if (cancelled) return
    if (wasDrag) {
      onDragDrop(item.id, e.clientX, e.clientY)
    } else if (!disabled) {
      onSelect(item.id)
    }
  }

  const isDragging = dragOffset !== null

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
      aria-label={item.name}
      style={{
        touchAction: 'none',
        transform: isDragging
          ? `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) scale(1.12)`
          : undefined,
      }}
      className={`object-bubble flex cursor-grab flex-col items-center justify-center rounded-[22px] border-2 px-2.5 py-2 select-none transition-transform duration-150 focus:outline-none ${
        isDragging ? 'z-40 cursor-grabbing transition-none shadow-2xl' : 'hover:scale-105 active:scale-95'
      } ${
        isSelected
          ? side === 'left'
            ? 'border-sky-500 ring-2 ring-sky-400/55 bg-sky-50/95'
            : 'border-orange-500 ring-2 ring-amber-400/60 bg-amber-50/95'
          : 'border-white/90 bg-white/75'
      } ${
        isShaking ? 'animate-object-shake ring-2 ring-rose-400 border-rose-400' : ''
      }`}
    >
      <div className="pointer-events-none flex h-12 w-12 items-center justify-center sm:h-15 sm:w-15 lg:h-18 lg:w-18">
        {item.imageSrc ? (
          <img
            src={item.imageSrc}
            alt={item.name}
            draggable={false}
            className="h-full w-full object-contain drop-shadow-sm"
          />
        ) : (
          <ObjectIllustration variant={item.variant} color={item.color} />
        )}
      </div>
      <span className="mt-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-black whitespace-nowrap text-sky-950 shadow-2xs sm:text-xs">
        {item.name}
      </span>
    </button>
  )
}

interface SortPlayerPanelProps {
  side: 'left' | 'right'
  level: GameLevel
  initialBaskets: BasketConfig[]
  initialItems: GameObjectItem[]
  student: SortStudent
  partnerName: string
  partnerDone: boolean
  isPaused: boolean
  onFinishSide: (summary: MultiplayerPlayerSummary) => void
}

const SortPlayerPanel: React.FC<SortPlayerPanelProps> = ({
  side,
  level,
  initialBaskets,
  initialItems,
  student,
  partnerName,
  partnerDone,
  isPaused,
  onFinishSide,
}) => {
  const isLeft = side === 'left'
  const isShadowLike = level.mode === 'shape' || level.mode === 'shadow'

  const [items, setItems] = useState<GameObjectItem[]>(() => initialItems)
  const baskets = initialBaskets
  const totalItems = items.length

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredBasketKey, setHoveredBasketKey] = useState<string | null>(null)
  const [celebratingBasketKey, setCelebratingBasketKey] = useState<string | null>(null)
  const [retryState, setRetryState] = useState<{ itemId: string; basketKey: string } | null>(null)
  const [hintBasketKey, setHintBasketKey] = useState<string | null>(null)
  const [keywordHint, setKeywordHint] = useState<string | null>(null)
  const [consecutiveWrong, setConsecutiveWrong] = useState(0)
  const [attemptCount, setAttemptCount] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [praiseText, setPraiseText] = useState('Hebat!')
  const [isDone, setIsDone] = useState(false)

  const basketRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const finishedReportedRef = useRef(false)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const remainingItems = useMemo(() => items.filter((it) => !it.sorted), [items])
  const selectedItem = useMemo(
    () => remainingItems.find((it) => it.id === selectedId) ?? null,
    [remainingItems, selectedId]
  )

  const sortedByBasket = useMemo<Record<string, GameObjectItem[]>>(() => {
    const grouped: Record<string, GameObjectItem[]> = {}
    for (const b of baskets) grouped[b.targetKey] = []
    for (const it of items) {
      if (it.sorted) {
        if (!grouped[it.targetKey]) grouped[it.targetKey] = []
        grouped[it.targetKey].push(it)
      }
    }
    return grouped
  }, [baskets, items])

  const setBasketRef = useCallback((targetKey: string, el: HTMLButtonElement | null) => {
    if (el) basketRefs.current.set(targetKey, el)
    else basketRefs.current.delete(targetKey)
  }, [])

  const findBasketAtPoint = useCallback((clientX: number, clientY: number): string | null => {
    for (const [key, el] of basketRefs.current.entries()) {
      const rect = el.getBoundingClientRect()
      const pad = 16
      if (
        clientX >= rect.left - pad &&
        clientX <= rect.right + pad &&
        clientY >= rect.top - pad &&
        clientY <= rect.bottom + pad
      ) {
        return key
      }
    }
    return null
  }, [])

  const handleSelectObject = useCallback(
    (objectId: string) => {
      if (isPaused || isDone) return
      setSelectedId(objectId)
      setHintBasketKey(null)
      setKeywordHint(null)
      setConsecutiveWrong(0)
    },
    [isPaused, isDone]
  )

  const submitSort = useCallback(
    (basketKey: string, explicitId?: string) => {
      if (isPaused || isDone) return
      const targetId = explicitId ?? selectedId
      if (!targetId) {
        return
      }
      const targetObj = remainingItems.find((it) => it.id === targetId)
      if (!targetObj) return

      const nextAttempts = attemptCount + 1
      setAttemptCount(nextAttempts)

      if (targetObj.targetKey === basketKey) {
        const nextCorrect = correctCount + 1
        const nextStreak = streak + 1
        const nextBest = Math.max(bestStreak, nextStreak)
        const updatedItems = items.map((it) =>
          it.id === targetObj.id ? { ...it, sorted: true } : it
        )
        setItems(updatedItems)
        setCorrectCount(nextCorrect)
        setStreak(nextStreak)
        setBestStreak(nextBest)
        setSelectedId(null)
        setConsecutiveWrong(0)
        setHintBasketKey(null)
        setKeywordHint(null)
        setRetryState(null)
        setPraiseText(PRAISE_SHORT[(nextCorrect + nextStreak) % PRAISE_SHORT.length])
        setCelebratingBasketKey(basketKey)
        gameAudio.playCorrect(nextStreak)

        const hasMore = updatedItems.some((it) => !it.sorted)
        if (timerRef.current) clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => {
          setCelebratingBasketKey(null)
          if (!hasMore) {
            setIsDone(true)
            if (!finishedReportedRef.current) {
              finishedReportedRef.current = true
              onFinishSide({
                student,
                correctCount: nextCorrect,
                attemptCount: nextAttempts,
                bestStreak: nextBest,
                totalQuestions: totalItems,
              })
            }
          }
        }, 560)
        return
      }

      const nextWrong = consecutiveWrong + 1
      setConsecutiveWrong(nextWrong)
      setStreak(0)
      setSelectedId(targetObj.id)
      setRetryState({ itemId: targetObj.id, basketKey })
      if (nextWrong >= 3) {
        setHintBasketKey(targetObj.targetKey)
        setKeywordHint(targetObj.hint)
      }

      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        setRetryState(null)
      }, 420)
    },
    [
      isPaused,
      isDone,
      selectedId,
      remainingItems,
      attemptCount,
      correctCount,
      streak,
      bestStreak,
      items,
      onFinishSide,
      student,
      totalItems,
      consecutiveWrong,
    ]
  )

  const handleDragMove = useCallback(
    (clientX: number, clientY: number) => {
      setHoveredBasketKey(findBasketAtPoint(clientX, clientY))
    },
    [findBasketAtPoint]
  )

  const handleDragDrop = useCallback(
    (itemId: string, clientX: number, clientY: number) => {
      const targetBasket = findBasketAtPoint(clientX, clientY)
      setHoveredBasketKey(null)
      if (!targetBasket) return
      submitSort(targetBasket, itemId)
    },
    [findBasketAtPoint, submitSort]
  )

  const handleHintClick = (): void => {
    if (isPaused || isDone) return
    const target = selectedItem ?? remainingItems[0]
    if (!target) return
    setSelectedId(target.id)
    setHintBasketKey(target.targetKey)
    setKeywordHint(target.hint)
  }

  const basketGridClass =
    baskets.length <= 2
      ? 'grid-cols-2'
      : baskets.length === 3
        ? 'grid-cols-3'
        : baskets.length === 4
          ? 'grid-cols-2 sm:grid-cols-4'
          : baskets.length >= 7
            ? 'grid-cols-2 sm:grid-cols-4'
            : 'grid-cols-2 sm:grid-cols-3'

  const accuracyPct =
    attemptCount > 0 ? Math.min(100, Math.round((correctCount / attemptCount) * 100)) : 100

  return (
    <div
      className={`relative flex min-h-0 flex-1 flex-col justify-between rounded-[28px] border-3 px-3 py-2.5 sm:px-4 sm:py-3 ${
        isLeft
          ? 'border-sky-200/90 bg-sky-100/28'
          : 'border-amber-200/90 bg-amber-100/28'
      }`}
    >
      {/* Header Pemain */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/95 py-1 pr-3 pl-1.5 shadow-sm">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky-100 sm:h-8 sm:w-8">
            <img
              src={student.avatarUrl}
              alt={student.name}
              draggable={false}
              className="h-10 w-10 max-w-none shrink-0 object-contain"
            />
          </div>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-black sm:text-xs ${
              isLeft ? 'bg-sky-100 text-sky-900' : 'bg-amber-100 text-amber-900'
            }`}
          >
            {isLeft ? 'Kiri' : 'Kanan'}
          </span>
          <span className="max-w-[100px] truncate text-xs font-black text-indigo-950 sm:max-w-[140px] sm:text-sm">
            {student.name}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="rounded-full border-2 border-white/90 bg-white/90 px-2.5 py-1 text-xs font-black text-sky-950 shadow-xs">
            {correctCount} / {totalItems}
          </span>

          {!isDone && (
            <button
              type="button"
              onClick={handleHintClick}
              aria-label={`Kata kunci untuk ${student.name}`}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border-2 border-amber-200 bg-amber-400 px-3 py-1 text-xs font-black text-white shadow-[0_2px_0_#d97706] transition hover:brightness-105 active:scale-95"
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kata Kunci</span>
            </button>
          )}
        </div>
      </div>

      {isDone ? (
        <div className="animate-speech-pop my-auto flex flex-col items-center justify-center gap-2.5 py-4 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-emerald-500 px-4 py-1 text-sm font-black text-white shadow-md">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Selesai!</span>
          </div>

          <h3
            className="text-xl font-black text-white sm:text-2xl"
            style={{ textShadow: '0 3px 0 #0c4a6e' }}
          >
            Hebat, {student.name}!
          </h3>

          <div className="flex items-center gap-3 rounded-2xl border-2 border-white/90 bg-white/95 px-5 py-2.5 shadow-md">
            <div>
              <p className="text-[11px] font-bold text-sky-700 uppercase">Benar</p>
              <p className="text-lg font-black text-emerald-700">
                {correctCount} / {totalItems}
              </p>
            </div>
            <div className="h-8 w-px bg-sky-200" />
            <div>
              <p className="text-[11px] font-bold text-sky-700 uppercase">Akurasi</p>
              <p className="text-lg font-black text-sky-800">{accuracyPct}%</p>
            </div>
          </div>

          <p className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-1 text-xs font-extrabold text-sky-950 shadow-xs sm:text-sm">
            <Sparkles className="h-4 w-4 text-amber-500" aria-hidden="true" />
            <span>
              {partnerDone
                ? 'Keduanya selesai! Membuka hasil...'
                : `Menunggu ${partnerName} selesai...`}
            </span>
          </p>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-2 pt-1.5">
          {/* Panduan Singkat & Petunjuk Salah 2x */}
          <div className="flex flex-col items-center gap-1">
            <div className="rounded-full border-2 border-white/90 bg-white/92 px-3.5 py-1 text-center text-xs font-black text-sky-950 shadow-xs sm:text-sm">
              {selectedItem
                ? `${selectedItem.name} — sentuh atau geser ke pasangannya!`
                : 'Sentuh benda lalu pilih keranjang / bayangannya!'}
            </div>

            {keywordHint && (
              <div className="animate-speech-pop inline-flex items-center gap-1.5 rounded-full border-2 border-amber-300 bg-amber-50/95 px-3.5 py-0.5 text-xs font-extrabold text-amber-900 shadow-sm">
                <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
                <span>{keywordHint}</span>
              </div>
            )}
          </div>

          {/* Kumpulan Benda Mengambang */}
          <div className="flex flex-1 flex-wrap content-center items-center justify-center gap-2 py-1 sm:gap-2.5">
            {remainingItems.map((item) => (
              <DraggablePanelObject
                key={item.id}
                item={item}
                side={side}
                isSelected={selectedId === item.id}
                isShaking={retryState?.itemId === item.id}
                disabled={isPaused}
                onSelect={handleSelectObject}
                onDragMove={handleDragMove}
                onDragDrop={handleDragDrop}
              />
            ))}
          </div>

          {/* Keranjang / Slot Bayangan Target */}
          <div className={`grid w-full gap-2 ${basketGridClass}`}>
            {baskets.map((basket) => {
              const sorted = sortedByBasket[basket.targetKey] ?? []
              const sharedProps = {
                basket,
                sortedItems: sorted,
                isHighlighted: hoveredBasketKey === basket.targetKey,
                isCelebrating: celebratingBasketKey === basket.targetKey,
                isGentleRetry: retryState?.basketKey === basket.targetKey,
                isInviting: Boolean(selectedItem),
                isHinted: hintBasketKey === basket.targetKey,
                praiseText,
                compact: true,
                onSelectBasket: (key: string) => submitSort(key),
              }

              if (isShadowLike) {
                return (
                  <ShapeShadowSlot
                    key={basket.targetKey}
                    ref={(el) => setBasketRef(basket.targetKey, el)}
                    hideLabel={level.mode === 'shadow'}
                    {...sharedProps}
                  />
                )
              }

              return (
                <SortingBasket
                  key={basket.targetKey}
                  ref={(el) => setBasketRef(basket.targetKey, el)}
                  {...sharedProps}
                />
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export const SortMultiplayerScreen: React.FC<SortMultiplayerScreenProps> = ({
  level,
  leftStudent,
  rightStudent,
  isPaused,
  onComplete,
}) => {
  const [rounds] = useState(() => buildEqualMultiplayerRounds(level))
  const [leftResult, setLeftResult] = useState<MultiplayerPlayerSummary | null>(null)
  const [rightResult, setRightResult] = useState<MultiplayerPlayerSummary | null>(null)
  const completedFiredRef = useRef(false)

  useEffect(() => {
    gameAudio.stopSpeech()
  }, [level.mode])

  useEffect(() => {
    if (!leftResult || !rightResult || completedFiredRef.current) return
    completedFiredRef.current = true
    gameAudio.playCelebrate()
    const timer = setTimeout(() => {
      onComplete([leftResult, rightResult])
    }, 650)
    return () => clearTimeout(timer)
  }, [leftResult, rightResult, onComplete])

  return (
    <section className="animate-screen-enter ifp-compact-y relative z-10 mx-auto flex min-h-full w-full max-w-[1440px] flex-col justify-center px-2 pt-1 pb-3 sm:px-5 md:h-full">
      <div className="relative grid min-h-0 flex-1 grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 bottom-3 left-1/2 hidden w-1 -translate-x-1/2 rounded-full bg-gradient-to-b from-white/30 via-amber-200 to-white/30 md:block"
        />

        <SortPlayerPanel
          side="left"
          level={level}
          initialBaskets={rounds.baskets}
          initialItems={rounds.leftItems}
          student={leftStudent}
          partnerName={rightStudent.name}
          partnerDone={Boolean(rightResult)}
          isPaused={isPaused}
          onFinishSide={setLeftResult}
        />

        <SortPlayerPanel
          side="right"
          level={level}
          initialBaskets={rounds.baskets}
          initialItems={rounds.rightItems}
          student={rightStudent}
          partnerName={leftStudent.name}
          partnerDone={Boolean(leftResult)}
          isPaused={isPaused}
          onFinishSide={setRightResult}
        />
      </div>
    </section>
  )
}
