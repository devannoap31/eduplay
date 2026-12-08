import React, { useCallback, useEffect, useRef, useState } from 'react'
import { BubbleButton } from '../components/BubbleButton'
import { GameMascot } from '../components/GameMascot'
import { ObjectIllustration } from '../components/ObjectIllustration'
import { GAME_LEVELS } from '../data/gameLevels'
import { gameAudio } from '../services/audio'
import type { GameLevel, SessionSummary } from '../types'

interface ResultScreenProps {
  summary: SessionSummary
  mascotMessage: string
  hasNextLevel: boolean
  nextLevel: GameLevel | null
  onNextLevel: () => void
  onPlayAgain: () => void
  onBackHome: () => void
  onSpeak: () => void
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  summary,
  mascotMessage,
  hasNextLevel,
  nextLevel,
  onNextLevel,
  onPlayAgain,
  onBackHome,
  onSpeak,
}) => {
  const [countdown, setCountdown] = useState(4)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const onNextLevelRef = useRef(onNextLevel)

  useEffect(() => {
    onNextLevelRef.current = onNextLevel
  }, [onNextLevel])

  const stopCountdown = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => {
    let isMounted = true
    if (hasNextLevel && nextLevel) {
      void gameAudio.whenSpeechDone().then(() => {
        if (!isMounted || timerRef.current) return
        timerRef.current = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              stopCountdown()
              onNextLevelRef.current()
              return 0
            }
            return prev - 1
          })
        }, 1000)
      })
    }

    return () => {
      isMounted = false
      stopCountdown()
    }
  }, [hasNextLevel, nextLevel, stopCountdown])

  return (
    <section className="animate-screen-enter relative z-30 mx-auto flex h-full w-full max-w-5xl flex-col items-center justify-center px-4 pb-6 sm:px-8">
      <div className="animate-speech-pop ocean-panel flex w-full flex-col items-center rounded-[40px] p-6 text-center sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
          {GAME_LEVELS.map((lvl, idx) => (
            <div
              key={lvl.id}
              className={`flex items-center gap-2 rounded-full border-2 px-3.5 py-1 text-xs font-black sm:text-sm ${
                idx <= summary.levelIndex
                  ? 'border-white bg-emerald-500 text-white shadow-sm'
                  : idx === summary.levelIndex + 1
                    ? 'border-white bg-amber-400 text-white shadow-sm ring-2 ring-white/70'
                    : 'border-white/70 bg-white/60 text-sky-900/70'
              }`}
            >
              {idx <= summary.levelIndex ? (
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white" aria-hidden="true">
                  <path d="M9.5 16.6 4.8 11.9l1.7-1.7 3 3 7.9-7.9 1.7 1.7z" />
                </svg>
              ) : (
                <span>{idx + 1}</span>
              )}
              <span>{lvl.title}</span>
            </div>
          ))}
        </div>

        <h2 className="text-3xl font-black text-sky-950 sm:text-5xl">
          {hasNextLevel ? `Babak ${summary.levelTitle} Selesai!` : 'Semua Babak Selesai!'}
        </h2>

        <div className="my-3">
          <GameMascot mood="dance" size="md" message={mascotMessage} onSpeak={onSpeak} />
        </div>

        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <div className="ocean-card rounded-2xl p-3">
            <p className="text-xs font-extrabold tracking-wide text-sky-700 uppercase">Aktivitas</p>
            <p className="mt-1 text-base font-black text-sky-950 sm:text-lg">
              {summary.levelTitle}
            </p>
          </div>
          <div className="ocean-card rounded-2xl p-3">
            <p className="text-xs font-extrabold tracking-wide text-sky-700 uppercase">
              Benda Rapi
            </p>
            <p className="mt-1 text-2xl font-black text-emerald-700">
              {summary.correctCount} / {summary.totalObjects}
            </p>
          </div>
          <div className="ocean-card rounded-2xl p-3">
            <p className="text-xs font-extrabold tracking-wide text-sky-700 uppercase">
              Percobaan Kelas
            </p>
            <p className="mt-1 text-2xl font-black text-sky-800">{summary.attemptCount} kali</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          {hasNextLevel && nextLevel && (
            <BubbleButton
              variant="mint"
              size="lg"
              pill
              icon="next"
              label={`Lanjut: ${nextLevel.title}! (${countdown}s)`}
              onClick={() => {
                stopCountdown()
                onNextLevel()
              }}
            >
              <div className="h-9 w-9 shrink-0 rounded-full border-2 border-white bg-white/95 p-1">
                <ObjectIllustration
                  variant={nextLevel.iconVariant}
                  color={nextLevel.iconColor}
                />
              </div>
            </BubbleButton>
          )}

          <BubbleButton
            variant="sun"
            size="lg"
            pill
            icon="replay"
            label="Main Lagi"
            onClick={() => {
              stopCountdown()
              onPlayAgain()
            }}
          />

          <BubbleButton
            variant="aqua"
            size="lg"
            pill
            icon="home"
            label="Menu"
            onClick={() => {
              stopCountdown()
              onBackHome()
            }}
          />
        </div>
      </div>
    </section>
  )
}
