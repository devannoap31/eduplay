import React from 'react'
import { BubbleButton } from '../components/BubbleButton'
import { GameMascot } from '../components/GameMascot'
import { ObjectIllustration } from '../components/ObjectIllustration'
import { GAME_LEVELS } from '../data/gameLevels'
import { gameAudio } from '../services/audio'

interface WelcomeScreenProps {
  currentLevelId: string
  mascotMessage: string
  onStart: () => void
  onSkipToGame: () => void
  onSelectLevel: (levelId: string) => void
  onSpeak: () => void
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  currentLevelId,
  mascotMessage,
  onStart,
  onSkipToGame,
  onSelectLevel,
  onSpeak,
}) => {
  const handleQuickPlay = (): void => {
    gameAudio.unlock()
    onSkipToGame()
  }

  return (
    <section className="animate-screen-enter relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col items-center justify-center px-4 pt-1 pb-5 sm:px-8">
      <div className="mb-3 text-center sm:mb-4">
        <h1 className="text-5xl font-black tracking-tight text-white drop-shadow-[0_5px_0_rgba(10,74,142,0.55)] sm:text-6xl">
          Sort It!
        </h1>
        <p className="mt-1 inline-block rounded-full border-2 border-white/80 bg-sky-900/30 px-4 py-0.5 text-sm font-extrabold tracking-wide text-cyan-50 backdrop-blur-xs sm:text-base">
          Petualangan Bawah Laut
        </p>
      </div>

      <div className="mb-4 flex w-full max-w-3xl flex-col items-center justify-center sm:mb-5">
        <GameMascot mood="wave" size="md" message={mascotMessage} onSpeak={onSpeak} />
      </div>

      {/* Pilihan 4 Mode Bermain (Tebak Warna, Tebak Bentuk, Tebak Bayangan, Tebak Tempat) */}
      <div className="mb-6 grid w-full max-w-5xl grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4">
        {GAME_LEVELS.map((level, idx) => {
          const badgeColor =
            idx === 0
              ? 'bg-emerald-500'
              : idx === 1
                ? 'bg-violet-500'
                : idx === 2
                  ? 'bg-amber-500'
                  : 'bg-sky-500'
          return (
            <button
              key={level.id}
              type="button"
              className={`flex min-h-[108px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[28px] p-3 text-center transition duration-200 hover:-translate-y-0.5 active:scale-95 sm:p-4 ${
                currentLevelId === level.id
                  ? 'ocean-card ocean-card--active scale-[1.04]'
                  : 'ocean-card opacity-90 hover:opacity-100'
              }`}
              onClick={() => onSelectLevel(level.id)}
            >
              <div className="flex items-center gap-2.5">
                <div className="object-bubble flex h-13 w-13 shrink-0 items-center justify-center rounded-full p-1.5 sm:h-15 sm:w-15">
                  {level.iconImageSrc ? (
                    <img
                      src={level.iconImageSrc}
                      alt=""
                      draggable={false}
                      aria-hidden="true"
                      className="pointer-events-none h-full w-full select-none object-contain"
                    />
                  ) : (
                    <ObjectIllustration variant={level.iconVariant} color={level.iconColor} />
                  )}
                </div>
                <span
                  className={`rounded-full border-2 border-white/85 px-3 py-0.5 text-xs font-black text-white shadow-sm ${badgeColor}`}
                >
                  {level.badge}
                </span>
              </div>
              <div>
                <p className="text-base font-black text-sky-950 sm:text-lg">{level.title}</p>
                <p className="text-xs font-bold text-sky-800/85">
                  {level.id === 'color-basic' ? '4 & 6 Warna Seru!' : level.subtitle}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <BubbleButton
          variant="sun"
          size="xl"
          pill
          icon="play"
          label="Ayo Bermain!"
          onClick={onStart}
        />

        <BubbleButton
          variant="aqua"
          size="lg"
          pill
          icon="next"
          label="Langsung Main"
          onClick={handleQuickPlay}
        />
      </div>
    </section>
  )
}
