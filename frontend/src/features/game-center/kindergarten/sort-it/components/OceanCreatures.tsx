/**
 * OceanCreatures.tsx — Kumpulan komponen SVG makhluk laut & rumput laut animasi
 * (Paus, Lumba-lumba, Penyu, Ikan Badut, Blue Tang, Angelfish, Buntal, Ubur-ubur, Kuda Laut, Kepiting, Rumput Laut).
 * Dipakai oleh WorldBackground.tsx; tiap bagian tubuh (ekor, sirip, capit, tentakel) dianimasikan lewat class CSS di sort-it.css.
 */
import React from 'react'

interface CreatureProps {
  className?: string
}

export const WhaleSvg: React.FC<CreatureProps> = ({ className = 'h-16 w-auto' }) => (
  <svg viewBox="0 0 180 140" className={className} aria-hidden="true">
    {/* Semburan air paus yang menyembur ke atas lalu menghilang perlahan */}
    <g className="animate-part-spout">
      <path
        d="M57 38 C53 22 40 16 32 20 C27 22 30 28 36 27 C43 26 49 30 53 38 Z"
        fill="#38bdf8"
        stroke="#0284c7"
        strokeWidth="1.6"
      />
      <path
        d="M59 38 C59 20 53 7 45 9 C39 10 42 18 48 18 C53 18 56 26 57 38 Z"
        fill="#7dd3fc"
        stroke="#0284c7"
        strokeWidth="1.6"
      />
      <path
        d="M61 38 C64 21 76 11 85 15 C90 17 87 24 81 23 C73 22 67 28 63 38 Z"
        fill="#38bdf8"
        stroke="#0284c7"
        strokeWidth="1.6"
      />
      <circle cx="29" cy="31" r="3" fill="#bae6fd" />
      <circle cx="88" cy="27" r="3.2" fill="#bae6fd" />
      <circle cx="62" cy="7" r="2.6" fill="#e0f2fe" />
    </g>

    {/* Sirip belakang di sisi jauh */}
    <path
      d="M84 106 C79 116 70 120 65 117 C62 114 68 106 76 102 Z"
      fill="#1d4ed8"
      stroke="#1e3a8a"
      strokeWidth="2"
    />

    {/* Ekor paus mengayun lembut */}
    <g className="animate-part-tail-l" style={{ transformOrigin: '134px 92px' }}>
      <path
        d="M132 92 C145 86 154 74 150 56 C140 52 132 61 138 72 C143 60 158 51 171 57 C173 72 161 88 134 97 Z"
        fill="#2563eb"
        stroke="#1e3a8a"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </g>

    {/* Badan paus */}
    <path
      d="M18 82 C16 50 42 36 72 40 C98 44 114 68 136 88 C142 93 139 99 131 101 C116 113 84 118 52 114 C28 111 18 98 18 82 Z"
      fill="#2563eb"
      stroke="#1e3a8a"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />

    {/* Perut bergaris lembut */}
    <path
      d="M21 89 C32 82 48 84 62 94 C78 105 94 112 72 115 C46 116 26 107 21 89 Z"
      fill="#e0f2fe"
      stroke="#1e3a8a"
      strokeWidth="2"
    />
    <path d="M31 94 Q40 104 37 111 M42 92 Q52 103 49 113 M54 94 Q63 105 61 114" stroke="#93c5fd" strokeWidth="1.6" fill="none" strokeLinecap="round" />

    {/* Mulut gembira + lidah */}
    <path
      d="M21 84 C32 78 46 80 54 88 C44 96 29 96 21 84 Z"
      fill="#7f1d1d"
      stroke="#1e3a8a"
      strokeWidth="2"
    />
    <path d="M31 92 C36 86 45 86 48 91 C43 95 35 95 31 92 Z" fill="#fb7185" />

    {/* Kilau dahi */}
    <ellipse cx="44" cy="52" rx="11" ry="4" transform="rotate(-14 44 52)" fill="#93c5fd" opacity="0.7" />

    {/* Mata berkedip */}
    <g className="animate-eye-blink">
      <circle cx="67" cy="72" r="9.5" fill="#ffffff" stroke="#1e3a8a" strokeWidth="1.8" />
      <circle cx="66" cy="72" r="6.8" fill="#0f172a" />
      <circle cx="63.5" cy="69.5" r="2.5" fill="#ffffff" />
      <circle cx="69" cy="75" r="1.2" fill="#ffffff" />
    </g>

    {/* Sirip samping mendayung */}
    <g className="animate-part-flipper" style={{ transformOrigin: '92px 98px' }}>
      <path
        d="M88 94 C98 103 114 115 119 124 C112 128 97 120 84 103 Z"
        fill="#3b82f6"
        stroke="#1e3a8a"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </g>
  </svg>
)

