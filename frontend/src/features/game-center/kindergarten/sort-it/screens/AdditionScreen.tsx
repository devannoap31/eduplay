/**
 * AdditionScreen.tsx — Layar permainan Babak 5 (Tambah Buah) saat mode === 'addition'.
 * Menampilkan dua kotak buah (kiri + kanan), kotak target jawaban [?], dan 4 gelembung angka yang bisa diketuk atau diseret.
 * Terhubung ke useSortGame.ts (submitAdditionAnswer, completeAdditionStep, finishAdditionSession).
 */
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { CorrectCelebrationPopup } from '../components/CorrectCelebrationPopup'
import { GameMascot } from '../components/GameMascot'
import { ADDITION_RANGE_OPTIONS } from '../data/additionQuestions'
import { gameAudio } from '../services/audio'
import type { AdditionQuestion, AdditionRangeOption, GameState, MascotMood } from '../types'

interface AdditionScreenProps {
  gameState: GameState
  question: AdditionQuestion | null
  questionIndex: number
  additionRange: AdditionRangeOption
  isLocked: boolean
  mascotMood: MascotMood
  mascotMessage: string
  hintNumber: number | null
  keywordHint: string | null
  lastPraiseText: string
  correctBannerText: string
  currentStreak: number
  onSelectAdditionRange: (range: AdditionRangeOption) => void
  onRequestHint: () => void
  onSubmitAnswer: (chosenNumber: number) => boolean
  onStepComplete: (wasCorrect: boolean) => void
  onFinishSession: () => void
  onSpeak: () => void
}

const CHOICE_STYLES = [
  'bg-gradient-to-b from-sky-300 via-sky-500 to-blue-600 border-white shadow-[0_7px_0_#1d4ed8]',
  'bg-gradient-to-b from-emerald-300 via-emerald-500 to-green-600 border-white shadow-[0_7px_0_#15803d]',
  'bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-white shadow-[0_7px_0_#c2410c]',
  'bg-gradient-to-b from-violet-300 via-violet-500 to-purple-600 border-white shadow-[0_7px_0_#6d28d9]',
]

interface NumberBubbleProps {
  value: number
  styleClass: string
  isLocked: boolean
  isHinted: boolean
  isRetrying: boolean
  onTapSelect: (num: number) => void
  onDragMovePoint: (clientX: number, clientY: number) => void
  onDragDropPoint: (num: number, clientX: number, clientY: number) => void
}

/** Gelembung angka pilihan jawaban yang mendukung ketuk langsung maupun seret ke kotak [?]. */
const NumberBubble: React.FC<NumberBubbleProps> = ({
  value,
  styleClass,
  isLocked,
  isHinted,
  isRetrying,
  onTapSelect,
  onDragMovePoint,
  onDragDropPoint,
}) => {
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const pointerIdRef = useRef<number | null>(null)
  const startPosRef = useRef({ x: 0, y: 0 })
  const movedRef = useRef(false)

  const reset = (): void => {
    pointerIdRef.current = null
    setIsDragging(false)
    setDragOffset({ x: 0, y: 0 })
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (isLocked) return
    if (event.button !== 0 && event.pointerType === 'mouse') return
    pointerIdRef.current = event.pointerId
    startPosRef.current = { x: event.clientX, y: event.clientY }
    movedRef.current = false
    setDragOffset({ x: 0, y: 0 })
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (pointerIdRef.current !== event.pointerId || isLocked) return
    const dx = event.clientX - startPosRef.current.x
    const dy = event.clientY - startPosRef.current.y
    if (!movedRef.current && Math.hypot(dx, dy) > 12) {
      movedRef.current = true
      setIsDragging(true)
    }
    if (movedRef.current) {
      setDragOffset({ x: dx, y: dy })
      onDragMovePoint(event.clientX, event.clientY)
    }
  }

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (pointerIdRef.current !== event.pointerId) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    const wasDrag = movedRef.current
    reset()
    if (isLocked) return

    if (wasDrag) {
      onDragDropPoint(value, event.clientX, event.clientY)
    } else {
      onTapSelect(value)
    }
  }

  const handlePointerCancel = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (pointerIdRef.current !== event.pointerId) return
    reset()
    onDragMovePoint(-9999, -9999)
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Angka ${value}, sentuh atau geser ke kotak jawaban`}
      className={`relative flex h-16 w-16 cursor-grab touch-none items-center justify-center rounded-full border-4 text-3xl font-black text-white select-none transition-transform active:scale-95 active:cursor-grabbing sm:h-20 sm:w-20 sm:text-4xl xl:h-22 xl:w-22 ${styleClass} ${
        isHinted ? 'animate-bounce ring-6 ring-amber-300 shadow-[0_0_26px_rgba(253,224,71,0.85)]' : ''
      } ${isRetrying ? 'animate-gentle-wiggle' : ''} ${
        isLocked ? 'pointer-events-none opacity-80' : 'hover:-translate-y-1'
      }`}
      style={
        isDragging
          ? {
              transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) scale(1.14)`,
              zIndex: 60,
              transition: 'none',
            }
          : undefined
      }
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onTapSelect(value)
        }
      }}
    >
      {/* Kilau gelembung */}
      <span
        className="pointer-events-none absolute top-2 left-4 h-3.5 w-8 -rotate-24 rounded-full bg-white/55"
        aria-hidden="true"
      />
      <span className="relative z-10 drop-shadow-[0_3px_2px_rgba(15,23,42,0.38)]">{value}</span>
      {isHinted && (
        <span className="pointer-events-none absolute -top-6 rounded-full border-2 border-white bg-amber-400 px-2.5 py-0.5 text-xs font-black whitespace-nowrap text-white shadow-md">
          Ini dia!
        </span>
      )}
    </div>
  )
}

