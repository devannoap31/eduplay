/**
 * ColorModeScreen.tsx — Layar pilihan kategori Tebak Warna (4 Warna atau 6 Warna) sebelum masuk daftar murid.
 * Menggunakan tata letak 2 kartu ilustrasi besar di tengah lautan seperti layar AdditionModeScreen,
 * dan datanya membaca TeacherColorModeConfig agar siap disesuaikan dengan input soal guru dari Dashboard nanti.
 */
import React from 'react'
import appleRedImg from '../assets/fruits/apple-red.webp'
import bananaImg from '../assets/fruits/banana.webp'
import grapePurpleImg from '../assets/fruits/grape-purple.webp'
import orangeImg from '../assets/fruits/orange.webp'
import type { ColorCountOption, TeacherColorModeConfig } from '../types'

interface ColorModeScreenProps {
  modes: readonly TeacherColorModeConfig[]
  selectedColorCount: ColorCountOption
  onSelectMode: (count: ColorCountOption) => void
}

export const ColorModeScreen: React.FC<ColorModeScreenProps> = ({
  modes,
  selectedColorCount,
  onSelectMode,
}) => {
  return (
    <section className="animate-screen-enter ifp-compact-y relative z-20 mx-auto flex min-h-full w-full max-w-5xl flex-col items-center justify-center px-4 py-4 sm:px-8 md:h-full">
      <div className="grid w-full max-w-4xl grid-cols-1 items-center gap-6 sm:grid-cols-2 sm:gap-10">
        {modes.map((mode) => {
          const isBasicFour = mode.colorCount === 4
          const isActive = selectedColorCount === mode.colorCount
          const customCount = mode.customItems?.length ?? 0
          const countLabel =
            customCount > 0
              ? `${customCount} Benda`
              : mode.minDrawCount < mode.drawCount
                ? `${mode.minDrawCount}–${mode.drawCount} Benda`
                : `${mode.drawCount} Benda`

          return (
            <button
              key={mode.colorCount}
              type="button"
              onClick={() => onSelectMode(mode.colorCount)}
              aria-label={mode.title}
              className={`group relative flex cursor-pointer flex-col items-center justify-center p-2 text-center transition-transform duration-200 select-none hover:scale-105 active:scale-95 focus:outline-none ${
                isActive ? 'scale-[1.02]' : ''
              }`}
            >
              {/* Ilustrasi Vektor Kartun 4 Warna & 6 Warna */}
              <div className="relative flex w-full max-w-[330px] flex-col items-center sm:max-w-[390px]">
                <svg
                  viewBox="0 0 460 320"
                  className="h-auto w-full drop-shadow-[0_14px_24px_rgba(3,22,40,0.45)]"
                  aria-hidden="true"
                >
                  {isBasicFour ? (
                    <>
                      {/* Percikan bintang ceria */}
                      <path
                        d="M50 74 L76 98 L56 106 Z"
                        fill="#facc15"
                        stroke="#713f12"
                        strokeWidth="4"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M404 76 L378 100 L398 108 Z"
                        fill="#facc15"
                        stroke="#713f12"
                        strokeWidth="4"
                        strokeLinejoin="round"
                      />

                      {/* 4 blok warna dasar: Merah, Kuning, Biru, Hijau */}
                      <rect
                        x="72"
                        y="64"
                        width="72"
                        height="84"
                        rx="18"
                        transform="rotate(-10 108 106)"
                        fill="#ef4444"
                        stroke="#7f1d1d"
                        strokeWidth="5"
                      />
                      <rect
                        x="150"
                        y="44"
                        width="74"
                        height="88"
                        rx="18"
                        transform="rotate(-3 187 88)"
                        fill="#facc15"
                        stroke="#854d0e"
                        strokeWidth="5"
                      />
                      <rect
                        x="232"
                        y="44"
                        width="74"
                        height="88"
                        rx="18"
                        transform="rotate(3 269 88)"
                        fill="#3b82f6"
                        stroke="#1e3a8a"
                        strokeWidth="5"
                      />
                      <rect
                        x="312"
                        y="64"
                        width="72"
                        height="84"
                        rx="18"
                        transform="rotate(10 348 106)"
                        fill="#22c55e"
                        stroke="#14532d"
                        strokeWidth="5"
                      />

                      {/* Angka 4 ceria di tengah */}
                      <circle cx="230" cy="108" r="34" fill="#ffffff" stroke="#1e293b" strokeWidth="5" />
                      <text
                        x="230"
                        y="123"
                        textAnchor="middle"
                        fill="#ef4444"
                        stroke="#7f1d1d"
                        strokeWidth="2.5"
                        paintOrder="stroke"
                        fontSize="44"
                        fontWeight="900"
                      >
                        4
                      </text>

                      {/* Perahu keranjang warna */}
                      <path
                        d="M58 134 Q230 168 402 134 L370 222 Q230 245 90 222 Z"
                        fill="#ffffff"
                        stroke="#1e293b"
                        strokeWidth="6"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M58 134 Q230 168 402 134 L394 156 Q230 188 66 156 Z"
                        fill="#38bdf8"
                        stroke="#0c4a6e"
                        strokeWidth="5"
                      />
                      <circle cx="352" cy="192" r="28" fill="#ffffff" stroke="#0c4a6e" strokeWidth="5" />
                      <circle cx="352" cy="192" r="12" fill="#facc15" stroke="#854d0e" strokeWidth="4" />

                      {/* Ombak & papan judul */}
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
                        fontSize="40"
                        fontWeight="900"
                      >
                        {mode.title}
                      </text>
                    </>
                  ) : (
                    <>
                      {/* Peti warna pelangi untuk 6 Warna */}
                      <rect
                        x="110"
                        y="26"
                        width="240"
                        height="86"
                        rx="24"
                        fill="#7e22ce"
                        stroke="#3b0764"
                        strokeWidth="6"
                      />
                      <rect
                        x="104"
                        y="90"
                        width="252"
                        height="142"
                        rx="22"
                        fill="#9333ea"
                        stroke="#3b0764"
                        strokeWidth="6"
                      />

                      {/* Lengkungan 6 permata warna pelangi */}
                      <circle cx="115" cy="96" r="24" fill="#ef4444" stroke="#ffffff" strokeWidth="4" />
                      <circle cx="160" cy="72" r="24" fill="#facc15" stroke="#ffffff" strokeWidth="4" />
                      <circle cx="206" cy="58" r="24" fill="#3b82f6" stroke="#ffffff" strokeWidth="4" />
                      <circle cx="254" cy="58" r="24" fill="#22c55e" stroke="#ffffff" strokeWidth="4" />
                      <circle cx="300" cy="72" r="24" fill="#f97316" stroke="#ffffff" strokeWidth="4" />
                      <circle cx="345" cy="96" r="24" fill="#a855f7" stroke="#ffffff" strokeWidth="4" />

                      {/* Lencana angka 6 */}
                      <circle cx="230" cy="148" r="36" fill="#fde047" stroke="#78350f" strokeWidth="5" />
                      <text
                        x="230"
                        y="163"
                        textAnchor="middle"
                        fill="#7e22ce"
                        stroke="#ffffff"
                        strokeWidth="3"
                        paintOrder="stroke"
                        fontSize="44"
                        fontWeight="900"
                      >
                        6
                      </text>

                      {/* Bintang laut dekoratif */}
                      <path
                        d="M352 162 L360 180 L380 182 L364 195 L370 214 L352 204 L334 214 L340 195 L324 182 L344 180 Z"
                        fill="#fb923c"
                        stroke="#7c2d12"
                        strokeWidth="4"
                        strokeLinejoin="round"
                      />

                      {/* Ombak & papan judul */}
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
                        fontSize="40"
                        fontWeight="900"
                      >
                        {mode.title}
                      </text>
                    </>
                  )}
                </svg>

                {/* Ikon buah/benda berwarna mengambang di tepi kartu */}
                <img
                  src={isBasicFour ? appleRedImg : grapePurpleImg}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="pointer-events-none absolute top-1/2 left-5 h-12 w-12 -translate-y-1/2 -rotate-12 object-contain drop-shadow-lg sm:left-7 sm:h-14 sm:w-14"
                />
                <img
                  src={isBasicFour ? bananaImg : orangeImg}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="pointer-events-none absolute top-1/2 right-5 h-11 w-11 -translate-y-1/2 rotate-12 object-contain drop-shadow-lg sm:right-7 sm:h-13 sm:w-13"
                />
              </div>

              <div className="mt-1 inline-flex items-center gap-2 rounded-full border-2 border-white/85 bg-white/90 px-4 py-1 text-xs font-extrabold text-sky-950 shadow-md sm:text-sm">
                <span>{mode.subtitle}</span>
                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-black text-amber-950">
                  {countLabel}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