export const DolphinSvg: React.FC<CreatureProps> = ({ className = 'h-14 w-auto' }) => (
  <svg viewBox="0 0 165 125" className={className} aria-hidden="true">
    {/* Sirip punggung */}
    <path
      d="M66 34 C66 15 84 10 96 28 Z"
      fill="#0ea5e9"
      stroke="#0369a1"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />

    {/* Ekor mengayun */}
    <g className="animate-part-tail-r" style={{ transformOrigin: '34px 72px' }}>
      <path
        d="M36 70 C24 66 14 58 7 63 C11 72 19 76 26 78 C17 88 12 102 18 112 C28 106 34 92 38 76 Z"
        fill="#0284c7"
        stroke="#0369a1"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </g>

    {/* Sirip jauh */}
    <path
      d="M114 78 C122 86 122 96 114 101 C108 97 107 86 109 78 Z"
      fill="#0284c7"
      stroke="#0369a1"
      strokeWidth="2"
    />

    {/* Badan lumba-lumba (hadap kanan) */}
    <path
      d="M32 72 C42 40 72 24 106 28 C126 31 138 44 140 53 C149 53 156 59 152 66 C147 72 135 72 126 71 C116 88 94 94 70 86 C54 80 42 78 32 72 Z"
      fill="#38bdf8"
      stroke="#0369a1"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />

    {/* Perut putih-biru muda */}
    <path
      d="M52 78 C72 88 104 89 124 72 C133 72 142 70 146 66 C133 65 125 60 118 58 C108 66 96 78 52 78 Z"
      fill="#e0f2fe"
    />

    {/* Mulut tersenyum */}
    <path
      d="M118 62 C128 63 137 64 142 66 C137 74 125 75 118 62 Z"
      fill="#881337"
      stroke="#0369a1"
      strokeWidth="1.8"
    />
    <path d="M124 68 C129 66 135 67 137 70 C133 73 127 72 124 68 Z" fill="#fb7185" />

    {/* Mata berkedip */}
    <g className="animate-eye-blink">
      <circle cx="114" cy="49" r="8" fill="#ffffff" stroke="#0369a1" strokeWidth="1.6" />
      <circle cx="115.5" cy="49" r="5.6" fill="#0f172a" />
      <circle cx="113.5" cy="46.8" r="2.1" fill="#ffffff" />
    </g>

    {/* Sirip samping bergerak */}
    <g className="animate-part-fin" style={{ transformOrigin: '88px 72px' }}>
      <path
        d="M84 68 C94 78 96 93 84 103 C74 100 72 86 78 71 Z"
        fill="#0ea5e9"
        stroke="#0369a1"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </g>
  </svg>
)

