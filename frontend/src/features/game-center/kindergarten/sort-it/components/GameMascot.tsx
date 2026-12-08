import React from 'react'
import type { MascotMood } from '../types'
import { BubbleButton } from './BubbleButton'

interface GameMascotProps {
  mood?: MascotMood
  message?: string
  size?: 'sm' | 'md' | 'lg'
  showBubble?: boolean
  onSpeak?: () => void
}

export const GameMascot: React.FC<GameMascotProps> = ({
  mood = 'wave',
  message = '',
  size = 'md',
  showBubble = true,
  onSpeak,
}) => {
  const sizeClass =
    size === 'sm'
      ? 'h-24 w-24 sm:h-28 sm:w-28'
      : size === 'lg'
        ? 'h-44 w-44 sm:h-56 sm:w-56'
        : 'h-32 w-32 sm:h-36 sm:w-36'

  const bodyAnimClass = mood === 'dance' ? 'animate-bimo-dance' : 'animate-bimo-bounce'
  const waveClass =
    mood === 'wave' || mood === 'happy' || mood === 'dance' ? 'animate-bimo-wave' : ''

  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <button
        type="button"
        className={`relative shrink-0 cursor-pointer rounded-full focus:outline-none active:scale-95 ${sizeClass}`}
        aria-label="Maskot Bimo, sentuh untuk mendengar suara"
        onClick={onSpeak}
      >
        <svg viewBox="0 0 180 180" className="h-full w-full drop-shadow-md">
          <ellipse cx="90" cy="166" rx="46" ry="8" fill="#0F172A" opacity="0.12" />

          <g className={bodyAnimClass}>
            {/* Telinga */}
            <circle cx="48" cy="46" r="20" fill="#38BDF8" stroke="#1E293B" strokeWidth="5" />
            <circle cx="48" cy="46" r="10" fill="#BAE6FD" />
            <circle cx="132" cy="46" r="20" fill="#38BDF8" stroke="#1E293B" strokeWidth="5" />
            <circle cx="132" cy="46" r="10" fill="#BAE6FD" />

            {/* Tangan Kiri */}
            <path
              d="M 46 108 C 24 106 20 128 36 132 C 46 134 52 124 52 118 Z"
              fill="#38BDF8"
              stroke="#1E293B"
              strokeWidth="5"
            />

            {/* Tangan Kanan */}
            <g className={waveClass}>
              {mood === 'point' ? (
                <path
                  d="M 132 108 C 154 102 164 114 152 124 C 142 132 132 124 130 116 Z"
                  fill="#38BDF8"
                  stroke="#1E293B"
                  strokeWidth="5"
                />
              ) : (
                <path
                  d="M 130 106 C 148 82 166 90 156 108 C 148 122 136 120 130 116 Z"
                  fill="#38BDF8"
                  stroke="#1E293B"
                  strokeWidth="5"
                />
              )}
            </g>

            {/* Badan */}
            <rect
              x="50"
              y="96"
              width="80"
              height="62"
              rx="32"
              fill="#38BDF8"
              stroke="#1E293B"
              strokeWidth="5"
            />
            <ellipse cx="90" cy="130" rx="24" ry="20" fill="#E0F2FE" />

            {/* Syal kuning ceria Bimo */}
            <path
              d="M 52 96 Q 90 114 128 96 L 122 108 Q 90 124 58 108 Z"
              fill="#FACC15"
              stroke="#1E293B"
              strokeWidth="4"
              strokeLinejoin="round"
            />

            {/* Kepala */}
            <ellipse cx="90" cy="68" rx="48" ry="42" fill="#38BDF8" stroke="#1E293B" strokeWidth="5" />
            <ellipse cx="90" cy="79" rx="22" ry="15" fill="#E0F2FE" />
            <circle cx="57" cy="76" r="7" fill="#FB7185" opacity="0.55" />
            <circle cx="123" cy="76" r="7" fill="#FB7185" opacity="0.55" />

            {/* Mata */}
            {mood === 'happy' || mood === 'dance' ? (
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

            {/* Hidung */}
            <ellipse cx="90" cy="73" rx="6.5" ry="4.5" fill="#1E293B" />

            {/* Mulut */}
            {mood === 'happy' || mood === 'dance' ? (
              <path
                d="M 79 81 Q 90 94 101 81 Z"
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

            {(mood === 'happy' || mood === 'dance') && (
              <path
                d="M 24 44 L 28 52 L 36 53 L 30 59 L 31 67 L 24 63 L 17 67 L 18 59 L 12 53 L 20 52 Z"
                fill="#FACC15"
                stroke="#CA8A04"
                strokeWidth="2"
              />
            )}
          </g>
        </svg>
      </button>

      {showBubble && message && (
        <div
          key={message}
          className="animate-speech-pop ocean-panel relative max-w-xl rounded-[28px] px-5 py-3"
        >
          <div className="flex items-center gap-3">
            <p className="text-lg leading-snug font-extrabold text-sky-950 sm:text-xl lg:text-2xl">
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
