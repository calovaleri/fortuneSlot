/** Gallina cartoonesca lucida — protagonista grande con ombra e piume. */

import { useId } from 'react'

type ChickenProps = {
  hit?: boolean
  win?: boolean
  size?: number
}

export function Chicken({ hit, win, size = 110 }: ChickenProps) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg
      className={`cr-chicken-svg ${hit ? 'is-hit' : ''} ${win ? 'is-win' : ''}`}
      viewBox="8 4 104 124"
      width={size}
      height={size * 1.12}
      aria-hidden
    >
      <defs>
        <radialGradient id={`crBody-${uid}`} cx="38%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#f8fafc" />
          <stop offset="78%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </radialGradient>
        <linearGradient id={`crComb-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fca5a5" />
          <stop offset="40%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
        <linearGradient id={`crBeak-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#c2410c" />
        </linearGradient>
        <linearGradient id={`crWing-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#f1f5f9" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <filter id={`crSoftShadow-${uid}`} x="-40%" y="-20%" width="180%" height="160%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3.5" result="b" />
          <feOffset dy="4" result="o" />
          <feComponentTransfer in="o">
            <feFuncA type="linear" slope="0.3" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Ombra a terra */}
      <ellipse cx="60" cy="122" rx="34" ry="7" fill="#000" opacity="0.32" />

      <g filter={`url(#crSoftShadow-${uid})`}>
        {/* Corpo */}
        <ellipse cx="60" cy="74" rx="34" ry="38" fill={`url(#crBody-${uid})`} />
        <ellipse cx="52" cy="62" rx="14" ry="10" fill="#fff" opacity="0.45" />
        {/* Piume petto */}
        <path d="M46 68 Q60 76 74 68" fill="none" stroke="#94a3b8" strokeWidth="1.4" opacity="0.55" />
        <path d="M44 78 Q60 88 76 78" fill="none" stroke="#94a3b8" strokeWidth="1.3" opacity="0.45" />
        <path d="M46 88 Q60 96 74 88" fill="none" stroke="#64748b" strokeWidth="1.15" opacity="0.4" />
        <path d="M50 72 Q56 78 54 84" fill="none" stroke="#cbd5e1" strokeWidth="0.9" opacity="0.5" />
        <path d="M70 72 Q64 78 66 84" fill="none" stroke="#cbd5e1" strokeWidth="0.9" opacity="0.5" />

        {/* Ali con piume */}
        <g className="cr-wing-l">
          <path
            d="M28 68 C12 72 8 92 24 98 C32 92 36 80 34 70 Z"
            fill={`url(#crWing-${uid})`}
            stroke="#64748b"
            strokeWidth="1.1"
          />
          <path d="M22 78 Q16 86 22 94" fill="none" stroke="#64748b" strokeWidth="0.9" opacity="0.55" />
          <path d="M26 76 Q22 84 26 92" fill="none" stroke="#94a3b8" strokeWidth="0.8" opacity="0.5" />
          <path d="M30 74 Q28 82 30 90" fill="none" stroke="#cbd5e1" strokeWidth="0.7" opacity="0.55" />
        </g>
        <g className="cr-wing-r">
          <path
            d="M92 68 C108 72 112 92 96 98 C88 92 84 80 86 70 Z"
            fill={`url(#crWing-${uid})`}
            stroke="#64748b"
            strokeWidth="1.1"
          />
          <path d="M98 78 Q104 86 98 94" fill="none" stroke="#64748b" strokeWidth="0.9" opacity="0.55" />
          <path d="M94 76 Q98 84 94 92" fill="none" stroke="#94a3b8" strokeWidth="0.8" opacity="0.5" />
          <path d="M90 74 Q92 82 90 90" fill="none" stroke="#cbd5e1" strokeWidth="0.7" opacity="0.55" />
        </g>

        {/* Coda */}
        <path d="M48 104 C40 118 32 124 38 104 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.9" />
        <path d="M60 106 C60 122 52 128 56 106 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.8" />
        <path d="M72 104 C80 118 88 124 82 104 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.9" />

        {/* Collo + testa */}
        <g className="cr-head">
          <ellipse cx="60" cy="42" rx="24" ry="22" fill={`url(#crBody-${uid})`} />
          <ellipse cx="50" cy="34" rx="10" ry="7" fill="#fff" opacity="0.4" />
          <circle cx="42" cy="48" r="6.5" fill="#fda4af" opacity="0.5" />
          <circle cx="78" cy="48" r="6.5" fill="#fda4af" opacity="0.5" />

          {/* Cresta lucida */}
          <path
            d="M44 28 C46 10 56 6 60 20 C64 6 74 10 76 28 C70 22 64 24 60 26 C56 24 50 22 44 28 Z"
            fill={`url(#crComb-${uid})`}
          />
          <path d="M52 16 C54 10 58 10 60 16" fill="#fecaca" opacity="0.65" />
          <path d="M58 14 C62 8 68 10 70 18" fill="#fff" opacity="0.25" />

          {/* Occhi */}
          <ellipse cx="48" cy="40" rx="9" ry="9.5" fill="#fff" stroke="#e2e8f0" strokeWidth="0.6" />
          <ellipse cx="72" cy="40" rx="9" ry="9.5" fill="#fff" stroke="#e2e8f0" strokeWidth="0.6" />
          <circle cx="50" cy="41.5" r="4" fill="#0f172a" />
          <circle cx="74" cy="41.5" r="4" fill="#0f172a" />
          <circle cx="51.6" cy="39.6" r="1.5" fill="#fff" />
          <circle cx="75.6" cy="39.6" r="1.5" fill="#fff" />
          <circle cx="48.8" cy="43" r="0.7" fill="#fff" opacity="0.5" />
          <circle cx="72.8" cy="43" r="0.7" fill="#fff" opacity="0.5" />
          <path d="M40 32 Q48 29 56 32" fill="none" stroke="#475569" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M64 32 Q72 29 80 32" fill="none" stroke="#475569" strokeWidth="1.4" strokeLinecap="round" />

          {/* Becco */}
          <path d="M54 50 L60 62 L66 50 Z" fill={`url(#crBeak-${uid})`} />
          <path d="M56 52 L60 58 L64 52" fill="none" stroke="#9a3412" strokeWidth="0.7" opacity="0.45" />
          <path d="M57 56 C55 62 60 64 63 58 C60 60 58 58 57 56 Z" fill="#ef4444" />
        </g>

        {/* Zampette */}
        <g stroke="#ea580c" strokeWidth="2.6" strokeLinecap="round" fill="none">
          <path d="M48 108 L46 118 M46 118 L40 121 M46 118 L46 124 M46 118 L52 121" />
          <path d="M72 108 L74 118 M74 118 L68 121 M74 118 L74 124 M74 118 L80 121" />
        </g>
      </g>
    </svg>
  )
}
