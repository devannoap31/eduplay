/**
 * PlayModeScreen.tsx — Pilihan mode jumlah pemain untuk semua babak yang mendukung Multiplayer
 * (Tebak 4 Warna, Tebak Bentuk, Tebak Bayangan, Tebak Tempat, & Tambah Buah):
 * Individual (1 Pemain) vs Multiplayer (2 Pemain Split-Screen Kiri & Kanan).
 */
import React from 'react'
import { User, Users } from 'lucide-react'
import type { PlayMode } from '../types'

interface PlayModeScreenProps {
  selectedMode: PlayMode
  levelTitle: string
  isCooperative?: boolean
  onSelectMode: (mode: PlayMode) => void
}

export const PlayModeScreen: React.FC<PlayModeScreenProps> = ({
  selectedMode,
  levelTitle,
  isCooperative = false,
  onSelectMode,
}) => {
  return (
    <section className="animate-screen-enter ifp-compact-y relative z-20 mx-auto flex min-h-full w-full max-w-5xl flex-col items-center justify-center gap-4 px-4 py-4 sm:px-8 md:h-full">
      <div className="rounded-full border-2 border-white/85 bg-white/90 px-5 py-1 text-xs font-black text-sky-950 shadow-md sm:text-sm">
        {levelTitle} • Pilih Jumlah Pemain
      </div>

      <div className="flex flex-wrap items-center justify-center gap-7 sm:gap-12 lg:gap-16">
        {/* Gelembung Mode Individual */}
        <button
          type="button"
          onClick={() => onSelectMode('individual')}
          aria-label="Mode Individual 1 Pemain"
          className={`group relative flex h-[210px] w-[210px] cursor-pointer flex-col items-center justify-center rounded-full border-3 border-white/85 bg-gradient-to-br from-white/70 via-sky-200/52 to-cyan-400/58 px-5 text-center transition-transform duration-150 hover:scale-[1.05] active:scale-95 focus:outline-none sm:h-[240px] sm:w-[240px] lg:h-[268px] lg:w-[268px] ${
            selectedMode === 'individual' ? 'ring-4 ring-white/85' : ''
          }`}
          style={{
            boxShadow:
              'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(14,165,233,0.42), 0 18px 36px rgba(8,47,73,0.34)',
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-7 h-9 w-18 -rotate-18 rounded-full bg-white/70 blur-[2px]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-11 left-6 h-3 w-3 rounded-full bg-white/85"
          />

          <div className="relative z-10 mb-3 flex h-[66px] w-[66px] items-center justify-center rounded-full border-3 border-white bg-gradient-to-br from-sky-400 via-cyan-500 to-teal-500 text-white shadow-lg transition-transform duration-150 group-hover:scale-105 sm:h-[74px] sm:w-[74px] lg:h-[82px] lg:w-[82px]">
            <User className="h-8 w-8 stroke-[2.6] lg:h-10 lg:w-10" aria-hidden="true" />
          </div>

          <span
            className="relative z-10 text-2xl font-black tracking-wide text-white lg:text-[28px]"
            style={{
              textShadow: '0 3px 0 #0c4a6e, 0 6px 14px rgba(15, 23, 42, 0.45)',
            }}
          >
            Individual
          </span>

          <span className="relative z-10 mt-2 rounded-full border-2 border-white/90 bg-white/92 px-3.5 py-0.5 text-xs font-bold text-sky-900 shadow-sm lg:text-sm">
            1 Pemain • Sendiri
          </span>
        </button>

        {/* Gelembung Mode Multiplayer / Kelompok */}
        <button
          type="button"
          onClick={() => onSelectMode('multiplayer')}
          aria-label={
            isCooperative
              ? 'Mode Kelompok 2 Anak Maju Bersama'
              : 'Mode Multiplayer 2 Pemain Kiri dan Kanan'
          }
          className={`group relative flex h-[210px] w-[210px] cursor-pointer flex-col items-center justify-center rounded-full border-3 border-white/85 bg-gradient-to-br from-white/70 via-amber-200/52 to-orange-400/58 px-5 text-center transition-transform duration-150 hover:scale-[1.05] active:scale-95 focus:outline-none sm:h-[240px] sm:w-[240px] lg:h-[268px] lg:w-[268px] ${
            selectedMode === 'multiplayer' ? 'ring-4 ring-amber-200' : ''
          }`}
          style={{
            boxShadow:
              'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(245,158,11,0.42), 0 18px 36px rgba(8,47,73,0.34)',
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-7 h-9 w-18 -rotate-18 rounded-full bg-white/70 blur-[2px]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-11 left-6 h-3 w-3 rounded-full bg-white/85"
          />

          <div className="relative z-10 mb-3 flex h-[66px] w-[66px] items-center justify-center rounded-full border-3 border-white bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white shadow-lg transition-transform duration-150 group-hover:scale-105 sm:h-[74px] sm:w-[74px] lg:h-[82px] lg:w-[82px]">
            <Users className="h-8 w-8 stroke-[2.6] lg:h-10 lg:w-10" aria-hidden="true" />
          </div>

          <span
            className="relative z-10 text-2xl font-black tracking-wide text-white lg:text-[28px]"
            style={{
              textShadow: '0 3px 0 #78350f, 0 6px 14px rgba(15, 23, 42, 0.45)',
            }}
          >
            {isCooperative ? 'Kelompok' : 'Multiplayer'}
          </span>

          <span className="relative z-10 mt-2 rounded-full border-2 border-white/90 bg-white/92 px-3.5 py-0.5 text-xs font-bold text-amber-950 shadow-sm lg:text-sm">
            {isCooperative ? '2 Anak • Main Bersama' : '2 Pemain • Kiri & Kanan'}
          </span>
        </button>
      </div>
    </section>
  )
}
