import React from 'react'
import oceanBgUrl from '../assets/ocean-bg.jpg'

const RISING_BUBBLES = [
  { id: 1, left: '6%', size: 22, duration: '12s', delay: '-2s' },
  { id: 2, left: '14%', size: 14, duration: '9.5s', delay: '-6s' },
  { id: 3, left: '24%', size: 28, duration: '14s', delay: '-9s' },
  { id: 4, left: '37%', size: 12, duration: '10s', delay: '-4s' },
  { id: 5, left: '53%', size: 18, duration: '11.5s', delay: '-7s' },
  { id: 6, left: '68%', size: 24, duration: '13s', delay: '-1s' },
  { id: 7, left: '79%', size: 15, duration: '10.5s', delay: '-5s' },
  { id: 8, left: '91%', size: 26, duration: '15s', delay: '-11s' },
]

export const WorldBackground: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[#1ca8e8]" aria-hidden="true">
      <img
        src={oceanBgUrl}
        alt=""
        className="h-full w-full object-cover object-center select-none"
        draggable={false}
      />

      {/* Cahaya matahari menembus permukaan air */}
      <div
        className="animate-sun-ray absolute inset-x-0 -top-10 h-[55%] bg-gradient-to-b from-cyan-100/30 via-sky-200/10 to-transparent"
        style={{ clipPath: 'polygon(26% 0%, 74% 0%, 92% 100%, 8% 100%)' }}
      />

      {/* Ikan kecil berenang di kejauhan */}
      <div
        className="animate-fish-swim absolute top-[28%] left-0 opacity-35"
        style={{ animationDuration: '32s', animationDelay: '-10s' }}
      >
        <svg viewBox="0 0 80 30" className="h-6 w-16 fill-sky-950/60">
          <path d="M16 15 C24 7 40 7 48 15 C40 23 24 23 16 15 Z M45 15 L58 8 L58 22 Z" />
          <path d="M58 22 C63 18 70 18 74 22 C70 26 63 26 58 22 Z M72 22 L79 18 L79 26 Z" />
        </svg>
      </div>

      {/* Gelembung air naik perlahan */}
      {RISING_BUBBLES.map((b) => (
        <div
          key={b.id}
          className="animate-bubble-rise absolute -bottom-10 rounded-full border-2 border-white/75 bg-white/15 shadow-[inset_0_2px_6px_rgba(255,255,255,0.7)]"
          style={{
            left: b.left,
            width: `${b.size}px`,
            height: `${b.size}px`,
            animationDuration: b.duration,
            animationDelay: b.delay,
          }}
        >
          <span className="absolute top-[18%] left-[22%] h-[28%] w-[28%] rounded-full bg-white/80" />
        </div>
      ))}
    </div>
  )
}
