/**
 * AllDoneScreen.tsx — Layar apresiasi ketika seluruh murid di kelas sudah mendapat giliran bermain.
 * Pola & visualnya diselaraskan dengan AllDoneScreen pada game guided-writing.
 */
import React from 'react'
import { ArrowLeftRight, RotateCcw, Sparkles, Trophy } from 'lucide-react'
import { getAssetUrl } from '@/utils/asset.util'
import { GameMascot } from '../components/GameMascot'
import type { MascotMood } from '../types'

interface AllDoneScreenProps {
  classLabel?: string
  levelTitle: string
  totalStudents: number
  hasMultipleClasses?: boolean
  mascotMood: MascotMood
  mascotMessage: string
  onReset: () => void
  onChangeClass?: () => void
  onBackHome: () => void
  onSpeak: () => void
}

const ALL_DONE_ICONS = {
  textboxBlue: getAssetUrl('icons/textbox-blue.svg'),
  textboxRed: getAssetUrl('icons/textbox-red.svg'),
} as const

export const AllDoneScreen: React.FC<AllDoneScreenProps> = ({
  classLabel,
  levelTitle,
  totalStudents,
  hasMultipleClasses = false,
  mascotMood,
  mascotMessage,
  onReset,
  onChangeClass,
  onBackHome,
  onSpeak,
}) => {
  const showClassSuffix = Boolean(classLabel && classLabel !== 'Semua Kelas')

  return (
    <section className="animate-screen-enter ifp-compact-y relative z-20 mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-start px-4 pt-2 pb-4 sm:px-8 md:h-full md:justify-center md:pt-0">
      <div
        className="animate-speech-pop relative flex w-full flex-col items-center rounded-[40px] border-3 border-white/85 bg-gradient-to-b from-white/82 via-sky-100/68 to-cyan-200/72 px-6 py-5 text-center sm:px-10 sm:py-6"
        style={{
          boxShadow:
            'inset 0 12px 28px rgba(255,255,255,0.88), inset 0 -10px 24px rgba(56,189,248,0.34), 0 24px 52px rgba(8,47,73,0.34)',
        }}
      >
        <div className="relative z-10 mb-2 inline-flex items-center gap-2 rounded-full border-2 border-white/95 bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 px-5 py-1 text-xs font-black text-amber-950 shadow-[0_8px_22px_rgba(245,158,11,0.45)] sm:text-base">
          <Trophy className="h-4 w-4 shrink-0 text-amber-800 sm:h-5 sm:w-5" aria-hidden="true" />
          <span>Hore! Misi {levelTitle} Selesai!</span>
        </div>

        <h2
          className="relative z-10 mb-2 text-2xl font-black text-white sm:text-4xl"
          style={{
            textShadow: '0 4px 0 #0c4a6e, 0 8px 18px rgba(15, 23, 42, 0.45)',
          }}
        >
          Semua murid sudah maju!
        </h2>

        <div className="my-1.5 sm:my-2">
          <GameMascot
            mood={mascotMood}
            size="sm"
            message={mascotMessage}
            danceStyle={totalStudents}
            onSpeak={onSpeak}
          />
        </div>

        <div className="relative z-10 mb-4 inline-flex items-center gap-2 rounded-full border-2 border-white/90 bg-white/95 px-5 py-1.5 text-xs font-bold text-indigo-950 shadow-md sm:text-base">
          <Sparkles className="h-4 w-4 shrink-0 text-amber-500 sm:h-5 sm:w-5" aria-hidden="true" />
          <span>
            Hebat! Seluruh {totalStudents} murid{showClassSuffix ? ` di ${classLabel}` : ''} telah
            menyelesaikan permainan.
          </span>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {hasMultipleClasses && onChangeClass && (
            <button
              type="button"
              onClick={onChangeClass}
              aria-label="Ganti kelas"
              className="relative flex h-[64px] w-[176px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:h-[76px] sm:w-[196px]"
            >
              <img
                src={ALL_DONE_ICONS.textboxBlue}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="h-[92px] w-[176px] max-w-none shrink-0 object-contain drop-shadow-xl sm:h-[108px] sm:w-[196px]"
              />
              <span
                className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1.5 px-4 text-sm leading-none font-bold text-white sm:text-base"
                style={{
                  top: '48.5%',
                  textShadow: '0 2px 0 rgba(15, 23, 42, 0.65), 0 0 8px rgba(15, 23, 42, 0.35)',
                }}
              >
                <ArrowLeftRight className="h-4 w-4 shrink-0 stroke-[2.8]" aria-hidden="true" />
                <span>Ganti Kelas</span>
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            aria-label="Reset daftar murid"
            className="relative flex h-[64px] w-[176px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:h-[76px] sm:w-[196px]"
          >
            <img
              src={ALL_DONE_ICONS.textboxRed}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[92px] w-[176px] max-w-none shrink-0 object-contain drop-shadow-xl sm:h-[108px] sm:w-[196px]"
            />
            <span
              className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1.5 px-4 text-sm leading-none font-bold text-white sm:text-base"
              style={{
                top: '48.5%',
                textShadow: '0 2px 0 rgba(127, 29, 29, 0.72), 0 0 8px rgba(15, 23, 42, 0.35)',
              }}
            >
              <RotateCcw className="h-4 w-4 shrink-0 stroke-[2.8]" aria-hidden="true" />
              <span>Reset</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onBackHome}
            className="cursor-pointer rounded-full border-2 border-white bg-white/90 px-5 py-2.5 text-sm font-black text-sky-900 shadow-md transition hover:bg-white active:scale-95 sm:text-base"
          >
            Pilih Game Lain
          </button>
        </div>
      </div>
    </section>
  )
}