export const TurtleSvg: React.FC<CreatureProps> = ({ className = 'h-14 w-auto' }) => (
  <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
    {/* Sirip belakang mendayung bergantian */}
    <g className="animate-part-flipper-back" style={{ transformOrigin: '108px 86px' }}>
      <path
        d="M106 82 C122 86 138 98 142 108 C134 113 116 105 102 91 Z"
        fill="#4ade80"
        stroke="#166534"
        strokeWidth="2.2"
      />
    </g>

    {/* Sirip depan sisi jauh */}
    <g className="animate-part-flipper-back" style={{ transformOrigin: '42px 72px', animationDelay: '-0.75s' }}>
      <path
        d="M44 68 C26 70 12 80 10 89 C18 93 36 86 48 74 Z"
        fill="#22c55e"
        stroke="#166534"
        strokeWidth="2.2"
      />
    </g>

    {/* Tempurung coklat bercorak heksagon */}
    <path
      d="M52 68 C54 36 84 26 114 34 C138 40 148 58 144 74 C122 82 78 82 52 68 Z"
      fill="#d97706"
      stroke="#78350f"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <polygon points="94,38 112,44 108,60 88,60 82,45" fill="#b45309" stroke="#f59e0b" strokeWidth="1.6" />
    <polygon points="118,46 134,53 130,66 112,62" fill="#b45309" stroke="#f59e0b" strokeWidth="1.5" />
    <path d="M53 69 C76 80 120 80 144 73 C140 82 122 88 94 86 C72 85 57 78 53 69 Z" fill="#fef08a" stroke="#78350f" strokeWidth="2" />

    {/* Kepala hijau lucu (hadap kiri) */}
    <circle cx="44" cy="40" r="24" fill="#4ade80" stroke="#166534" strokeWidth="2.4" />
    <path d="M26 49 Q34 56 44 50" stroke="#166534" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M30 51 C33 57 40 57 42 52 Z" fill="#fb7185" />
    <circle cx="30" cy="36" r="1.4" fill="#166534" />

    {/* Mata berkedip */}
    <g className="animate-eye-blink">
      <circle cx="44" cy="37" r="8.2" fill="#ffffff" stroke="#166534" strokeWidth="1.6" />
      <circle cx="42.5" cy="37" r="5.6" fill="#0f172a" />
      <circle cx="44" cy="34.8" r="2.1" fill="#ffffff" />
    </g>

    {/* Sirip depan dekat mendayung */}
    <g className="animate-part-flipper" style={{ transformOrigin: '62px 72px' }}>
      <path
        d="M58 68 C68 78 82 96 82 110 C72 114 58 101 52 76 Z"
        fill="#4ade80"
        stroke="#166534"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <circle cx="67" cy="91" r="2.8" fill="#22c55e" />
      <circle cx="74" cy="100" r="2.2" fill="#22c55e" />
    </g>
  </svg>
)

export const ClownfishSvg: React.FC<CreatureProps> = ({ className = 'h-11 w-auto' }) => (
  <svg viewBox="0 0 130 92" className={className} aria-hidden="true">
    {/* Ekor mengibas (hadap kanan) */}
    <g className="animate-part-tail-r" style={{ transformOrigin: '34px 48px' }}>
      <path
        d="M36 48 L12 29 C8 40 8 56 12 67 Z"
        fill="#f97316"
        stroke="#7c2d12"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M13 33 C10 42 10 54 13 63" stroke="#1e293b" strokeWidth="2.6" fill="none" />
    </g>

    {/* Sirip punggung & bawah */}
    <path d="M46 26 C55 8 76 8 84 24 Z" fill="#ea580c" stroke="#7c2d12" strokeWidth="2.2" />
    <path d="M50 68 C58 80 72 80 78 68 Z" fill="#ea580c" stroke="#7c2d12" strokeWidth="2" />

    {/* Badan oranye */}
    <ellipse cx="72" cy="48" rx="41" ry="26" fill="#fb923c" stroke="#7c2d12" strokeWidth="2.4" />

    {/* Garis putih khas ikan badut */}
    <path d="M51 24 C46 38 46 58 51 72 C57 73 61 73 63 72 C58 58 58 38 63 24 Z" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
    <path d="M84 24 C79 38 79 58 84 72 C90 71 93 70 94 69 C90 56 90 40 94 27 Z" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />

    {/* Mata berkedip & senyum di kanan */}
    <g className="animate-eye-blink">
      <circle cx="99" cy="42" r="6.8" fill="#ffffff" stroke="#7c2d12" strokeWidth="1.5" />
      <circle cx="100.5" cy="42" r="4.6" fill="#0f172a" />
      <circle cx="99" cy="40" r="1.8" fill="#ffffff" />
    </g>
    <path d="M98 54 Q105 58 110 53" stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />

    {/* Sirip samping mengepak */}
    <g className="animate-part-fin" style={{ transformOrigin: '72px 54px' }}>
      <path
        d="M72 52 C60 52 54 63 61 70 C68 72 77 65 77 56 Z"
        fill="#fdba74"
        stroke="#1e293b"
        strokeWidth="2.2"
      />
    </g>
  </svg>
)

