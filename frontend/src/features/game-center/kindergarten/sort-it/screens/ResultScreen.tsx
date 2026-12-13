/**
 * ResultScreen.tsx — Layar hasil akhir setelah seluruh benda/soal dalam satu babak selesai (gameState === 'completed').
 * Menampilkan bintang prestasi (1–3 bintang), profil murid aktif, ringkasan akurasi & streak,
 * maskot Bimo menari, dan 2 tombol aksi: Lanjutkan (giliran acak berikutnya) atau Pilih Game Lain.
 */
import React from 'react'
import { BubbleButton } from '../components/BubbleButton'
import { GameMascot } from '../components/GameMascot'
import type { MultiplayerPlayerSummary, SessionSummary, SortStudent } from '../types'

interface ResultScreenProps {
  summary: SessionSummary
  mascotMessage: string
  activeStudent?: SortStudent | null
  activePlayers?: readonly SortStudent[]
  multiplayerResults?: [MultiplayerPlayerSummary, MultiplayerPlayerSummary] | null
  hasNextStudent?: boolean
  onNextStudent?: () => void
  onBackHome: () => void
  onSpeak: () => void
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  summary,
  mascotMessage,
  activeStudent,
  activePlayers,
  multiplayerResults,
  hasNextStudent = false,
  onNextStudent,
  onBackHome,
  onSpeak,
}) => {
  const accuracyPct =
    summary.attemptCount > 0
      ? Math.min(100, Math.round((summary.correctCount / summary.attemptCount) * 100))
      : 100
  const earnedStars = accuracyPct >= 85 ? 3 : accuracyPct >= 55 ? 2 : 1
  const coopPlayers = activePlayers && activePlayers.length >= 2 ? activePlayers.slice(0, 2) : null

  return (
    <section className="animate-screen-enter ifp-compact-y relative z-30 mx-auto flex min-h-full w-full max-w-4xl flex-col items-center justify-start px-3 pt-2 pb-4 sm:px-8 sm:pb-4 md:h-full md:justify-center md:pt-0">
      <div className="animate-speech-pop ocean-panel flex w-full flex-col items-center rounded-[32px] p-4 text-center sm:p-6">
        <div className="mb-2 flex flex-wrap items-center justify-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-white bg-emerald-500 px-4 py-1 text-xs font-black text-white shadow-sm sm:text-sm">
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-amber-300" aria-hidden="true">
              <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
            </svg>
            <span>Misi Selesai!</span>
          </div>

          {coopPlayers ? (
            coopPlayers.map((player) => (
              <div
                key={player.id}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-white/95 px-3 py-0.5 text-xs font-black text-sky-950 shadow-xs sm:text-sm"
              >
                <img
                  src={player.avatarUrl}
                  alt={player.name}
                  draggable={false}
                  className="h-5 w-5 rounded-full object-contain sm:h-6 sm:w-6"
                />
                <span>{player.name}</span>
              </div>
            ))
          ) : (
            activeStudent && (
              <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-white/95 px-3 py-0.5 text-xs font-black text-sky-950 shadow-xs sm:text-sm">
                <img
                  src={activeStudent.avatarUrl}
                  alt={activeStudent.name}
                  draggable={false}
                  className="h-5 w-5 rounded-full object-contain sm:h-6 sm:w-6"
                />
                <span>{activeStudent.name}</span>
              </div>
            )
          )}
        </div>

        {/* 3 Bintang Penilaian Emas */}
        <div className="mb-1.5 flex items-center justify-center gap-2" aria-label={`Meraih ${earnedStars} dari 3 bintang`}>
          {[1, 2, 3].map((starIndex) => {
            const lit = starIndex <= earnedStars
            return (
              <svg
                key={starIndex}
                viewBox="0 0 24 24"
                className={`transition-transform ${
                  starIndex === 2 ? 'h-10 w-10 -translate-y-1 sm:h-12 sm:w-12' : 'h-8 w-8 sm:h-10 sm:w-10'
                } ${
                  lit
                    ? 'animate-star-twinkle fill-amber-400 drop-shadow-[0_3px_6px_rgba(217,119,6,0.45)]'
                    : 'fill-sky-900/20'
                }`}
                style={lit ? { animationDelay: `${starIndex * 0.15}s` } : undefined}
                aria-hidden="true"
              >
                <path d="M12 2l2.4 6.2L21 9.4l-5 4.2 1.5 6.4L12 16.6 6.5 20l1.5-6.4-5-4.2 6.6-1.2L12 2z" />
              </svg>
            )
          })}
        </div>

        <h2 className="text-xl font-black text-sky-950 sm:text-3xl">
          {multiplayerResults
            ? `Hebat, ${multiplayerResults[0].student.name} & ${multiplayerResults[1].student.name}!`
            : coopPlayers
              ? `Hebat, ${coopPlayers[0].name} & ${coopPlayers[1].name}! ${summary.levelTitle} Selesai!`
              : activeStudent
                ? `Hebat, ${activeStudent.name}! ${summary.levelTitle} Selesai!`
                : `Hore! ${summary.levelTitle} Selesai!`}
        </h2>

        <div className="my-2 sm:my-3">
          <GameMascot
            mood="dance"
            size={multiplayerResults ? 'sm' : 'md'}
            message={mascotMessage}
            danceStyle={summary.correctCount}
            onSpeak={onSpeak}
          />
        </div>

        {/* Kartu statistik ringkas sesi permainan (Multiplayer berdua atau Individual) */}
        {multiplayerResults ? (
          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            {multiplayerResults.map((res, idx) => {
              const acc =
                res.attemptCount > 0
                  ? Math.min(100, Math.round((res.correctCount / res.attemptCount) * 100))
                  : 100
              const isLeft = idx === 0
              return (
                <div
                  key={res.student.id}
                  className={`ocean-card flex items-center gap-3 rounded-2xl border-2 p-3 text-left ${
                    isLeft ? 'border-sky-300' : 'border-amber-300'
                  }`}
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white/80">
                    <img
                      src={res.student.avatarUrl}
                      alt={res.student.name}
                      draggable={false}
                      className="h-14 w-14 max-w-none shrink-0 object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-black ${
                        isLeft ? 'bg-sky-100 text-sky-900' : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      Pemain {idx + 1} • {isLeft ? 'Kiri' : 'Kanan'}
                    </span>
                    <p className="mt-0.5 truncate text-base font-black text-sky-950">
                      {res.student.name}
                    </p>
                    <p className="text-xs font-extrabold text-emerald-700">
                      Benar {res.correctCount}/{res.totalQuestions} • Akurasi {acc}%
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            <div className="ocean-card rounded-2xl p-2.5 sm:p-3">
              <p className="text-[11px] font-extrabold tracking-wide text-sky-700 uppercase">Permainan</p>
              <p className="mt-0.5 text-sm font-black text-sky-950 sm:text-base">
                {summary.levelTitle}
              </p>
            </div>
            <div className="ocean-card rounded-2xl p-2.5 sm:p-3">
              <p className="text-[11px] font-extrabold tracking-wide text-sky-700 uppercase">
                {summary.levelTitle === 'Tambah Buah' || summary.totalObjects === 0
                  ? 'Soal Benar'
                  : 'Benda Rapi'}
              </p>
              <p className="mt-0.5 text-xl font-black text-emerald-700 sm:text-2xl">
                {summary.totalObjects > 0
                  ? `${summary.correctCount} / ${summary.totalObjects}`
                  : `${summary.correctCount} soal`}
              </p>
            </div>
            <div className="ocean-card rounded-2xl p-2.5 sm:p-3">
              <p className="text-[11px] font-extrabold tracking-wide text-sky-700 uppercase">Akurasi</p>
              <p className="mt-0.5 text-xl font-black text-sky-800 sm:text-2xl">{accuracyPct}%</p>
            </div>
            <div className="ocean-card rounded-2xl p-2.5 sm:p-3">
              <p className="text-[11px] font-extrabold tracking-wide text-sky-700 uppercase">
                Rekor Beruntun
              </p>
              <p className="mt-0.5 text-xl font-black text-amber-600 sm:text-2xl">
                {summary.bestStreak}x
              </p>
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {hasNextStudent && onNextStudent && (
            <BubbleButton
              variant="mint"
              size="md"
              pill
              icon="next"
              label="Lanjutkan"
              onClick={onNextStudent}
            />
          )}

          <BubbleButton
            variant="aqua"
            size="md"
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
