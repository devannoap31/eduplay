import React from 'react'
import { BubbleButton } from '../components/BubbleButton'
import { GameMascot } from '../components/GameMascot'
import type { SessionSummary } from '../types'

interface ResultScreenProps {
  summary: SessionSummary
  mascotMessage: string
  onPlayAgain: () => void
  onBackHome: () => void
  onSpeak: () => void
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  summary,
  mascotMessage,
  onPlayAgain,
  onBackHome,
  onSpeak,
}) => {
  return (
    <section className="animate-screen-enter ifp-compact-y relative z-30 mx-auto flex h-full w-full max-w-5xl flex-col items-center justify-center px-4 pb-4 sm:px-8">
      <div className="animate-speech-pop ocean-panel flex w-full flex-col items-center rounded-[40px] p-5 text-center sm:p-7">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border-2 border-white bg-emerald-500 px-5 py-1.5 text-sm font-black text-white shadow-sm sm:text-base">
          <svg viewBox="0 0 24 24" className="h-5 w-5 fill-amber-300" aria-hidden="true">
            <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
          </svg>
          <span>Misi Selesai!</span>
        </div>

        <h2 className="text-3xl font-black text-sky-950 sm:text-5xl">
          Hore! {summary.levelTitle} Selesai!
        </h2>

        <div className="my-3">
          <GameMascot
            mood="dance"
            size="md"
            message={mascotMessage}
            danceStyle={summary.correctCount}
            onSpeak={onSpeak}
          />
        </div>

        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <div className="ocean-card rounded-2xl p-3">
            <p className="text-xs font-extrabold tracking-wide text-sky-700 uppercase">Permainan</p>
            <p className="mt-1 text-base font-black text-sky-950 sm:text-lg">
              {summary.levelTitle}
            </p>
          </div>
          <div className="ocean-card rounded-2xl p-3">
            <p className="text-xs font-extrabold tracking-wide text-sky-700 uppercase">
              {summary.totalObjects > 0 ? 'Benda Rapi' : 'Soal Benar'}
            </p>
            <p className="mt-1 text-2xl font-black text-emerald-700">
              {summary.totalObjects > 0
                ? `${summary.correctCount} / ${summary.totalObjects}`
                : `${summary.correctCount} soal`}
            </p>
          </div>
          <div className="ocean-card rounded-2xl p-3">
            <p className="text-xs font-extrabold tracking-wide text-sky-700 uppercase">
              Percobaan Kelas
            </p>
            <p className="mt-1 text-2xl font-black text-sky-800">{summary.attemptCount} kali</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-4 sm:mt-5">
          <BubbleButton
            variant="sun"
            size="lg"
            pill
            icon="replay"
            label="Main Lagi"
            onClick={onPlayAgain}
          />

          <BubbleButton
            variant="aqua"
            size="lg"
            pill
            icon="home"
            label="Pilih Game Lain"
            onClick={onBackHome}
          />
        </div>
      </div>
    </section>
  )
}