export const BlueTangSvg: React.FC<CreatureProps> = ({ className = 'h-10 w-auto' }) => (
  <svg viewBox="0 0 120 90" className={className} aria-hidden="true">
    {/* Ekor kuning mengibas (hadap kiri) */}
    <g className="animate-part-tail-l" style={{ transformOrigin: '90px 46px' }}>
      <path
        d="M88 46 L111 28 L107 46 L111 64 Z"
        fill="#facc15"
        stroke="#0c4a6e"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </g>

    {/* Badan biru */}
    <path
      d="M16 46 C22 20 50 12 78 24 C90 30 94 40 94 46 C94 52 90 62 78 68 C50 80 22 72 16 46 Z"
      fill="#2563eb"
      stroke="#0c4a6e"
      strokeWidth="2.4"
    />

    {/* Pola hitam Blue Tang */}
    <path
      d="M36 27 C54 20 74 25 84 44 C70 39 54 39 40 48 C34 42 33 34 36 27 Z"
      fill="#0f172a"
    />

    {/* Mata berkedip & senyum di kiri */}
    <g className="animate-eye-blink">
      <circle cx="30" cy="40" r="6.4" fill="#ffffff" stroke="#0c4a6e" strokeWidth="1.5" />
      <circle cx="28.6" cy="40" r="4.3" fill="#0f172a" />
      <circle cx="30" cy="38.2" r="1.7" fill="#ffffff" />
    </g>
    <path d="M19 50 Q24 55 29 51" stroke="#0c4a6e" strokeWidth="2" fill="none" strokeLinecap="round" />

    {/* Sirip samping kuning */}
    <g className="animate-part-fin" style={{ transformOrigin: '52px 52px' }}>
      <path
        d="M50 48 C62 46 71 54 66 64 C58 66 49 60 50 48 Z"
        fill="#facc15"
        stroke="#0c4a6e"
        strokeWidth="2"
      />
    </g>
  </svg>
)

export const AngelfishSvg: React.FC<CreatureProps> = ({ className = 'h-11 w-auto' }) => (
  <svg viewBox="0 0 125 96" className={className} aria-hidden="true">
    {/* Ekor kuning (hadap kanan) */}
    <g className="animate-part-tail-r" style={{ transformOrigin: '32px 48px' }}>
      <path
        d="M34 48 L12 31 L16 48 L12 65 Z"
        fill="#facc15"
        stroke="#0369a1"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </g>

    {/* Badan kuning berujung lancip */}
    <path
      d="M30 48 C34 18 62 12 88 26 C103 35 110 44 110 48 C110 53 103 63 88 72 C62 84 34 78 30 48 Z"
      fill="#fde047"
      stroke="#0369a1"
      strokeWidth="2.4"
    />

    {/* Garis-garis biru melengkung */}
    <path d="M46 24 C42 40 42 56 46 72" stroke="#0284c7" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M64 19 C60 39 60 59 64 77" stroke="#0284c7" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M81 23 C78 38 78 58 81 73" stroke="#0284c7" strokeWidth="5.5" fill="none" strokeLinecap="round" />

    {/* Mata berkedip & senyum di kanan */}
    <g className="animate-eye-blink">
      <circle cx="94" cy="43" r="6.2" fill="#ffffff" stroke="#0369a1" strokeWidth="1.5" />
      <circle cx="95.5" cy="43" r="4.2" fill="#0f172a" />
      <circle cx="94" cy="41" r="1.7" fill="#ffffff" />
    </g>
    <path d="M96 54 Q102 58 106 53" stroke="#0369a1" strokeWidth="2" fill="none" strokeLinecap="round" />

    {/* Sirip samping mengepak */}
    <g className="animate-part-fin" style={{ transformOrigin: '72px 54px' }}>
      <path
        d="M72 51 C61 51 56 62 63 68 C70 69 77 62 72 51 Z"
        fill="#38bdf8"
        stroke="#0369a1"
        strokeWidth="1.8"
      />
    </g>
  </svg>
)

