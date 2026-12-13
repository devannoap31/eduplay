/**
 * StudentReadyScreen.tsx — Layar giliran murid acak berikutnya (mengikuti alur ReadyScreen di guided-writing).
 * Ditampilkan setelah murid sebelumnya selesai menjawab semua soal dan menekan tombol Lanjutkan.
 * Menampilkan kartu profil gelembung laut berisi avatar & nama murid yang terpilih acak serta tombol Mulai.
 */
import React from 'react'
import { Users } from 'lucide-react'
import { getAssetUrl } from '@/utils/asset.util'
import { GameMascot } from '../components/GameMascot'
import type { MascotMood, SortStudent } from '../types'

interface StudentReadyScreenProps {
  players: readonly SortStudent[]
  levelTitle: string
  isCooperative?: boolean
  remainingCount: number
  totalCount: number
  mascotMood: MascotMood
  mascotMessage: string
  onStart: () => void
  onPickManually: () => void
  onSpeak: () => void
}

const READY_ICONS = {
  framePlay: getAssetUrl('icons/frame-play.svg'),
  play: getAssetUrl('icons/play.svg'),
} as const

export const StudentReadyScreen: React.FC<StudentReadyScreenProps> = ({
  players,
  levelTitle,
  isCooperative = false,
  remainingCount,
  totalCount,
  mascotMood,
  mascotMessage,
  onStart,
  onPickManually,
  onSpeak,
}) => {
  const isPair = players.length >= 2
  const primaryStudent = players[0]
  if (!primaryStudent) return null

  const startAriaLabel = isPair
    ? `Mulai permainan berdua untuk ${players[0].name} dan ${players[1].name}`
    : `Mulai permainan untuk ${primaryStudent.name}`

  return (
    <section className="animate-screen-enter ifp-compact-y relative z-20 mx-auto flex min-h-full w-full max-w-4xl flex-col items-center justify-start px-4 pt-1 pb-4 sm:px-8 md:h-full md:justify-center md:pt-0">
      <div className="flex w-full flex-col items-center justify-center gap-2 sm:gap-3">
        <div className="shrink-0">
          <GameMascot
            mood={mascotMood}
            size="sm"
            message={mascotMessage}
            onSpeak={onSpeak}
          />
        </div>

        <div className="rounded-full border-2 border-white/90 bg-amber-300/95 px-4 py-0.5 text-xs font-black text-amber-950 shadow-sm sm:text-sm">
          {isPair
            ? `Sekarang giliran ${players[0].name} & ${players[1].name}!`
            : `Sekarang giliran ${primaryStudent.name}!`}
        </div>

        {isPair ? (
          <div className="relative grid w-full max-w-[680px] grid-cols-1 items-center gap-4 sm:grid-cols-2 sm:gap-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-4 bottom-4 left-1/2 hidden w-1 -translate-x-1/2 rounded-full bg-gradient-to-b from-white/25 via-amber-200 to-white/25 sm:block"
            />
            {players.slice(0, 2).map((player, idx) => {
              const isLeft = idx === 0
              return (
                <div key={player.id} className="flex flex-col items-center">
                  <div
                    className={`animate-speech-pop relative flex w-[235px] flex-col items-center rounded-[32px] border-3 bg-gradient-to-b from-white/80 via-sky-100/62 to-cyan-200/66 px-5 py-3.5 sm:w-[260px] ${
                      isLeft ? 'border-sky-300' : 'border-amber-300'
                    }`}
                    style={{
                      boxShadow:
                        'inset 0 8px 20px rgba(255,255,255,0.85), inset 0 -8px 16px rgba(56,189,248,0.28), 0 16px 32px rgba(8,47,73,0.24)',
                    }}
                  >
                    <div className="mb-1.5 flex flex-wrap items-center justify-center gap-1.5">
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-black ${
                          isLeft ? 'bg-sky-100 text-sky-900' : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {isCooperative
                          ? isLeft
                            ? 'Teman 1 • Kelompok'
                            : 'Teman 2 • Kelompok'
                          : isLeft
                            ? 'Pemain 1 • Kiri'
                            : 'Pemain 2 • Kanan'}
                      </span>
                      <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-sky-900">
                        {levelTitle}
                      </span>
                    </div>

                    <div className="flex h-[100px] w-[118px] items-center justify-center overflow-hidden sm:h-[118px] sm:w-[136px]">
                      <img
                        src={player.avatarUrl}
                        alt={player.name}
                        draggable={false}
                        className="h-[144px] w-[144px] max-w-none shrink-0 object-contain drop-shadow-md sm:h-[168px] sm:w-[168px]"
                      />
                    </div>

                    <h2 className="mt-1 max-w-full truncate rounded-full border-2 border-white/85 bg-white/95 px-4 py-0.5 text-lg font-black text-indigo-950 shadow-sm sm:text-xl">
                      {player.name}
                    </h2>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          /* Kartu profil murid tunggal bertema gelembung mutiara laut tepat di tengah layar */
          <div
            className="animate-speech-pop relative flex w-[248px] flex-col items-center rounded-[34px] border-3 border-white/85 bg-gradient-to-b from-white/78 via-sky-100/60 to-cyan-200/64 px-6 py-3.5 sm:w-[270px] lg:w-[290px] lg:py-4"
            style={{
              boxShadow:
                'inset 0 8px 22px rgba(255,255,255,0.85), inset 0 -8px 18px rgba(56,189,248,0.3), 0 18px 36px rgba(8,47,73,0.26)',
            }}
          >
            {/* Kilau gelembung laut */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-5 h-4 w-14 -rotate-12 rounded-full bg-white/75 blur-[1px]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-7 left-4 h-2.5 w-2.5 rounded-full bg-white/85"
            />

            <div className="relative z-10 mb-1.5 flex flex-wrap items-center justify-center gap-1.5">
              <span className="rounded-full border-2 border-white/90 bg-amber-300/95 px-4 py-0.5 text-xs font-black text-amber-950 shadow-sm lg:text-sm">
                Giliran Sekarang
              </span>
              <span className="rounded-full border-2 border-white/90 bg-sky-100/95 px-3 py-0.5 text-xs font-bold text-sky-900 shadow-sm lg:text-sm">
                {levelTitle}
              </span>
            </div>

            <div className="relative z-10 flex h-[108px] w-[128px] items-center justify-center overflow-hidden sm:h-[122px] sm:w-[144px] lg:h-[136px] lg:w-[156px]">
              <img
                src={primaryStudent.avatarUrl}
                alt={primaryStudent.name}
                draggable={false}
                className="h-[154px] w-[154px] max-w-none shrink-0 object-contain drop-shadow-md sm:h-[172px] sm:w-[172px] lg:h-[192px] lg:w-[192px]"
              />
            </div>

            <h2 className="relative z-10 mt-1 max-w-full truncate rounded-full border-2 border-white/85 bg-white/95 px-5 py-0.5 text-xl font-black tracking-wide text-indigo-950 shadow-md lg:text-2xl">
              {primaryStudent.name}
            </h2>

            {totalCount > 0 && (
              <p className="relative z-10 mt-1 text-xs font-extrabold text-sky-950/85">
                Sisa {remainingCount} dari {totalCount} murid
              </p>
            )}
          </div>
        )}

        {isPair && totalCount > 0 && (
          <p className="rounded-full bg-white/85 px-4 py-0.5 text-xs font-extrabold text-sky-950 shadow-xs">
            Sisa {remainingCount} dari {totalCount} murid
          </p>
        )}

        {/* Tombol Mulai utama + opsi kembali ke Daftar Murid */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onStart}
            aria-label={startAriaLabel}
            className="relative flex h-[68px] w-[204px] cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus:outline-none sm:h-[76px] sm:w-[220px] lg:h-[84px] lg:w-[238px]"
          >
            <img
              src={READY_ICONS.framePlay}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-[112px] w-[204px] max-w-none shrink-0 object-contain drop-shadow-xl sm:h-[124px] sm:w-[220px] lg:h-[136px] lg:w-[238px]"
            />
            <div
              className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-center gap-1 pr-3"
              style={{ top: '48.5%' }}
            >
              <img
                src={READY_ICONS.play}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="-mx-3 h-[60px] w-[60px] shrink-0 object-contain drop-shadow sm:h-[68px] sm:w-[68px] lg:h-[74px] lg:w-[74px]"
              />
              <span
                className="text-2xl font-bold text-white lg:text-[26px]"
                style={{
                  textShadow: '0 3px 0 rgba(15, 23, 42, 0.45)',
                }}
              >
                Mulai
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onPickManually}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-white/85 bg-white/85 px-4 py-2 text-xs font-extrabold text-sky-900 shadow-sm transition hover:bg-white active:scale-95 sm:text-sm"
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Pilih Manual</span>
          </button>
        </div>
      </div>
    </section>
  )
}