interface FruitGroupBoxProps {
  count: number
  fruitName: string
  fruitImageSrc: string
  accentBgClass: string
}

/** Kotak berisi kumpulan buah yang bisa diketuk anak sambil berhitung (mengeluarkan efek bunyi pop & memantul). */
const FruitGroupBox: React.FC<FruitGroupBoxProps> = ({
  count,
  fruitName,
  fruitImageSrc,
  accentBgClass,
}) => {
  const [pulse, setPulse] = useState(false)

  const iconSizeClass =
    count === 1
      ? 'h-14 w-14 sm:h-20 sm:w-20 xl:h-24 xl:w-24'
      : count <= 3
        ? 'h-11 w-11 sm:h-15 sm:w-15 xl:h-18 xl:w-18'
        : count <= 6
          ? 'h-9 w-9 sm:h-12 sm:w-12 xl:h-15 xl:w-15'
          : 'h-8 w-8 sm:h-11 sm:w-11 xl:h-13 xl:w-13'

  const gridColsClass =
    count <= 3 ? 'flex flex-wrap items-center justify-center' : 'grid grid-cols-3 place-items-center'

  return (
    <button
      type="button"
      onClick={() => {
        gameAudio.playPop()
        setPulse(true)
        setTimeout(() => setPulse(false), 380)
      }}
      className={`ocean-panel relative flex min-w-[104px] cursor-pointer flex-col items-center justify-between rounded-[24px] px-2.5 py-2 transition active:scale-95 sm:min-w-[136px] sm:rounded-[26px] md:min-w-[155px] md:px-4 md:py-3 xl:min-w-[195px] xl:px-5 xl:py-4 ${
        pulse ? 'animate-basket-jelly' : ''
      }`}
      aria-label={`${count} ${fruitName}`}
    >
      <div className={`min-h-[78px] gap-1.5 sm:min-h-[98px] sm:gap-2 xl:min-h-[118px] ${gridColsClass} content-center`}>
        {Array.from({ length: count }, (_, idx) => (
          <img
            key={idx}
            src={fruitImageSrc}
            alt=""
            draggable={false}
            aria-hidden="true"
            className={`${iconSizeClass} pointer-events-none select-none object-contain drop-shadow-sm`}
          />
        ))}
      </div>

      <span
        className={`mt-2 inline-flex items-center gap-1.5 rounded-full border-2 border-white px-3.5 py-0.5 text-sm font-black text-white shadow-sm sm:px-4 sm:text-base ${accentBgClass}`}
      >
        <span className="text-base sm:text-lg">{count}</span>
        <span>{fruitName}</span>
      </span>
    </button>
  )
}