export const YellowfishSvg: React.FC<CreatureProps> = ({ className = 'h-10 w-auto' }) => (
  <svg viewBox="0 0 124 88" className={className} aria-hidden="true">
    {/* Ekor mengibas (hadap kiri) */}
    <g className="animate-part-tail-l" style={{ transformOrigin: '92px 44px' }}>
      <path
        d="M90 44 L114 26 L109 44 L114 62 Z"
        fill="#facc15"
        stroke="#a16207"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </g>

    {/* Sirip atas & bawah */}
    <path d="M46 21 C54 9 72 11 78 24 Z" fill="#eab308" stroke="#a16207" strokeWidth="2" />
    <path d="M52 67 C59 77 71 77 75 66 Z" fill="#eab308" stroke="#a16207" strokeWidth="2" />

    {/* Badan kuning emas */}
    <ellipse cx="56" cy="44" rx="39" ry="24" fill="#fde047" stroke="#a16207" strokeWidth="2.4" />
    <path d="M52 22 Q56 44 52 66 M68 23 Q72 44 68 65" stroke="#f59e0b" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.6" />

    {/* Mata berkedip & mulut di kiri */}
    <g className="animate-eye-blink">
      <circle cx="32" cy="39" r="6.2" fill="#ffffff" stroke="#a16207" strokeWidth="1.5" />
      <circle cx="30.6" cy="39" r="4.2" fill="#0f172a" />
      <circle cx="32" cy="37" r="1.6" fill="#ffffff" />
    </g>
    <path d="M20 48 Q25 53 31 49" stroke="#a16207" strokeWidth="2" fill="none" strokeLinecap="round" />

    {/* Sirip samping mengepak */}
    <g className="animate-part-fin" style={{ transformOrigin: '54px 48px' }}>
      <path
        d="M52 46 C64 45 71 53 66 61 C59 63 51 56 52 46 Z"
        fill="#facc15"
        stroke="#a16207"
        strokeWidth="1.9"
      />
    </g>
  </svg>
)

export const PinkfishSvg: React.FC<CreatureProps> = ({ className = 'h-9 w-auto' }) => (
  <svg viewBox="0 0 120 88" className={className} aria-hidden="true">
    {/* Ekor mengibas (hadap kiri) */}
    <g className="animate-part-tail-l" style={{ transformOrigin: '90px 44px' }}>
      <path
        d="M88 44 L112 27 L107 44 L112 61 Z"
        fill="#ec4899"
        stroke="#9d174d"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </g>

    <path d="M46 21 C56 10 73 12 79 25 Z" fill="#db2777" stroke="#9d174d" strokeWidth="2" />

    {/* Badan pink bergaris putih */}
    <ellipse cx="55" cy="44" rx="38" ry="24" fill="#f472b6" stroke="#9d174d" strokeWidth="2.4" />
    <path d="M51 22 C49 36 49 52 51 66 M66 23 C64 37 64 52 66 65" stroke="#fce7f3" strokeWidth="4.5" fill="none" strokeLinecap="round" />

    <g className="animate-eye-blink">
      <circle cx="31" cy="39" r="6" fill="#ffffff" stroke="#9d174d" strokeWidth="1.5" />
      <circle cx="29.6" cy="39" r="4" fill="#0f172a" />
      <circle cx="31" cy="37.2" r="1.5" fill="#ffffff" />
    </g>
    <path d="M20 48 Q25 53 31 49" stroke="#9d174d" strokeWidth="2" fill="none" strokeLinecap="round" />

    <g className="animate-part-fin" style={{ transformOrigin: '54px 48px' }}>
      <path
        d="M52 46 C63 45 69 53 65 61 C58 62 50 56 52 46 Z"
        fill="#fbcfe8"
        stroke="#9d174d"
        strokeWidth="1.8"
      />
    </g>
  </svg>
)

