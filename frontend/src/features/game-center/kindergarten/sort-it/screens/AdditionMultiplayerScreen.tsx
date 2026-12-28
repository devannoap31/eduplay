/**
 * AdditionMultiplayerScreen.tsx — Arena Split-Screen Multiplayer Tambah Buah (Pemain 1 Kiri vs Pemain 2 Kanan).
 * Kedua sisi punya bank soal, progres, tombol Kata Kunci, dan gelembung angka independen dengan pointerId terpisah
 * sehingga dua anak TK dapat mengetuk atau menyeret jawaban secara bersamaan di papan IFP tanpa bertabrakan.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircle2, Lightbulb, Sparkles } from 'lucide-react'
import { createNextAdditionQuestion, getAdditionSignature } from '../data/additionQuestions'
import { gameAudio } from '../services/audio'
import type {
  AdditionQuestion,
  AdditionRangeOption,
  MathOperator,
  MultiplayerPlayerSummary,
  SortStudent,
  TeacherAdditionQuestionTemplate,
} from '../types'

interface AdditionMultiplayerScreenProps {
  leftStudent: SortStudent
  rightStudent: SortStudent
  additionRange: AdditionRangeOption
  totalQuestions: number
  operators?: readonly MathOperator[]
  allowedFruitNames?: readonly string[]
  customQuestions?: readonly TeacherAdditionQuestionTemplate[]
  isPaused: boolean
  onComplete: (results: [MultiplayerPlayerSummary, MultiplayerPlayerSummary]) => void
}

const CHOICE_STYLES = [
  'bg-gradient-to-b from-sky-300 via-sky-500 to-blue-600 border-white shadow-[0_5px_0_#1d4ed8]',
  'bg-gradient-to-b from-emerald-300 via-emerald-500 to-green-600 border-white shadow-[0_5px_0_#15803d]',
  'bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-white shadow-[0_5px_0_#c2410c]',
  'bg-gradient-to-b from-violet-300 via-violet-500 to-purple-600 border-white shadow-[0_5px_0_#6d28d9]',
]

const PRAISE_SHORT = ['Hebat!', 'Pintar!', 'Keren!', 'Mantap!']

function buildQuestionQueue(
  range: AdditionRangeOption,
  count: number,
  customQuestions?: readonly TeacherAdditionQuestionTemplate[],
  operators?: readonly MathOperator[],
  allowedFruitNames?: readonly string[]
): AdditionQuestion[] {
  const queue: AdditionQuestion[] = []
  let recent: string[] = []
  let lastFruit: string | undefined

  for (let i = 0; i < count; i += 1) {
    const q = createNextAdditionQuestion(range, recent, lastFruit, customQuestions, {
      operators,
      allowedFruitNames,
      questionIndex: i,
    })
    queue.push(q)
    recent = [...recent.slice(-13), getAdditionSignature(q)]
    lastFruit = q.fruitName
  }
  return queue
}

interface PanelNumberBubbleProps {
  value: number
  styleClass: string
  disabled: boolean
  isHinted: boolean
  isWrongShake: boolean
  onTap: (value: number) => void
  onDragMove: (clientX: number, clientY: number) => void
  onDragEnd: (value: number, clientX: number, clientY: number) => void
}

/** Gelembung angka dengan pelacakan pointerId independen agar multi-touch kiri & kanan tidak saling mengunci. */
const PanelNumberBubble: React.FC<PanelNumberBubbleProps> = ({
  value,
  styleClass,
  disabled,
  isHinted,
  isWrongShake,
  onTap,
  onDragMove,
  onDragEnd,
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
      onDragEnd(value, e.clientX, e.clientY)
    } else if (!disabled) {
      onTap(value)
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
      aria-label={`Angka ${value}`}
      style={{
        touchAction: 'none',
        transform: isDragging
          ? `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) scale(1.12)`
          : undefined,
      }}
      className={`relative flex h-14 w-14 shrink-0 cursor-grab items-center justify-center rounded-full border-3 text-2xl font-black text-white select-none transition-transform duration-150 focus:outline-none sm:h-16 sm:w-16 sm:text-3xl lg:h-[74px] lg:w-[74px] lg:text-[34px] ${styleClass} ${
        isDragging ? 'z-40 cursor-grabbing transition-none' : 'hover:scale-105 active:scale-95'
      } ${isHinted ? 'animate-pulse ring-4 ring-amber-300 ring-offset-2' : ''} ${
        isWrongShake ? 'animate-object-shake ring-4 ring-rose-400' : ''
      } ${disabled ? 'cursor-default opacity-75' : ''}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 left-2.5 h-2.5 w-6 -rotate-20 rounded-full bg-white/55 blur-[0.5px]"
      />
      <span className="drop-shadow-[0_2px_2px_rgba(15,23,42,0.45)]">{value}</span>
    </button>
  )
}

interface CompactFruitCardProps {
  count: number
  imageSrc: string
  fruitName: string
  badgeClass: string
}

const CompactFruitCard: React.FC<CompactFruitCardProps> = ({
  count,
  imageSrc,
  fruitName,
  badgeClass,
}) => {
  const colsClass =
    count <= 1 ? 'grid-cols-1' : count <= 4 ? 'grid-cols-2' : 'grid-cols-3'
  const imgSizeClass =
    count <= 2
      ? 'h-12 w-12 sm:h-16 sm:w-16 lg:h-20 lg:w-20'
      : count <= 4
        ? 'h-11 w-11 sm:h-14 sm:w-14 lg:h-16 lg:w-16'
        : count <= 6
          ? 'h-9 w-9 sm:h-12 sm:w-12 lg:h-13 lg:w-13'
          : 'h-8 w-8 sm:h-10 sm:w-10 lg:h-11 lg:w-11'

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center justify-between rounded-[24px] border-3 border-white/90 bg-white/85 px-2.5 py-2.5 shadow-lg sm:px-3.5 sm:py-3">
      <div
        className={`grid min-h-[84px] w-full place-items-center gap-1.5 sm:min-h-[112px] lg:min-h-[132px] ${
          count > 10 ? 'grid-cols-1' : colsClass
        }`}
      >
        {count > 10 ? (
          <div className="flex items-center justify-center gap-2">
            <img
              src={imageSrc}
              alt={fruitName}
              draggable={false}
              className="h-14 w-14 object-contain drop-shadow-[0_4px_6px_rgba(15,23,42,0.22)] sm:h-18 sm:w-18 lg:h-22 lg:w-22"
            />
            <span className="rounded-2xl bg-sky-100/90 px-3 py-1 text-2xl font-black text-sky-900 sm:text-3xl">
              ×{count}
            </span>
          </div>
        ) : (
          Array.from({ length: count }).map((_, idx) => (
            <img
              key={idx}
              src={imageSrc}
              alt={idx === 0 ? fruitName : ''}
              draggable={false}
              className={`object-contain drop-shadow-[0_4px_6px_rgba(15,23,42,0.22)] ${imgSizeClass}`}
            />
          ))
        )}
      </div>
      <span
        className={`mt-2 rounded-full px-3 py-0.5 text-xs font-black whitespace-nowrap text-white shadow-sm sm:text-sm ${badgeClass}`}
      >
        {count} {fruitName}
      </span>
    </div>
  )
}

interface AdditionPlayerPanelProps {
  side: 'left' | 'right'
  student: SortStudent
  partnerName: string
  partnerDone: boolean
  questions: AdditionQuestion[]
  isPaused: boolean
  onFinishSide: (summary: MultiplayerPlayerSummary) => void
}

const AdditionPlayerPanel: React.FC<AdditionPlayerPanelProps> = ({
  side,
  student,
  partnerName,
  partnerDone,
  questions,
  isPaused,
  onFinishSide,
}) => {
  const isLeft = side === 'left'
  const totalQuestions = questions.length
  const [questionIndex, setQuestionIndex] = useState(0)
  const [status, setStatus] = useState<'playing' | 'correct' | 'retry' | 'done'>('playing')
  const [attemptCount, setAttemptCount] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [wrongChoice, setWrongChoice] = useState<number | null>(null)
  const [hintNumber, setHintNumber] = useState<number | null>(null)
  const [keywordHint, setKeywordHint] = useState<string | null>(null)
  const [consecutiveWrong, setConsecutiveWrong] = useState(0)
  const [praiseText, setPraiseText] = useState('')
  const [isOverDropZone, setIsOverDropZone] = useState(false)

  const dropZoneRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const finishedReportedRef = useRef(false)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const currentQuestion = questions[questionIndex]

  const isLocked = isPaused || status !== 'playing'

  const submitAnswer = useCallback(
    (chosen: number) => {
      if (isLocked || !currentQuestion) return

      const nextAttempts = attemptCount + 1
      setAttemptCount(nextAttempts)

      if (chosen === currentQuestion.answer) {
        const nextCorrect = correctCount + 1
        const nextStreak = streak + 1
        const nextBest = Math.max(bestStreak, nextStreak)
        setCorrectCount(nextCorrect)
        setStreak(nextStreak)
        setBestStreak(nextBest)
        setConsecutiveWrong(0)
        setHintNumber(null)
        setKeywordHint(null)
        setWrongChoice(null)
        setPraiseText(PRAISE_SHORT[(nextCorrect + nextStreak) % PRAISE_SHORT.length])
        setStatus('correct')
        gameAudio.playCorrect(nextStreak)

        if (timerRef.current) clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => {
          if (questionIndex + 1 >= totalQuestions) {
            setStatus('done')
            if (!finishedReportedRef.current) {
              finishedReportedRef.current = true
              onFinishSide({
                student,
                correctCount: nextCorrect,
                attemptCount: nextAttempts,
                bestStreak: nextBest,
                totalQuestions,
              })
            }
          } else {
            setQuestionIndex((idx) => idx + 1)
            setPraiseText('')
            setHintNumber(null)
            setKeywordHint(null)
            setStatus('playing')
          }
        }, 720)
        return
      }

      const nextWrong = consecutiveWrong + 1
      setConsecutiveWrong(nextWrong)
      setStreak(0)
      setWrongChoice(chosen)
      setStatus('retry')
      if (nextWrong >= 3) {
        setHintNumber(currentQuestion.answer)
        setKeywordHint(currentQuestion.hint)
      }

      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        setWrongChoice(null)
        setStatus('playing')
      }, 440)
    },
    [
      isLocked,
      currentQuestion,
      attemptCount,
      correctCount,
      streak,
      bestStreak,
      questionIndex,
      totalQuestions,
      onFinishSide,
      student,
      consecutiveWrong,
    ]
  )

  const checkInDropZone = useCallback((clientX: number, clientY: number): boolean => {
    const el = dropZoneRef.current
    if (!el) return false
    const rect = el.getBoundingClientRect()
    const pad = 28
    return (
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad
    )
  }, [])

  const handleDragMove = useCallback(
    (clientX: number, clientY: number) => {
      setIsOverDropZone(checkInDropZone(clientX, clientY))
    },
    [checkInDropZone]
  )

  const handleDragEnd = useCallback(
    (value: number, clientX: number, clientY: number) => {
      const hit = checkInDropZone(clientX, clientY)
      setIsOverDropZone(false)
      if (!hit) return
      submitAnswer(value)
    },
    [checkInDropZone, submitAnswer]
  )

  const handleHintClick = (): void => {
    if (isLocked || !currentQuestion) return
    setHintNumber(currentQuestion.answer)
    setKeywordHint(currentQuestion.hint)
  }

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
            Soal {Math.min(questionIndex + 1, totalQuestions)} / {totalQuestions}
          </span>

          {status === 'playing' && (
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

      {/* Konten Utama: Soal Aktif atau Panel Menunggu Selesai */}
      {status === 'done' ? (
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
                {correctCount} / {totalQuestions}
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
      ) : currentQuestion ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-evenly gap-2 py-1">
          {/* Kalimat Soal Besar & Petunjuk Saat Salah 2x (tanpa suara di mode multiplayer) */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-white/95 bg-white/95 px-4 py-1.5 text-sm font-black text-sky-950 shadow-md sm:text-base lg:text-lg">
              <span>
                Berapa {currentQuestion.leftCount} {currentQuestion.operator}{' '}
                {currentQuestion.rightCount} {currentQuestion.fruitName}?
              </span>
            </div>

            {keywordHint && (
              <div className="animate-speech-pop inline-flex items-center gap-1.5 rounded-full border-2 border-amber-300 bg-amber-50/95 px-3.5 py-1 text-xs font-extrabold text-amber-900 shadow-sm sm:text-sm">
                <Lightbulb className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
                <span>{keywordHint}</span>
              </div>
            )}
          </div>

          {/* Baris Buah Besar (mengisi lebar penuh panel agar buah jelas terlihat) */}
          <div className="flex w-full items-stretch justify-center gap-2 sm:gap-3">
            <CompactFruitCard
              count={currentQuestion.leftCount}
              imageSrc={currentQuestion.fruitImageSrc}
              fruitName={currentQuestion.fruitName}
              badgeClass="bg-sky-500"
            />

            <div className="flex shrink-0 items-center justify-center">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-xl font-black text-white shadow-md sm:h-11 sm:w-11 sm:text-2xl">
                {currentQuestion.operator}
              </span>
            </div>

            <CompactFruitCard
              count={currentQuestion.rightCount}
              imageSrc={currentQuestion.fruitImageSrc}
              fruitName={currentQuestion.fruitName}
              badgeClass="bg-rose-500"
            />
          </div>

          {/* Baris Target Jawaban (= [ ? ]) + 4 Gelembung Angka Besar */}
          <div className="flex w-full flex-col items-center gap-2.5 sm:gap-3">
            <div className="flex items-center justify-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-white bg-sky-500 text-xl font-black text-white shadow-md sm:h-10 sm:w-10 sm:text-2xl">
                =
              </span>

              <div
                ref={dropZoneRef}
                className={`flex min-h-[60px] min-w-[144px] items-center justify-center gap-2 rounded-2xl border-3 px-4 py-1.5 transition-all sm:min-h-[68px] sm:min-w-[168px] ${
                  status === 'correct'
                    ? 'scale-105 border-emerald-400 bg-emerald-100/95 shadow-md'
                    : isOverDropZone
                      ? 'scale-105 border-amber-400 bg-amber-50/95 shadow-md'
                      : 'border-dashed border-amber-400 bg-white/85'
                }`}
              >
                {status === 'correct' ? (
                  <>
                    <span className="text-3xl font-black text-emerald-700 sm:text-4xl">
                      {currentQuestion.answer}
                    </span>
                    <span className="text-xs font-black text-emerald-700 sm:text-sm">
                      {praiseText}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-3xl font-black text-amber-500 sm:text-4xl">?</span>
                    <span className="text-xs font-extrabold text-sky-900 sm:text-sm">
                      Ketuk / Geser
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center justify-center gap-2.5 sm:gap-3.5">
              {currentQuestion.choices.map((choice, idx) => (
                <PanelNumberBubble
                  key={`${currentQuestion.id}-${choice}`}
                  value={choice}
                  styleClass={CHOICE_STYLES[idx % CHOICE_STYLES.length]}
                  disabled={isLocked}
                  isHinted={hintNumber === choice}
                  isWrongShake={status === 'retry' && wrongChoice === choice}
                  onTap={submitAnswer}
                  onDragMove={handleDragMove}
                  onDragEnd={handleDragEnd}
                />
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export const AdditionMultiplayerScreen: React.FC<AdditionMultiplayerScreenProps> = ({
  leftStudent,
  rightStudent,
  additionRange,
  totalQuestions,
  operators,
  allowedFruitNames,
  customQuestions,
  isPaused,
  onComplete,
}) => {
  const [questionPairs] = useState<{
    left: AdditionQuestion[]
    right: AdditionQuestion[]
  }>(() => ({
    left: buildQuestionQueue(
      additionRange,
      totalQuestions,
      customQuestions,
      operators,
      allowedFruitNames
    ),
    right: buildQuestionQueue(
      additionRange,
      totalQuestions,
      customQuestions,
      operators,
      allowedFruitNames
    ),
  }))

  const [leftResult, setLeftResult] = useState<MultiplayerPlayerSummary | null>(null)
  const [rightResult, setRightResult] = useState<MultiplayerPlayerSummary | null>(null)
  const completedFiredRef = useRef(false)

  useEffect(() => {
    gameAudio.stopSpeech()
  }, [])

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
        {/* Garis pemisah tengah agar area sentuh kiri & kanan tetap terpisah rapi di IFP */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 bottom-3 left-1/2 hidden w-1 -translate-x-1/2 rounded-full bg-gradient-to-b from-white/30 via-amber-200 to-white/30 md:block"
        />

        <AdditionPlayerPanel
          side="left"
          student={leftStudent}
          partnerName={rightStudent.name}
          partnerDone={Boolean(rightResult)}
          questions={questionPairs.left}
          isPaused={isPaused}
          onFinishSide={setLeftResult}
        />

        <AdditionPlayerPanel
          side="right"
          student={rightStudent}
          partnerName={leftStudent.name}
          partnerDone={Boolean(leftResult)}
          questions={questionPairs.right}
          isPaused={isPaused}
          onFinishSide={setRightResult}
        />
      </div>
    </section>
  )
}