export const AdditionScreen: React.FC<AdditionScreenProps> = ({
  gameState,
  question,
  questionIndex,
  additionRange,
  isLocked,
  mascotMood,
  mascotMessage,
  hintNumber,
  keywordHint,
  lastPraiseText,
  correctBannerText,
  currentStreak,
  onSelectAdditionRange,
  onRequestHint,
  onSubmitAnswer,
  onStepComplete,
  onFinishSession,
  onSpeak,
}) => {
  const dropZoneRef = useRef<HTMLDivElement>(null)
  const [isOverDropZone, setIsOverDropZone] = useState(false)
  const [wrongAttemptChoice, setWrongAttemptChoice] = useState<number | null>(null)
  const [popupVisible, setPopupVisible] = useState(false)
  const dismissRef = useRef<(() => void) | null>(null)
  const onStepCompleteRef = useRef(onStepComplete)

  // Mengatur kemunculan popup selebrasi saat jawaban benar dan jeda animasi goyang saat jawaban salah
  useEffect(() => {
    onStepCompleteRef.current = onStepComplete
  }, [onStepComplete])

  // Mengecek apakah jari/kursor saat menyeret angka sudah menyentuh area kotak jawaban [?]
  const checkPointInDropZone = useCallback((clientX: number, clientY: number): boolean => {
    const el = dropZoneRef.current
    if (!el) return false
    const rect = el.getBoundingClientRect()
    const pad = 34
    return (
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad
    )
  }, [])

  const handleDragMovePoint = useCallback(
    (clientX: number, clientY: number) => {
      setIsOverDropZone(checkPointInDropZone(clientX, clientY))
    },
    [checkPointInDropZone]
  )

  const handleSubmitChoice = useCallback(
    (num: number) => {
      if (isLocked || !question) return
      const ok = onSubmitAnswer(num)
      if (!ok) {
        setWrongAttemptChoice(num)
      }
    },
    [isLocked, question, onSubmitAnswer]
  )

  const handleDragDropPoint = useCallback(
    (num: number, clientX: number, clientY: number) => {
      const hit = checkPointInDropZone(clientX, clientY)
      setIsOverDropZone(false)
      if (!hit) return
      handleSubmitChoice(num)
    },
    [checkPointInDropZone, handleSubmitChoice]
  )

  // Mengatur kemunculan popup selebrasi saat jawaban benar dan jeda animasi goyang saat jawaban salah
  useEffect(() => {
    if (gameState === 'correct') {
      let done = false
      const finish = (manual = false): void => {
        if (done) return
        done = true
        clearTimeout(showTimer)
        clearTimeout(autoTimer)
        dismissRef.current = null
        setPopupVisible(false)
        if (manual) {
          gameAudio.playPop()
          gameAudio.stopSpeech()
        }
        onStepCompleteRef.current(true)
      }

      dismissRef.current = () => finish(true)
      const showTimer = setTimeout(() => {
        if (!done) setPopupVisible(true)
      }, 60)
      const autoTimer = setTimeout(() => finish(false), 10050)

      return () => {
        done = true
        dismissRef.current = null
        clearTimeout(showTimer)
        clearTimeout(autoTimer)
      }
    }

    if (gameState === 'retry') {
      const retryTimer = setTimeout(() => {
        setWrongAttemptChoice(null)
        onStepCompleteRef.current(false)
      }, 480)
      return () => clearTimeout(retryTimer)
    }
  }, [gameState, questionIndex])

  if (!question) return null

  const isCorrect = gameState === 'correct'
  const isRetry = gameState === 'retry'

  return (
    <section className="animate-screen-enter ifp-compact-y relative z-10 mx-auto flex min-h-full w-full max-w-5xl flex-col justify-between gap-2 px-3 pt-1.5 pb-20 sm:px-8 sm:pt-2.5 sm:pb-24 md:h-full md:pb-4 2xl:max-w-[1260px]">
      {/* Baris Atas: Maskot Bimo + Kontrol Samping (1–5 / 1–10 + Soal + Kata Kunci + Selesai + Streak tetap di samping) */}
      <div className="relative flex flex-wrap items-center justify-center gap-2 pt-0.5 md:flex-nowrap md:gap-2.5">
        <GameMascot mood={mascotMood} size="sm" message={mascotMessage} onSpeak={onSpeak} />

        <div className="flex shrink-0 flex-wrap items-center justify-center gap-2">
          <div
            className="flex items-center gap-1 rounded-full border-2 border-white/90 bg-white/85 px-2.5 py-1 shadow-md backdrop-blur-xs"
            role="group"
            aria-label="Pilihan rentang angka pertambahan"
          >
            {ADDITION_RANGE_OPTIONS.map((option) => {
              const isSelected = additionRange === option.range
              return (
                <button
                  key={option.range}
                  type="button"
                  onClick={() => onSelectAdditionRange(option.range)}
                  className={`flex cursor-pointer items-center gap-1 rounded-full border-2 px-2.5 py-0.5 text-xs font-black transition active:scale-95 sm:text-sm ${
                    isSelected
                      ? 'border-sky-600 bg-sky-500 text-white shadow-sm'
                      : 'border-sky-200 bg-white text-sky-900 hover:bg-sky-50'
                  }`}
                >
                  <span>{option.shortLabel}</span>
                </button>
              )
            })}
          </div>

          <div className="rounded-full border-2 border-white/90 bg-white/85 px-3 py-1.5 text-xs font-black whitespace-nowrap text-sky-900 shadow-sm sm:text-sm">
            Soal #{questionIndex + 1}
          </div>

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

          {gameState === 'playing' && questionIndex >= 1 && (
            <button
              type="button"
              onClick={onFinishSession}
              className="flex cursor-pointer items-center gap-1 rounded-full border-2 border-emerald-200 bg-emerald-500 px-3.5 py-1.5 text-xs font-black whitespace-nowrap text-white shadow-[0_3px_0_#15803d] transition hover:brightness-105 active:translate-y-0.5 active:scale-95 sm:px-4 sm:py-1.5 sm:text-sm"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" aria-hidden="true">
                <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" />
              </svg>
              <span>Selesai</span>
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

      {/* Banner Kata Kunci */}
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

      {/* Popup Selebrasi Saat Jawaban Benar */}
      {isCorrect && popupVisible && correctBannerText && (
        <CorrectCelebrationPopup
          praiseTitle={lastPraiseText.replace(/\s*\(\d+x!\)$/, '')}
          sentence={correctBannerText}
          itemVariant={question.fruitVariant}
          itemColor={question.fruitColor}
          itemImageSrc={question.fruitImageSrc}
          streak={currentStreak}
          danceStyle={questionIndex + 1}
          onDismiss={() => dismissRef.current?.()}
        />
      )}

      {/* Panggung Soal Pertambahan Visual: selalu 1 baris di >= 768px agar rapi di laptop & IFP */}
      <div className="flex flex-1 flex-wrap items-center justify-center gap-2 sm:gap-3 md:flex-nowrap xl:gap-5">
        <FruitGroupBox
          count={question.leftCount}
          fruitName={question.fruitName}
          fruitImageSrc={question.fruitImageSrc}
          accentBgClass="bg-sky-500"
        />

        {/* Simbol Tambah (+) */}
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-3 border-white bg-amber-400 text-2xl font-black text-white shadow-[0_5px_0_#d97706] sm:h-15 sm:w-15 sm:text-4xl"
          aria-label="ditambah"
        >
          +
        </div>

        <FruitGroupBox
          count={question.rightCount}
          fruitName={question.fruitName}
          fruitImageSrc={question.fruitImageSrc}
          accentBgClass="bg-rose-500"
        />

        {/* Simbol Sama Dengan (=) */}
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-3 border-white bg-sky-500 text-2xl font-black text-white shadow-[0_5px_0_#0369a1] sm:h-15 sm:w-15 sm:text-4xl"
          aria-label="sama dengan"
        >
          =
        </div>

        {/* Kotak Jawaban Target */}
        <div
          ref={dropZoneRef}
          className={`flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-[26px] border-4 transition-all duration-200 sm:h-30 sm:w-30 xl:h-34 xl:w-34 ${
            isCorrect
              ? 'animate-basket-jelly border-emerald-400 bg-emerald-100/95 ring-6 ring-emerald-300 shadow-2xl'
              : isOverDropZone
                ? 'scale-108 border-emerald-400 bg-emerald-50/95 ring-6 ring-emerald-300 shadow-2xl'
                : isRetry
                  ? 'animate-gentle-wiggle border-rose-400 bg-rose-50/90'
                  : 'border-dashed border-amber-400 bg-white/88 shadow-inner'
          }`}
        >
          {isCorrect ? (
            <>
              <span className="text-4xl font-black text-emerald-700 sm:text-5xl">
                {question.answer}
              </span>
              <span className="mt-1 rounded-full bg-emerald-500 px-3 py-0.5 text-xs font-black text-white sm:text-sm">
                {question.fruitName}
              </span>
            </>
          ) : (
            <>
              <span className="text-5xl font-black text-amber-500 sm:text-6xl">?</span>
              <span className="mt-0.5 text-[11px] font-extrabold text-sky-700/80 sm:text-xs">
                Pilih / Geser
              </span>
            </>
          )}
        </div>
      </div>

      {/* Pilihan 4 Gelembung Angka Jawaban di Bawah */}
      <div className="flex flex-col items-center gap-2 pb-1">
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-7">
          {question.choices.map((choiceNum, idx) => (
            <NumberBubble
              key={`${question.id}-${choiceNum}`}
              value={choiceNum}
              styleClass={CHOICE_STYLES[idx % CHOICE_STYLES.length]}
              isLocked={isLocked}
              isHinted={hintNumber === choiceNum}
              isRetrying={isRetry && wrongAttemptChoice === choiceNum}
              onTapSelect={handleSubmitChoice}
              onDragMovePoint={handleDragMovePoint}
              onDragDropPoint={handleDragDropPoint}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