export const PufferfishSvg: React.FC<CreatureProps> = ({ className = 'h-11 w-auto' }) => (
  <svg viewBox="0 0 126 108" className={className} aria-hidden="true">
    {/* Ekor kecil cepat mengibas (hadap kiri) */}
    <g className="animate-part-tail-l" style={{ transformOrigin: '96px 54px' }}>
      <path
        d="M95 54 L117 41 L114 54 L117 67 Z"
        fill="#fbbf24"
        stroke="#92400e"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
    </g>

    {/* Duri-duri lucu mengelilingi badan */}
    <polygon points="56,14 61,23 51,23" fill="#fde68a" stroke="#b45309" strokeWidth="1.4" />
    <polygon points="78,19 77,29 69,24" fill="#fde68a" stroke="#b45309" strokeWidth="1.4" />
    <polygon points="34,20 41,28 31,30" fill="#fde68a" stroke="#b45309" strokeWidth="1.4" />
    <polygon points="56,94 61,85 51,85" fill="#fde68a" stroke="#b45309" strokeWidth="1.4" />
    <polygon points="79,88 77,78 69,84" fill="#fde68a" stroke="#b45309" strokeWidth="1.4" />
    <polygon points="34,88 41,80 31,78" fill="#fde68a" stroke="#b45309" strokeWidth="1.4" />

    {/* Badan bulat */}
    <circle cx="56" cy="54" r="36" fill="#fcd34d" stroke="#92400e" strokeWidth="2.4" />
    <path d="M24 64 C32 82 68 88 86 68 C70 64 42 64 24 64 Z" fill="#fef9c3" />
    <circle cx="70" cy="39" r="3.4" fill="#f59e0b" opacity="0.7" />
    <circle cx="78" cy="52" r="2.6" fill="#f59e0b" opacity="0.7" />

    {/* Mata kiri & kanan + mulut 'o' */}
    <g className="animate-eye-blink">
      <circle cx="34" cy="48" r="6.4" fill="#ffffff" stroke="#78350f" strokeWidth="1.5" />
      <circle cx="32.5" cy="48" r="4.3" fill="#0f172a" />
      <circle cx="34" cy="46" r="1.7" fill="#ffffff" />

      <circle cx="54" cy="48" r="7" fill="#ffffff" stroke="#78350f" strokeWidth="1.5" />
      <circle cx="52.5" cy="48" r="4.6" fill="#0f172a" />
      <circle cx="54.2" cy="45.8" r="1.8" fill="#ffffff" />
    </g>
    <ellipse cx="42" cy="60" rx="4.2" ry="5" fill="#fb7185" stroke="#92400e" strokeWidth="1.6" />

    {/* Sirip samping kecil mengepak cepat */}
    <g className="animate-part-fin-fast" style={{ transformOrigin: '68px 57px' }}>
      <path
        d="M66 55 C77 51 82 59 77 65 C71 67 65 62 66 55 Z"
        fill="#fde68a"
        stroke="#92400e"
        strokeWidth="1.8"
      />
    </g>
  </svg>
)

export const JellyfishSvg: React.FC<CreatureProps> = ({ className = 'h-16 w-auto' }) => (
  <svg viewBox="0 0 110 140" className={className} aria-hidden="true">
    {/* 4 Tentakel melambai bebas masing-masing */}
    <g className="animate-part-tentacle" style={{ transformOrigin: '31px 58px' }}>
      <path d="M31 58 Q23 82 32 102 Q38 116 29 130" stroke="#c084fc" strokeWidth="4.5" fill="none" strokeLinecap="round" />
    </g>
    <g className="animate-part-tentacle" style={{ transformOrigin: '46px 60px', animationDelay: '-0.6s' }}>
      <path d="M46 60 Q52 84 44 106 Q40 120 47 134" stroke="#e879f9" strokeWidth="4.8" fill="none" strokeLinecap="round" />
    </g>
    <g className="animate-part-tentacle" style={{ transformOrigin: '64px 60px', animationDelay: '-1.2s' }}>
      <path d="M64 60 Q58 84 66 106 Q70 120 63 134" stroke="#e879f9" strokeWidth="4.8" fill="none" strokeLinecap="round" />
    </g>
    <g className="animate-part-tentacle" style={{ transformOrigin: '79px 58px', animationDelay: '-1.7s' }}>
      <path d="M79 58 Q87 82 78 102 Q72 116 81 130" stroke="#c084fc" strokeWidth="4.5" fill="none" strokeLinecap="round" />
    </g>

    {/* Payung ubur-ubur bening berkilau */}
    <path
      d="M15 58 C15 16 95 16 95 58 C84 65 73 57 62 62 C52 67 40 57 30 62 C21 65 16 61 15 58 Z"
      fill="#e879f9"
      fillOpacity="0.82"
      stroke="#a21caf"
      strokeWidth="2.4"
    />
    <ellipse cx="38" cy="30" rx="11" ry="5.5" transform="rotate(-22 38 30)" fill="#ffffff" opacity="0.6" />
    <circle cx="72" cy="28" r="3" fill="#ffffff" opacity="0.5" />

    {/* Mata berkedip & senyum manis */}
    <g className="animate-eye-blink">
      <circle cx="43" cy="46" r="5" fill="#0f172a" />
      <circle cx="41.5" cy="44" r="1.8" fill="#ffffff" />
      <circle cx="67" cy="46" r="5" fill="#0f172a" />
      <circle cx="65.5" cy="44" r="1.8" fill="#ffffff" />
    </g>
    <ellipse cx="35" cy="51" rx="4" ry="2.4" fill="#f472b6" opacity="0.8" />
    <ellipse cx="75" cy="51" rx="4" ry="2.4" fill="#f472b6" opacity="0.8" />
    <path d="M51 50 Q55 55 59 50" stroke="#701a75" strokeWidth="2" fill="none" strokeLinecap="round" />
  </svg>
)

