/**
 * WelcomeScreen.tsx — Halaman pembuka game Sort It! (ditampilkan saat gameState === 'welcome').
 * Tempat anak/guru memilih 1 dari 5 babak permainan dari GAME_LEVELS, mendengarkan Bimo,
 * lalu masuk ke Tutorial (onStart) atau langsung bermain (onSkipToGame).
 */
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
  // Menjamin audio terbuka di browser lalu langsung melompat ke layar bermain tanpa melewati tutorial
  const handleQuickPlay = (): void => {
    gameAudio.unlock()
    onSkipToGame()
  }

  return (
    <section className="animate-screen-enter ifp-compact-y relative z-10 mx-auto flex min-h-full w-full max-w-5xl flex-col items-center justify-start gap-3 px-4 pt-1 pb-20 sm:px-8 sm:pb-24 md:h-full md:justify-evenly md:gap-0 md:pb-6 2xl:max-w-[1200px]">
      <div className="text-center">
        <h1 className="text-3xl font-black tracking-tight text-white drop-shadow-[0_4px_0_rgba(10,74,142,0.55)] sm:text-5xl 2xl:text-6xl">
          Sort It!
        </h1>
        <p className="mt-1 inline-block rounded-full border-2 border-white/80 bg-sky-900/30 px-3.5 py-0.5 text-xs font-extrabold tracking-wide text-cyan-50 backdrop-blur-xs sm:text-sm xl:text-base">
          Petualangan Bawah Laut
        </p>
      </div>

      {/* Maskot Bimo menyapa di tengah atas; klik untuk mengulang suara sapaan */}
      <div className="flex w-full max-w-2xl flex-col items-center justify-center">
        <GameMascot mood="wave" size="md" message={mascotMessage} onSpeak={onSpeak} />
      </div>

      {/* Pilihan 5 Mode Bermain (selalu sejajar 1 baris pada layar >= 768px agar tidak bergeser di IFP) */}
      <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5 md:gap-3 2xl:gap-4">
        {GAME_LEVELS.map((level, idx) => {
          const badgeColor =
            idx === 0
              ? 'bg-emerald-500'
              : idx === 1
                ? 'bg-violet-500'
                : idx === 2
                  ? 'bg-amber-500'
                  : idx === 3
                    ? 'bg-sky-500'
                    : 'bg-rose-500'
          return (
            <button
              key={level.id}
              type="button"
              className={`flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[24px] p-2.5 text-center transition duration-200 hover:-translate-y-0.5 active:scale-95 sm:min-h-[104px] sm:p-3 xl:min-h-[114px] 2xl:min-h-[128px] 2xl:p-4 ${
                idx === GAME_LEVELS.length - 1 ? 'col-span-2 sm:col-span-1' : ''
              } ${currentLevelId === level.id
                ? 'ocean-card ocean-card--active scale-[1.04]'
                : 'ocean-card opacity-90 hover:opacity-100'
                }`}
              onClick={() => onSelectLevel(level.id)}
            >
              <div className="flex items-center gap-2">
                <div className="object-bubble flex h-11 w-11 shrink-0 items-center justify-center rounded-full p-1.5 sm:h-12 sm:w-12 2xl:h-14 2xl:w-14">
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
                  className={`rounded-full border-2 border-white/85 px-2.5 py-0.5 text-[11px] font-black text-white shadow-sm sm:text-xs ${badgeColor}`}
                >
                  {level.badge}
                </span>
              </div>
              <div>
                <p className="text-sm font-black text-sky-950 sm:text-base xl:text-lg">{level.title}</p>
                <p className="text-[11px] font-bold text-sky-800/85 sm:text-xs">
                  {level.id === 'color-basic' ? '4 & 6 Warna Seru!' : level.subtitle}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      {/* Tombol utama masuk ke panduan cara main atau langsung memulai babak */}
      <div className="flex flex-wrap items-center justify-center gap-3.5">
        <BubbleButton
          variant="sun"
          size="lg"
          pill
          icon="play"
          label="Ayo Bermain!"
          onClick={onStart}
        />

        <BubbleButton
          variant="aqua"
          size="md"
          pill
          icon="next"
          label="Langsung Main"
          onClick={handleQuickPlay}
        />
      </div>
    </section>
  )
}
