/**
 * AdditionOperatorScreen.tsx — Pilihan operasi hitung untuk Babak 5 (Berhitung Buah) langsung di dalam game:
 * Penjumlahan (+), Pengurangan (-), Perkalian (×), dan Pembagian (÷), tampil serasi gaya gelembung PlayModeScreen.
 */
import React from 'react'
import type { MathOperator } from '../types'

interface AdditionOperatorScreenProps {
  selectedOperator: MathOperator | null
  allowedOperators?: readonly MathOperator[]
  rangeLabel: string
  onSelectOperator: (operator: MathOperator) => void
}

const OPERATOR_CARDS: Array<{
  op: MathOperator
  title: string
  example: string
  gradientClass: string
  shadowStyle: string
  ringClass: string
  iconBgClass: string
  pillTextClass: string
  textShadow: string
}> = [
  {
    op: '+',
    title: 'Penjumlahan',
    example: 'Contoh: 2 + 3',
    gradientClass: 'from-white/75 via-sky-200/55 to-cyan-400/60',
    shadowStyle:
      'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(14,165,233,0.42), 0 16px 32px rgba(8,47,73,0.3)',
    ringClass: 'ring-white/90',
    iconBgClass: 'from-sky-400 via-cyan-500 to-blue-600',
    pillTextClass: 'text-sky-900',
    textShadow: '0 3px 0 #0c4a6e, 0 6px 14px rgba(15, 23, 42, 0.4)',
  },
  {
    op: '-',
    title: 'Pengurangan',
    example: 'Contoh: 5 − 2',
    gradientClass: 'from-white/75 via-rose-200/55 to-pink-400/60',
    shadowStyle:
      'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(244,63,94,0.4), 0 16px 32px rgba(76,5,25,0.28)',
    ringClass: 'ring-rose-100',
    iconBgClass: 'from-rose-400 via-pink-500 to-rose-600',
    pillTextClass: 'text-rose-900',
    textShadow: '0 3px 0 #881337, 0 6px 14px rgba(15, 23, 42, 0.4)',
  },
  {
    op: '×',
    title: 'Perkalian',
    example: 'Contoh: 2 × 3',
    gradientClass: 'from-white/75 via-amber-200/55 to-orange-400/60',
    shadowStyle:
      'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(245,158,11,0.42), 0 16px 32px rgba(120,53,15,0.3)',
    ringClass: 'ring-amber-100',
    iconBgClass: 'from-amber-400 via-orange-500 to-amber-600',
    pillTextClass: 'text-amber-950',
    textShadow: '0 3px 0 #78350f, 0 6px 14px rgba(15, 23, 42, 0.4)',
  },
  {
    op: '÷',
    title: 'Pembagian',
    example: 'Contoh: 6 ÷ 2',
    gradientClass: 'from-white/75 via-emerald-200/55 to-teal-400/60',
    shadowStyle:
      'inset 0 10px 24px rgba(255,255,255,0.85), inset 0 -12px 24px rgba(16,185,129,0.42), 0 16px 32px rgba(6,78,59,0.3)',
    ringClass: 'ring-emerald-100',
    iconBgClass: 'from-emerald-400 via-teal-500 to-emerald-600',
    pillTextClass: 'text-emerald-950',
    textShadow: '0 3px 0 #064e3b, 0 6px 14px rgba(15, 23, 42, 0.4)',
  },
]

export const AdditionOperatorScreen: React.FC<AdditionOperatorScreenProps> = ({
  selectedOperator,
  allowedOperators,
  rangeLabel,
  onSelectOperator,
}) => {
  const visibleCards =
    allowedOperators && allowedOperators.length > 0
      ? OPERATOR_CARDS.filter((card) => allowedOperators.includes(card.op))
      : OPERATOR_CARDS

  const bubbleSizeClass =
    visibleCards.length <= 2
      ? 'h-[206px] w-[206px] sm:h-[236px] sm:w-[236px] lg:h-[260px] lg:w-[260px]'
      : 'h-[176px] w-[176px] sm:h-[210px] sm:w-[210px] xl:h-[234px] xl:w-[234px]'

  return (
    <section className="animate-screen-enter ifp-compact-y relative z-20 mx-auto flex min-h-full w-full max-w-5xl flex-col items-center justify-center gap-4 px-4 py-3 sm:px-8 md:h-full 2xl:max-w-6xl">
      <div className="rounded-full border-2 border-white/85 bg-white/90 px-5 py-1 text-xs font-black text-sky-950 shadow-md sm:text-sm">
        Berhitung {rangeLabel} • Pilih Jenis Hitungan
      </div>

      <div className="flex w-full flex-wrap items-center justify-center gap-5 sm:gap-9 lg:gap-10">
        {visibleCards.map((card) => {
          const isSelected = selectedOperator === card.op
          return (
            <button
              key={card.op}
              type="button"
              onClick={() => onSelectOperator(card.op)}
              aria-label={`Pilih mode ${card.title}`}
              className={`group relative flex ${bubbleSizeClass} cursor-pointer flex-col items-center justify-center rounded-full border-3 border-white/85 bg-gradient-to-br ${card.gradientClass} px-4 text-center transition-transform duration-150 hover:scale-[1.05] active:scale-95 focus:outline-none ${
                isSelected ? `ring-4 ${card.ringClass}` : ''
              }`}
              style={{ boxShadow: card.shadowStyle }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3.5 left-6 h-7 w-14 -rotate-18 rounded-full bg-white/70 blur-[2px]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-9 left-5 h-2.5 w-2.5 rounded-full bg-white/85"
              />

              <div
                className={`relative z-10 mb-2 flex h-13 w-13 items-center justify-center rounded-full border-3 border-white bg-gradient-to-br ${card.iconBgClass} text-3xl font-black text-white shadow-lg transition-transform duration-150 group-hover:scale-105 sm:h-16 sm:w-16 sm:text-4xl`}
              >
                {card.op === '-' ? '−' : card.op}
              </div>

              <span
                className="relative z-10 text-lg font-black tracking-wide text-white sm:text-xl xl:text-2xl"
                style={{ textShadow: card.textShadow }}
              >
                {card.title}
              </span>

              <span
                className={`relative z-10 mt-1.5 rounded-full border-2 border-white/90 bg-white/92 px-3 py-0.5 text-[11px] font-bold shadow-sm sm:text-xs ${card.pillTextClass}`}
              >
                {card.example}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