export const SeahorseSvg: React.FC<CreatureProps> = ({ className = 'h-14 w-auto' }) => (
  <svg viewBox="0 0 88 140" className={className} aria-hidden="true">
    {/* Sirip punggung bergetar cepat seperti kuda laut asli */}
    <g className="animate-part-fin-fast" style={{ transformOrigin: '54px 66px' }}>
      <path
        d="M53 56 L72 60 L69 75 L52 72 Z"
        fill="#fde047"
        stroke="#9a3412"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </g>

    {/* Mahkota */}
    <path d="M36 18 L40 8 L46 15 L52 9 L53 19 Z" fill="#fde047" stroke="#9a3412" strokeWidth="1.8" />

    {/* Badan kuda laut kurva S */}
    <path
      d="M36 18 C48 14 58 22 57 35 C56 44 63 54 61 68 C58 84 43 92 40 104 C38 114 46 118 52 114 C56 110 51 104 47 107 C45 103 55 100 59 109 C63 119 52 130 39 126 C27 123 25 107 32 95 C37 84 28 72 28 56 C28 48 33 41 31 35 L15 34 C13 30 16 26 24 27 C29 22 32 19 36 18 Z"
      fill="#fb923c"
      stroke="#9a3412"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />

    {/* Perut bergaris kuning */}
    <path d="M32 56 Q37 64 36 74 Q35 82 32 88" stroke="#fde68a" strokeWidth="3.5" fill="none" strokeLinecap="round" />

    {/* Mata berkedip */}
    <g className="animate-eye-blink">
      <circle cx="38" cy="27" r="5" fill="#ffffff" stroke="#9a3412" strokeWidth="1.4" />
      <circle cx="37" cy="27" r="3.4" fill="#0f172a" />
      <circle cx="38.2" cy="25.5" r="1.2" fill="#ffffff" />
    </g>
  </svg>
)

export const CrabSvg: React.FC<CreatureProps> = ({ className = 'h-11 w-auto' }) => (
  <svg viewBox="0 0 150 120" className={className} aria-hidden="true">
    {/* Kaki-kaki berjalan bergantian */}
    <g className="animate-part-leg" style={{ transformOrigin: '42px 86px' }}>
      <path d="M44 84 Q24 88 18 104" stroke="#dc2626" strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
    <g className="animate-part-leg" style={{ transformOrigin: '48px 92px', animationDelay: '-0.27s' }}>
      <path d="M48 90 Q28 98 28 112" stroke="#b91c1c" strokeWidth="5.5" fill="none" strokeLinecap="round" />
    </g>
    <g className="animate-part-leg" style={{ transformOrigin: '55px 96px' }}>
      <path d="M55 95 Q42 104 44 114" stroke="#dc2626" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>

    <g className="animate-part-leg" style={{ transformOrigin: '108px 86px', animationDelay: '-0.27s' }}>
      <path d="M106 84 Q126 88 132 104" stroke="#dc2626" strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
    <g className="animate-part-leg" style={{ transformOrigin: '102px 92px' }}>
      <path d="M102 90 Q122 98 122 112" stroke="#b91c1c" strokeWidth="5.5" fill="none" strokeLinecap="round" />
    </g>
    <g className="animate-part-leg" style={{ transformOrigin: '95px 96px', animationDelay: '-0.27s' }}>
      <path d="M95 95 Q108 104 106 114" stroke="#dc2626" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>

    {/* Capit kiri & kanan membuka-menutup */}
    <g className="animate-part-claw-l">
      <path d="M36 68 Q22 58 24 44" stroke="#dc2626" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M10 30 C8 16 26 12 31 27 L24 31 L34 29 C38 42 22 50 10 30 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.2" strokeLinejoin="round" />
    </g>
    <g className="animate-part-claw-r">
      <path d="M114 68 Q128 58 126 44" stroke="#dc2626" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M140 30 C142 16 124 12 119 27 L126 31 L116 29 C112 42 128 50 140 30 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.2" strokeLinejoin="round" />
    </g>

    {/* Tangkai mata */}
    <line x1="60" y1="52" x2="57" y2="34" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" />
    <line x1="90" y1="52" x2="93" y2="34" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" />

    {/* Cangkang kepiting */}
    <ellipse cx="75" cy="76" rx="40" ry="26" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.4" />
    <ellipse cx="75" cy="84" rx="28" ry="15" fill="#fca5a5" opacity="0.4" />

    {/* Mata berkedip & mulut gembira */}
    <g className="animate-eye-blink">
      <circle cx="57" cy="30" r="8" fill="#ffffff" stroke="#7f1d1d" strokeWidth="1.8" />
      <circle cx="57.5" cy="30" r="4.8" fill="#0f172a" />
      <circle cx="56" cy="28" r="1.8" fill="#ffffff" />

      <circle cx="93" cy="30" r="8" fill="#ffffff" stroke="#7f1d1d" strokeWidth="1.8" />
      <circle cx="92.5" cy="30" r="4.8" fill="#0f172a" />
      <circle cx="91" cy="28" r="1.8" fill="#ffffff" />
    </g>
    <path d="M62 72 Q75 84 88 72 Z" fill="#7f1d1d" />
    <path d="M68 78 Q75 74 82 78 Q75 82 68 78 Z" fill="#fb7185" />
  </svg>
)

