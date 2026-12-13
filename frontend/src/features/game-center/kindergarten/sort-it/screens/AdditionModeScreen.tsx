/**
 * AdditionModeScreen.tsx — Layar pilihan kategori berhitung (Tambah 1–5 atau Tambah 1–10) sebelum masuk daftar murid.
 * Desain 2 kartu logo besar di tengah lautan menyelaraskan pola layar mode di Susun Angka / Angka Hilang,
 * dan datanya membaca TeacherAdditionModeConfig agar mudah disesuaikan dengan input soal guru dari Dashboard nanti.
 */
import React from 'react'
import appleRedImg from '../assets/fruits/apple-red.webp'
import orangeImg from '../assets/fruits/orange.webp'
import strawberryImg from '../assets/fruits/strawberry.webp'
import type { AdditionRangeOption, TeacherAdditionModeConfig } from '../types'

interface AdditionModeScreenProps {
  modes: readonly TeacherAdditionModeConfig[]
  selectedRange: AdditionRangeOption
  onSelectMode: (range: AdditionRangeOption) => void
}

export const AdditionModeScreen: React.FC<AdditionModeScreenProps> = ({
  modes,
  selectedRange,
  onSelectMode,
}) => {
  return (
    <section className="animate-screen-enter ifp-compact-y relative z-20 mx-auto flex min-h-full w-full max-w-5xl flex-col items-center justify-center px-4 py-4 sm:px-8 md:h-full">
      <div className="grid w-full max-w-4xl grid-cols-1 items-center gap-6 sm:grid-cols-2 sm:gap-10">
        {modes.map((mode) => {
          const isEasy = mode.range === '1-5'
          const isActive = selectedRange === mode.range
          const customCount = mode.customQuestions?.length ?? 0
          const effectiveQuestionCount = customCount > 0 ? customCount : mode.questionLimit

          return (
            <button
              key={mode.range}
              type="button"
              onClick={() => onSelectMode(mode.range)}
              aria-label={mode.title}
              className={`group relative flex cursor-pointer flex-col items-center justify-center p-2 text-center transition-transform duration-200 select-none hover:scale-105 active:scale-95 focus:outline-none ${
                isActive ? 'scale-[1.02]' : ''
              }`}
            >
              {/* Ilustrasi Vektor Logo Kartun Laut (gaya Susun Angka & Angka Hilang) */}
              <div className="relative flex w-full max-w-[330px] flex-col items-center sm:max-w-[390px]">
                <svg
                  viewBox="0 0 460 320"
                  className="h-auto w-full drop-shadow-[0_14px_24px_rgba(3,22,40,0.45)]"
                  aria-hidden="true"
                >
                  {isEasy ? (
                    <>
                      {/* Aksen percikan bintang kuning */}
                      <path
                        d="M52 72 L78 96 L58 104 Z"
                        fill="#facc15"
                        stroke="#713f12"
                        strokeWidth="4"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M398 76 L372 100 L392 108 Z"
                        fill="#facc15"
                        stroke="#713f12"
                        strokeWidth="4"
                        strokeLinejoin="round"
                      />

                      {/* Balok angka 1–5 (2 + 3) */}
                      <rect
                        x="94"
                        y="48"
                        width="86"
                        height="92"
                        rx="20"
                        transform="rotate(-10 137 94)"
                        fill="#ff8a00"
                        stroke="#4a1d05"
                        strokeWidth="6"
                      />
                      <text
                        x="137"
                        y="110"
                        textAnchor="middle"
                        transform="rotate(-10 137 94)"
                        fill="#ffffff"
                        stroke="#4a1d05"
                        strokeWidth="4"
                        paintOrder="stroke"
                        fontSize="52"
                        fontWeight="900"
                      >
                        2
                      </text>

                      <circle
                        cx="230"
                        cy="86"
                        r="44"
                        fill="#22c55e"
                        stroke="#14532d"
                        strokeWidth="6"
                      />
                      <text
                        x="230"
                        y="104"
                        textAnchor="middle"
                        fill="#ffffff"
                        stroke="#14532d"
                        strokeWidth="4"
                        paintOrder="stroke"
                        fontSize="56"
                        fontWeight="900"
                      >
                        +
                      </text>

                      <rect
                        x="280"
                        y="50"
                        width="86"
                        height="92"
                        rx="20"
                        transform="rotate(9 323 96)"
                        fill="#38bdf8"
                        stroke="#0c4a6e"
                        strokeWidth="6"
                      />
                      <text
                        x="323"
                        y="112"
                        textAnchor="middle"
                        transform="rotate(9 323 96)"
                        fill="#ffffff"
                        stroke="#0c4a6e"
                        strokeWidth="4"
                        paintOrder="stroke"
                        fontSize="52"
                        fontWeight="900"
                      >
                        3
                      </text>

                      {/* Perahu buah ceria */}
                      <path
                        d="M58 134 Q230 168 402 134 L370 222 Q230 245 90 222 Z"
                        fill="#ffffff"
                        stroke="#1e293b"
                        strokeWidth="6"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M58 134 Q230 168 402 134 L394 156 Q230 188 66 156 Z"
                        fill="#fb7185"
                        stroke="#881337"
                        strokeWidth="5"
                      />
                      <circle cx="352" cy="192" r="28" fill="#ffffff" stroke="#881337" strokeWidth="5" />
                      <circle cx="352" cy="192" r="12" fill="#0ea5e9" stroke="#881337" strokeWidth="4" />

                      {/* Ombak air & pita papan kayu */}
                      <path d="M24 218 Q130 192 230 218 T436 218 L420 246 L40 246 Z" fill="#38bdf8" />
                      <rect
                        x="42"
                        y="226"
                        width="376"
                        height="72"
                        rx="34"
                        fill="#f59e0b"
                        stroke="#78350f"
                        strokeWidth="6"
                      />
                      <text
                        x="230"
                        y="274"
                        textAnchor="middle"
                        fill="#ffffff"
                        stroke="#1e1b4b"
                        strokeWidth="7"
                        paintOrder="stroke"
                        fontSize="38"
                        fontWeight="900"
                      >
                        {mode.title}
                      </text>
                    </>
                  ) : (
                    <>
                      {/* Peti harta karun buah & angka 1–10 */}
                      <rect
                        x="114"
                        y="26"
                        width="232"
                        height="86"
                        rx="24"
                        fill="#d97706"
                        stroke="#451a03"
                        strokeWidth="6"
                      />
                      <rect
                        x="106"
                        y="90"
                        width="248"
                        height="142"
                        rx="22"
                        fill="#b45309"
                        stroke="#451a03"
                        strokeWidth="6"
                      />

                      {/* Balok 5 + 5 */}
                      <rect
                        x="120"
                        y="72"
                        width="76"
                        height="84"
                        rx="18"
                        transform="rotate(-8 158 114)"
                        fill="#0ea5e9"
                        stroke="#0c4a6e"
                        strokeWidth="5"
                      />
                      <text
                        x="158"
                        y="128"
                        textAnchor="middle"
                        transform="rotate(-8 158 114)"
                        fill="#ffffff"
                        stroke="#0c4a6e"
                        strokeWidth="3.5"
                        paintOrder="stroke"
                        fontSize="44"
                        fontWeight="900"
                      >
                        5
                      </text>

                      <rect
                        x="192"
                        y="60"
                        width="76"
                        height="90"
                        rx="18"
                        fill="#a855f7"
                        stroke="#3b0764"
                        strokeWidth="5"
                      />
                      <text
                        x="230"
                        y="120"
                        textAnchor="middle"
                        fill="#ffffff"
                        stroke="#3b0764"
                        strokeWidth="3.5"
                        paintOrder="stroke"
                        fontSize="48"
                        fontWeight="900"
                      >
                        +
                      </text>

                      <rect
                        x="264"
                        y="72"
                        width="76"
                        height="84"
                        rx="18"
                        transform="rotate(8 302 114)"
                        fill="#facc15"
                        stroke="#713f12"
                        strokeWidth="5"
                      />
                      <text
                        x="302"
                        y="128"
                        textAnchor="middle"
                        transform="rotate(8 302 114)"
                        fill="#ffffff"
                        stroke="#713f12"
                        strokeWidth="3.5"
                        paintOrder="stroke"
                        fontSize="44"
                        fontWeight="900"
                      >
                        5
                      </text>

                      {/* Kunci emas peti */}
                      <circle cx="230" cy="186" r="22" fill="#fde047" stroke="#78350f" strokeWidth="5" />
                      <circle cx="230" cy="184" r="6" fill="#451a03" />

                      {/* Bintang laut dekoratif */}
                      <path
                        d="M352 162 L360 180 L380 182 L364 195 L370 214 L352 204 L334 214 L340 195 L324 182 L344 180 Z"
                        fill="#fb923c"
                        stroke="#7c2d12"
                        strokeWidth="4"
                        strokeLinejoin="round"
                      />

                      {/* Ombak & pita papan */}
                      <path d="M24 218 Q130 192 230 218 T436 218 L420 246 L40 246 Z" fill="#38bdf8" />
                      <rect
                        x="42"
                        y="226"
                        width="376"
                        height="72"
                        rx="34"
                        fill="#0284c7"
                        stroke="#0c4a6e"
                        strokeWidth="6"
                      />
                      <text
                        x="230"
                        y="274"
                        textAnchor="middle"
                        fill="#ffffff"
                        stroke="#082f49"
                        strokeWidth="7"
                        paintOrder="stroke"
                        fontSize="38"
                        fontWeight="900"
                      >
                        {mode.title}
                      </text>
                    </>
                  )}
                </svg>

                {/* Ikon buah segar mengambang di pojok kartu */}
                <img
                  src={isEasy ? appleRedImg : strawberryImg}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="pointer-events-none absolute top-1/2 left-6 h-12 w-12 -translate-y-1/2 -rotate-12 object-contain drop-shadow-lg sm:left-8 sm:h-14 sm:w-14"
                />
                {!isEasy && (
                  <img
                    src={orangeImg}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute top-4 right-8 h-11 w-11 rotate-12 object-contain drop-shadow-lg sm:h-13 sm:w-13"
                  />
                )}
              </div>

              <div className="mt-1 inline-flex items-center gap-2 rounded-full border-2 border-white/85 bg-white/90 px-4 py-1 text-xs font-extrabold text-sky-950 shadow-md sm:text-sm">
                <span>{mode.subtitle}</span>
                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-black text-amber-950">
                  {effectiveQuestionCount} Soal
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
