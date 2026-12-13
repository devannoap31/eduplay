/**
 * LearningScreen.tsx — Tahap Pengenalan Warna interaktif sebelum bermain Tebak Warna (gameState === 'learning').
 * Mengajak anak mengetuk benda berwarna Merah, Kuning, Biru, dan Hijau satu per satu;
 * setelah 4 tantangan selesai (atau tombol Lewati diklik), otomatis lanjut ke permainan inti.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BubbleButton } from '../components/BubbleButton'
import { CorrectCelebrationPopup } from '../components/CorrectCelebrationPopup'
import { GameMascot } from '../components/GameMascot'
import { ObjectIllustration } from '../components/ObjectIllustration'
import { COLOR_LEARNING_CHALLENGES, shuffleArray } from '../data/gameLevels'
import { gameAudio } from '../services/audio'
import type { LearningChoiceItem } from '../types'

interface LearningScreenProps {
  onStartGame: () => void
  onPromptChange: (voiceText: string) => void
}

export const LearningScreen: React.FC<LearningScreenProps> = ({
  onStartGame,
  onPromptChange,
}) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [solvedColors, setSolvedColors] = useState<Set<number>>(() => new Set())
  const [isAnsweredCorrect, setIsAnsweredCorrect] = useState(false)
  const [feedbackText, setFeedbackText] = useState(COLOR_LEARNING_CHALLENGES[0].promptText)
  const [feedbackType, setFeedbackType] = useState<'prompt' | 'correct' | 'retry'>('prompt')
  const [shuffledChoices, setShuffledChoices] = useState<LearningChoiceItem[]>(() =>
    shuffleArray(COLOR_LEARNING_CHALLENGES[0].choices)
  )

  const choiceRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const challengeRunIdRef = useRef(0)
  const onPromptChangeRef = useRef(onPromptChange)
  const onStartGameRef = useRef(onStartGame)

  // Saat layar terbuka pertama kali: preload seluruh file MP3 tantangan warna & ucapkan soal pertama
  useEffect(() => {
    onPromptChangeRef.current = onPromptChange
    onStartGameRef.current = onStartGame
  }, [onPromptChange, onStartGame])

  const currentChallenge = COLOR_LEARNING_CHALLENGES[activeIndex]
  const isLastChallenge = activeIndex === COLOR_LEARNING_CHALLENGES.length - 1
  const correctChoice = useMemo(
    () => shuffledChoices.find((c) => c.color === currentChallenge.targetColor) ?? null,
    [shuffledChoices, currentChallenge.targetColor]
  )

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current)
      advanceTimerRef.current = null
    }
  }, [])

  // Menyiapkan tantangan warna ke-idx, mengacak posisi 4 pilihan benda, lalu membunyikan perintah Bimo
  const setupChallenge = useCallback(
    (idx: number) => {
      challengeRunIdRef.current += 1
      clearAdvanceTimer()
      const challenge = COLOR_LEARNING_CHALLENGES[idx]
      setActiveIndex(idx)
      setIsAnsweredCorrect(false)
      setFeedbackType('prompt')
      setShuffledChoices(shuffleArray(challenge.choices))
      setFeedbackText(challenge.promptText)
      onPromptChangeRef.current(challenge.promptText)
      gameAudio.speak(challenge.promptText)
    },
    [clearAdvanceTimer]
  )

  // Saat layar terbuka pertama kali: preload seluruh file MP3 tantangan warna & ucapkan soal pertama
  useEffect(() => {
    const initialPrompt = COLOR_LEARNING_CHALLENGES[0].promptText
    onPromptChangeRef.current(initialPrompt)
    gameAudio.preloadVoiceTexts([
      ...COLOR_LEARNING_CHALLENGES.map((c) => c.promptText),
      ...COLOR_LEARNING_CHALLENGES.flatMap((c) =>
        c.choices.map((ch) =>
          ch.color === c.targetColor
            ? `Yey, pintar! ${ch.name} ini warnanya ${ch.colorLabel}!`
            : `Ups, itu ${ch.name} warna ${ch.colorLabel}! Yuk cari yang warna ${c.targetLabel}!`
        )
      ),
    ])
    gameAudio.speak(initialPrompt)
    return () => {
      challengeRunIdRef.current += 1
      clearAdvanceTimer()
    }
  }, [clearAdvanceTimer])

  const goNextChallenge = useCallback(() => {
    challengeRunIdRef.current += 1
    clearAdvanceTimer()
    if (isLastChallenge) {
      onStartGameRef.current()
      return
    }
    gameAudio.playPop()
    setupChallenge(activeIndex + 1)
  }, [activeIndex, isLastChallenge, clearAdvanceTimer, setupChallenge])

  // Mengecek pilihan anak: jika warna cocok tampilkan selebrasi + suara pintar, jika salah beri getar lembut & petunjuk
  const handleChoiceTap = useCallback(
    (choice: LearningChoiceItem): void => {
      gameAudio.unlock()
      if (isAnsweredCorrect) return

      const el = choiceRefs.current.get(choice.id)
      const challenge = currentChallenge

      if (choice.color === challenge.targetColor) {
        const runId = ++challengeRunIdRef.current
        setIsAnsweredCorrect(true)
        setFeedbackType('correct')
        setSolvedColors((prev) => {
          const next = new Set(prev)
          next.add(activeIndex)
          return next
        })

        const msg = `Yey, pintar! ${choice.name} ini warnanya ${choice.colorLabel}!`
        setFeedbackText(msg)
        onPromptChangeRef.current(msg)

        gameAudio.playCorrect(activeIndex + 1)
        gameAudio.speak(msg)

        if (el && typeof el.animate === 'function') {
          el.animate(
            [
              { transform: 'scale(0.92)' },
              { transform: 'scale(1.18)', offset: 0.55 },
              { transform: 'scale(1.1)', offset: 1 },
            ],
            { duration: 300, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'forwards' }
          )
        }

        advanceTimerRef.current = setTimeout(() => {
          if (runId === challengeRunIdRef.current) {
            goNextChallenge()
          }
        }, 10000)
      } else {
        setFeedbackType('retry')
        const msg = `Ups, itu ${choice.name} warna ${choice.colorLabel}! Yuk cari yang warna ${challenge.targetLabel}!`
        setFeedbackText(msg)
        onPromptChangeRef.current(msg)

        gameAudio.playRetry()
        gameAudio.speak(msg)

        if (el && typeof el.animate === 'function') {
          el.animate(
            [
              { transform: 'translateX(0px)' },
              { transform: 'translateX(-10px)', offset: 0.28 },
              { transform: 'translateX(10px)', offset: 0.62 },
              { transform: 'translateX(0px)', offset: 1 },
            ],
            { duration: 290, easing: 'ease-out' }
          )
        }
      }
    },
    [activeIndex, currentChallenge, goNextChallenge, isAnsweredCorrect]
  )

  const repeatPrompt = (): void => {
    gameAudio.unlock()
    gameAudio.speak(feedbackText)
  }

  const registerChoiceRef = (id: string) => (el: HTMLButtonElement | null): void => {
    if (el) {
      choiceRefs.current.set(id, el)
    } else {
      choiceRefs.current.delete(id)
    }
  }

  return (
    <section className="animate-screen-enter ifp-compact-y relative z-10 mx-auto flex min-h-full w-full max-w-5xl flex-col justify-between px-3 pt-1 pb-20 sm:px-8 sm:pb-24 md:h-full md:pb-4 2xl:max-w-[1200px]">
      <div className="flex flex-col items-center gap-2.5 sm:gap-3">
        <div
          className="ocean-card flex items-center gap-1.5 rounded-full px-3 py-1.5 sm:gap-3 sm:px-5 sm:py-2"
          aria-label="Urutan pengenalan 4 warna"
        >
          {COLOR_LEARNING_CHALLENGES.map((item, idx) => (
            <React.Fragment key={item.targetColor}>
              <button
                type="button"
                className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-3 text-sm font-black text-white shadow-sm transition active:scale-90 ${
                  idx === activeIndex
                    ? 'scale-120 ring-4 ring-white shadow-md'
                    : solvedColors.has(idx)
                      ? 'opacity-95'
                      : 'opacity-50 hover:opacity-85'
                }`}
                style={{
                  backgroundColor: item.accentHex,
                  borderColor: '#FFFFFF',
                }}
                title={`Cari Warna ${item.targetLabel}`}
                onClick={() => setupChallenge(idx)}
              >
                {solvedColors.has(idx) ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white" aria-hidden="true">
                    <path d="M9.5 16.6 4.8 11.9l1.7-1.7 3 3 7.9-7.9 1.7 1.7z" />
                  </svg>
                ) : (
                  <span>{idx + 1}</span>
                )}
              </button>
              {idx < COLOR_LEARNING_CHALLENGES.length - 1 && (
                <span className="h-1 w-3 rounded-full bg-white/75 sm:w-5" aria-hidden="true" />
              )}
            </React.Fragment>
          ))}
        </div>

        <GameMascot
          mood={
            feedbackType === 'correct'
              ? 'happy'
              : feedbackType === 'retry'
                ? 'encourage'
                : 'point'
          }
          size="sm"
          message={feedbackText}
          onSpeak={repeatPrompt}
        />
      </div>

      <div className="my-auto flex flex-col items-center">
        <div className="ocean-card mb-3 flex items-center gap-3 rounded-full px-4 py-1.5 sm:mb-4 sm:px-5 sm:py-2">
          <span
            className="inline-block h-8 w-8 rounded-full border-3 border-white shadow-md sm:h-9 sm:w-9"
            style={{ backgroundColor: currentChallenge.accentHex }}
          />
          <h2
            className="text-lg font-black tracking-wide uppercase drop-shadow-[0_2px_0_rgba(255,255,255,0.9)] sm:text-2xl xl:text-3xl"
            style={{ color: currentChallenge.accentHex }}
          >
            CARI WARNA {currentChallenge.targetLabel}!
          </h2>
        </div>

        {isAnsweredCorrect && (
          <CorrectCelebrationPopup
            praiseTitle="Yey, Pintar!"
            sentence={feedbackText}
            itemVariant={correctChoice?.variant}
            itemColor={correctChoice?.color}
            streak={activeIndex + 1}
            danceStyle={activeIndex}
            onDismiss={goNextChallenge}
          />
        )}

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-8">
          {shuffledChoices.map((choice, idx) => {
            const isTarget = choice.color === currentChallenge.targetColor
            return (
              <button
                key={choice.id}
                ref={registerChoiceRef(choice.id)}
                type="button"
                className={`group relative flex cursor-pointer flex-col items-center focus:outline-none ${
                  isAnsweredCorrect && !isTarget ? 'opacity-40' : ''
                }`}
                aria-label={`${choice.name} warna ${choice.colorLabel}`}
                onClick={() => handleChoiceTap(choice)}
              >
                {isAnsweredCorrect && isTarget && (
                  <div
                    className="pointer-events-none absolute -top-8 left-1/2 flex -translate-x-1/2 gap-2"
                    aria-hidden="true"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="animate-star-burst h-8 w-8 fill-amber-300 drop-shadow-md"
                    >
                      <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
                    </svg>
                    <svg
                      viewBox="0 0 24 24"
                      className="animate-star-burst h-9 w-9 fill-amber-400 drop-shadow-md"
                      style={{ animationDelay: '0.08s' }}
                    >
                      <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
                    </svg>
                  </div>
                )}

                <div
                  className={`animate-object-float object-bubble flex h-24 w-24 items-center justify-center rounded-full p-2 transition-all sm:h-32 sm:w-32 sm:p-3.5 xl:h-36 xl:w-36 ${
                    isAnsweredCorrect && isTarget
                      ? 'ring-8 ring-emerald-300 shadow-2xl'
                      : 'hover:scale-105 active:scale-95'
                  }`}
                  style={{ animationDelay: `${idx * 0.35}s` }}
                >
                  <div className="h-17 w-17 sm:h-22 sm:w-22 xl:h-26 xl:w-26">
                    <ObjectIllustration variant={choice.variant} color={choice.color} />
                  </div>
                </div>

                <span className="mt-2 rounded-full border-2 border-white bg-white/95 px-3.5 py-0.5 text-base font-black text-sky-950 shadow-sm sm:text-lg">
                  {choice.name}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="relative flex items-center justify-center gap-4 pt-2">
        <BubbleButton
          variant="mint"
          size="md"
          pill
          icon={isLastChallenge ? 'play' : 'next'}
          label={isLastChallenge ? 'Mulai Sort It!' : 'Lanjut'}
          onClick={goNextChallenge}
        />

        {!isLastChallenge && (
          <BubbleButton
            variant="aqua"
            size="sm"
            pill
            icon="next"
            label="Lewati"
            onClick={onStartGame}
          />
        )}
      </div>
    </section>
  )
}