export const SeaweedSvg: React.FC<CreatureProps> = ({ className = 'h-28 w-auto' }) => (
  <svg viewBox="0 0 110 165" className={className} aria-hidden="true">
    {/* Helai rumput laut masing-masing melambai mandiri */}
    <g className="animate-part-leaf" style={{ animationDuration: '4.1s', animationDelay: '-0.8s' }}>
      <path
        d="M35 144 C20 114 26 88 16 58 C12 46 18 36 22 44 C30 72 34 102 44 142 Z"
        fill="#16a34a"
        stroke="#14532d"
        strokeWidth="2"
      />
    </g>
    <g className="animate-part-leaf" style={{ animationDuration: '3.7s', animationDelay: '-2.1s' }}>
      <path
        d="M46 144 C38 112 52 80 39 42 C36 31 44 20 48 28 C58 64 52 104 56 144 Z"
        fill="#22c55e"
        stroke="#14532d"
        strokeWidth="2"
      />
    </g>
    <g className="animate-part-leaf" style={{ animationDuration: '4.4s', animationDelay: '-1.3s' }}>
      <path
        d="M55 144 C53 102 68 68 58 22 C56 10 64 4 68 14 C78 56 64 102 66 144 Z"
        fill="#4ade80"
        stroke="#14532d"
        strokeWidth="2"
      />
    </g>
    <g className="animate-part-leaf" style={{ animationDuration: '3.9s', animationDelay: '-2.9s' }}>
      <path
        d="M64 144 C70 108 88 78 81 36 C79 25 87 19 90 28 C96 68 78 108 74 144 Z"
        fill="#22c55e"
        stroke="#14532d"
        strokeWidth="2"
      />
    </g>
    <g className="animate-part-leaf" style={{ animationDuration: '4.6s', animationDelay: '-0.3s' }}>
      <path
        d="M72 144 C86 116 98 92 96 62 C95 52 102 48 104 57 C106 90 92 118 82 144 Z"
        fill="#16a34a"
        stroke="#14532d"
        strokeWidth="2"
      />
    </g>

    {/* Batu karang dasar tetap diam menempel di pasir */}
    <ellipse cx="32" cy="147" rx="22" ry="12" fill="#64748b" stroke="#334155" strokeWidth="2.2" />
    <ellipse cx="80" cy="147" rx="22" ry="12" fill="#64748b" stroke="#334155" strokeWidth="2.2" />
    <ellipse cx="56" cy="151" rx="26" ry="13" fill="#94a3b8" stroke="#334155" strokeWidth="2.2" />
  </svg>
)
