/**
 * GameMascot.tsx — Maskot Bimo (SVG vektor 3D) beserta balon ucapannya.
 * Dipakai di WelcomeScreen, TutorialScreen, LearningScreen, ColorSortScreen, AdditionScreen, ResultScreen, & CorrectCelebrationPopup.
 * Perubahan prop mood dan danceStyle memengaruhi gerakan tangan, ekspresi mata/mulut, dan gaya tarian di CSS.
 */
import React, { useId, useState } from 'react'
import type { MascotMood } from '../types'
import { BubbleButton } from './BubbleButton'

interface GameMascotProps {
  mood?: MascotMood
  message?: string
  size?: 'sm' | 'md' | 'lg'
  showBubble?: boolean
  danceStyle?: number
  onSpeak?: () => void
}

export const GameMascot: React.FC<GameMascotProps> = ({
  mood = 'wave',
  message = '',
  size = 'md',
  showBubble = true,
  danceStyle = 0,
  onSpeak,
}) => {
  const [isDoingFlip, setIsDoingFlip] = useState(false)
  const rawId = useId()
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '')

  // Mengatur ukuran SVG Bimo sesuai prop size ('sm' untuk header game, 'md' untuk welcome/hasil, 'lg' untuk popup selebrasi)
  const sizeClass =
    size === 'sm'
      ? 'h-22 w-22 sm:h-28 sm:w-28 xl:h-32 xl:w-32'
      : size === 'lg'
        ? 'h-30 w-30 sm:h-48 sm:w-48'
        : 'h-26 w-26 sm:h-34 sm:w-34 xl:h-38 xl:w-38'

  // 5 gaya selebrasi ceria (selalu menghadap depan):
  // 0 = Lompat tinggi, 1 = Putar 360° tampak depan, 2 = Condong kanan-kiri + lompat,
  // 3 = Goyang ceria + kedip, 4 = Pose super + mahkota
  const styleVariant = Math.abs(danceStyle) % 5
  const isCelebrating = mood === 'dance' || mood === 'happy'

  // Memilih class animasi CSS untuk badan, tangan kanan, dan tangan kiri berdasarkan mood & variasi selebrasi
  const stageAnimClass =
    mood === 'dance'
      ? styleVariant === 0
        ? 'animate-bimo-jump'
        : styleVariant === 1
          ? 'animate-bimo-spin'
          : styleVariant === 2
            ? 'animate-bimo-spin-3d'
            : styleVariant === 3
              ? 'animate-bimo-dance'
              : 'animate-bimo-super'
      : mood === 'happy'
        ? 'animate-bimo-dance'
        : 'animate-bimo-bounce'

  const rightArmWaveClass =
    mood === 'dance' && (styleVariant === 0 || styleVariant === 4)
      ? 'animate-bimo-cheer-arm'
      : mood === 'wave' || mood === 'happy' || mood === 'dance'
        ? 'animate-bimo-wave'
        : 'animate-bimo-left-arm'

  const leftArmClass =
    mood === 'dance' && styleVariant === 0 ? 'animate-bimo-cheer-arm' : 'animate-bimo-left-arm'

  // Membuat ID gradasi SVG yang unik per instance (pakai useId) agar 2 maskot tampil bersamaan tidak saling menimpa warna
  const headGradId = `bimo-head-${uid}`
  const bodyGradId = `bimo-body-${uid}`
  const bellyGradId = `bimo-belly-${uid}`
  const scarfGradId = `bimo-scarf-${uid}`
  const earGradId = `bimo-ear-${uid}`

  const frontSvg = (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <radialGradient id={headGradId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="42%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </radialGradient>
        <radialGradient id={bodyGradId} cx="36%" cy="30%" r="74%">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="48%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </radialGradient>
        <radialGradient id={bellyGradId} cx="42%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </radialGradient>
        <linearGradient id={scarfGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <radialGradient id={earGradId} cx="38%" cy="35%" r="68%">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </radialGradient>
      </defs>

      <g>
        {/* Tangan Kiri */}
        <g className={leftArmClass}>
          {mood === 'dance' && styleVariant === 0 ? (
            <path
              d="M 52 110 C 32 84 16 92 26 110 C 34 124 46 122 52 118 Z"
              fill={`url(#${bodyGradId})`}
              stroke="#1E293B"
              strokeWidth="4.8"
            />
          ) : (
            <path
              d="M 46 108 C 24 106 20 128 36 132 C 46 134 52 124 52 118 Z"
              fill={`url(#${bodyGradId})`}
              stroke="#1E293B"
              strokeWidth="4.8"
            />
          )}
        </g>

        {/* Tangan Kanan */}
        <g className={rightArmWaveClass}>
          {mood === 'point' ? (
            <path
              d="M 132 108 C 154 102 164 114 152 124 C 142 132 132 124 130 116 Z"
              fill={`url(#${bodyGradId})`}
              stroke="#1E293B"
              strokeWidth="4.8"
            />
          ) : mood === 'dance' && (styleVariant === 0 || styleVariant === 4) ? (
            <path
              d="M 128 106 C 146 72 168 80 158 102 C 150 118 136 118 128 114 Z"
              fill={`url(#${bodyGradId})`}
              stroke="#1E293B"
              strokeWidth="4.8"
            />
          ) : (
            <path
              d="M 130 106 C 148 82 166 90 156 108 C 148 122 136 120 130 116 Z"
              fill={`url(#${bodyGradId})`}
              stroke="#1E293B"
              strokeWidth="4.8"
            />
          )}
        </g>

        {/* Badan 3D */}
        <rect
          x="50"
          y="96"
          width="80"
          height="62"
          rx="32"
          fill={`url(#${bodyGradId})`}
          stroke="#1E293B"
          strokeWidth="5"
        />
        <ellipse cx="90" cy="130" rx="24" ry="20" fill={`url(#${bellyGradId})`} />

        {/* Syal kuning ceria */}
        <path
          d="M 52 96 Q 90 114 128 96 L 122 108 Q 90 124 58 108 Z"
          fill={`url(#${scarfGradId})`}
          stroke="#1E293B"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Kepala + Telinga 3D */}
        <g className="animate-bimo-head-tilt">
          <g className="animate-bimo-ears">
            <circle cx="48" cy="46" r="20" fill={`url(#${headGradId})`} stroke="#1E293B" strokeWidth="5" />
            <circle cx="48" cy="46" r="10" fill={`url(#${earGradId})`} />
            <circle cx="132" cy="46" r="20" fill={`url(#${headGradId})`} stroke="#1E293B" strokeWidth="5" />
            <circle cx="132" cy="46" r="10" fill={`url(#${earGradId})`} />
          </g>

          <ellipse cx="90" cy="68" rx="48" ry="42" fill={`url(#${headGradId})`} stroke="#1E293B" strokeWidth="5" />
          {/* Kilau 3D halus di dahi */}
          <ellipse
            cx="72"
            cy="43"
            rx="18"
            ry="7.5"
            fill="#FFFFFF"
            opacity="0.34"
            transform="rotate(-14 72 43)"
          />
          <ellipse cx="90" cy="79" rx="22" ry="15" fill={`url(#${bellyGradId})`} />
          <circle cx="57" cy="76" r="7" fill="#FB7185" opacity={isCelebrating ? '0.75' : '0.55'} />
          <circle cx="123" cy="76" r="7" fill="#FB7185" opacity={isCelebrating ? '0.75' : '0.55'} />

          {isCelebrating && styleVariant === 3 ? (
            /* Kedip genit ceria ;) */
            <g>
              <path d="M 63 62 Q 70 53 77 62" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="110" cy="60" r="6" fill="#1E293B" />
              <circle cx="112" cy="58" r="2.2" fill="#FFFFFF" />
            </g>
          ) : isCelebrating && (styleVariant === 1 || styleVariant === 2) ? (
            /* Mata Bintang Berkilau */
            <g>
              <path
                d="M 70 51 L 72.5 57 L 79 58 L 74 62 L 75.5 68 L 70 65 L 64.5 68 L 66 62 L 61 58 L 67.5 57 Z"
                fill="#FACC15"
                stroke="#1E293B"
                strokeWidth="2.2"
              />
              <path
                d="M 110 51 L 112.5 57 L 119 58 L 114 62 L 115.5 68 L 110 65 L 104.5 68 L 106 62 L 101 58 L 107.5 57 Z"
                fill="#FACC15"
                stroke="#1E293B"
                strokeWidth="2.2"
              />
            </g>
          ) : isCelebrating ? (
            <g>
              <path d="M 63 62 Q 70 53 77 62" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M 103 62 Q 110 53 117 62" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
            </g>
          ) : (
            <g className="animate-eye-blink">
              <circle cx="70" cy="60" r="6" fill="#1E293B" />
              <circle cx="72" cy="58" r="2.2" fill="#FFFFFF" />
              <circle cx="110" cy="60" r="6" fill="#1E293B" />
              <circle cx="112" cy="58" r="2.2" fill="#FFFFFF" />
            </g>
          )}

          <ellipse cx="90" cy="73" rx="6.5" ry="4.5" fill="#1E293B" />

          {isCelebrating ? (
            <path
              d="M 79 81 Q 90 95 101 81 Z"
              fill="#FB7185"
              stroke="#1E293B"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          ) : mood === 'encourage' ? (
            <path
              d="M 81 83 Q 90 89 99 83"
              fill="none"
              stroke="#1E293B"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M 80 81 Q 90 90 100 81"
              fill="none"
              stroke="#1E293B"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          )}

          {isCelebrating && styleVariant === 4 && (
            <path
              d="M 72 28 L 78 16 L 90 24 L 102 16 L 108 28 Z"
              fill={`url(#${scarfGradId})`}
              stroke="#1E293B"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          )}

          {isCelebrating && (
            <>
              <path
                d="M 24 44 L 28 52 L 36 53 L 30 59 L 31 67 L 24 63 L 17 67 L 18 59 L 12 53 L 20 52 Z"
                fill="#FACC15"
                stroke="#CA8A04"
                strokeWidth="2"
              />
              <path
                d="M 156 38 L 159 44 L 165 45 L 160 49 L 161 55 L 156 52 L 151 55 L 152 49 L 147 45 L 153 44 Z"
                fill="#FDE047"
                stroke="#CA8A04"
                strokeWidth="1.8"
              />
            </>
          )}
        </g>
      </g>
    </svg>
  )

  return (
    <div className="flex max-w-full min-w-0 items-center gap-2.5 pt-2 sm:gap-4 sm:pt-3">
      <button
        type="button"
        className={`bimo-3d-viewport relative shrink-0 cursor-pointer rounded-full focus:outline-none active:scale-95 ${sizeClass}`}
        aria-label="Maskot Bimo, sentuh untuk mendengar suara"
        onClick={() => {
          if (
            typeof window === 'undefined' ||
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ) {
            setIsDoingFlip(true)
          }
          onSpeak?.()
        }}
      >
        {/* Bayangan lembut di lantai di bawah maskot */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[4%] left-1/2 h-[10%] w-[54%] -translate-x-1/2 rounded-full bg-slate-900/18 blur-[2px]"
        />

        <div
          className={`bimo-3d-stage ${isDoingFlip ? 'animate-bimo-flip-once' : stageAnimClass} relative h-full w-full drop-shadow-[0_6px_8px_rgba(15,23,42,0.2)]`}
          onAnimationEnd={(event) => {
            if (event.animationName === 'bimoFlipOnce') {
              setIsDoingFlip(false)
            }
          }}
        >
          {frontSvg}
        </div>
      </button>

      {showBubble && message && (
        <div
          key={message}
          className="animate-speech-pop ocean-panel relative min-w-0 max-w-xl rounded-[24px] px-3.5 py-2 sm:px-5 sm:py-2.5"
        >
          <div className="flex items-center gap-2.5 sm:gap-3">
            <p
              className={`leading-snug font-extrabold text-sky-950 ${size === 'sm' ? 'text-sm sm:text-base xl:text-lg' : 'text-base sm:text-lg xl:text-xl'
                }`}
            >
              {message}
            </p>
            <BubbleButton
              variant="aqua"
              size="sm"
              icon="sound-on"
              title="Dengar ulang suara Bimo"
              ariaLabel="Dengar suara Bimo"
              hideSatellites
              onClick={onSpeak}
            />
          </div>
        </div>
      )}
    </div>
  )
}
