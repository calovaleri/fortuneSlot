/** Gallina cartoonesca 3D — gradienti luce/ombra, ombra soft, volume. */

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
      viewBox="4 0 112 136"
      width={size}
      height={size * 1.18}
      overflow="visible"
      aria-hidden
    >
      <defs>
        {/* Corpo: luce in alto-sinistra, ombra in basso */}
        <radialGradient id={`crBody-${uid}`} cx="36%" cy="24%" r="78%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="28%" stopColor="#f8fafc" />
          <stop offset="58%" stopColor="#e2e8f0" />
          <stop offset="82%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#64748b" />
        </radialGradient>
        <linearGradient id={`crBodyShade-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="55%" stopColor="#fff" stopOpacity="0" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={`crComb-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fecaca" />
          <stop offset="25%" stopColor="#f87171" />
          <stop offset="55%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id={`crBeak-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="40%" stopColor="#fbbf24" />
          <stop offset="75%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#9a3412" />
        </linearGradient>
        <linearGradient id={`crWing-${uid}`} x1="0.2" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#f1f5f9" />
          <stop offset="75%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id={`crLeg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdba74" />
          <stop offset="55%" stopColor="#ea580c" />
          <stop offset="100%" stopColor="#9a3412" />
        </linearGradient>
        <filter id={`crSoftShadow-${uid}`} x="-50%" y="-30%" width="200%" height="180%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="4.2" result="b" />
          <feOffset dy="5" result="o" />
          <feComponentTransfer in="o" result="shadow">
            <feFuncA type="linear" slope="0.38" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`crGroundBlur-${uid}`} x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3.2" />
        </filter>
      </defs>

      {/* Ombra a terra — ellisse sfocata (spazio sotto per non clippare il blur) */}
      <ellipse
        cx="60"
        cy="126"
        rx="38"
        ry="9"
        fill="#000"
        opacity="0.42"
        filter={`url(#crGroundBlur-${uid})`}
      />

      <g filter={`url(#crSoftShadow-${uid})`}>
        {/* Corpo con volume */}
        <ellipse cx="60" cy="74" rx="34" ry="38" fill={`url(#crBody-${uid})`} />
        <ellipse cx="60" cy="74" rx="34" ry="38" fill={`url(#crBodyShade-${uid})`} />
        {/* Specular highlight */}
        <ellipse cx="48" cy="58" rx="16" ry="12" fill="#fff" opacity="0.55" />
        <ellipse cx="44" cy="54" rx="7" ry="4" fill="#fff" opacity="0.35" />
        {/* Piume petto con profondità */}
        <path d="M46 68 Q60 76 74 68" fill="none" stroke="#64748b" strokeWidth="1.5" opacity="0.55" />
        <path d="M44 78 Q60 88 76 78" fill="none" stroke="#475569" strokeWidth="1.4" opacity="0.5" />
        <path d="M46 88 Q60 96 74 88" fill="none" stroke="#334155" strokeWidth="1.2" opacity="0.45" />
        <path d="M50 72 Q56 78 54 84" fill="none" stroke="#cbd5e1" strokeWidth="1" opacity="0.55" />
        <path d="M70 72 Q64 78 66 84" fill="none" stroke="#cbd5e1" strokeWidth="1" opacity="0.55" />

        {/* Ali con piume volume */}
        <g className="cr-wing-l">
          <path
            d="M28 68 C12 72 8 92 24 98 C32 92 36 80 34 70 Z"
            fill={`url(#crWing-${uid})`}
            stroke="#475569"
            strokeWidth="1.2"
          />
          <path d="M24 72 C18 76 16 88 24 94" fill="none" stroke="#fff" strokeWidth="1.4" opacity="0.35" />
          <path d="M22 78 Q16 86 22 94" fill="none" stroke="#334155" strokeWidth="1" opacity="0.6" />
          <path d="M26 76 Q22 84 26 92" fill="none" stroke="#64748b" strokeWidth="0.9" opacity="0.55" />
          <path d="M30 74 Q28 82 30 90" fill="none" stroke="#94a3b8" strokeWidth="0.8" opacity="0.6" />
        </g>
        <g className="cr-wing-r">
          <path
            d="M92 68 C108 72 112 92 96 98 C88 92 84 80 86 70 Z"
            fill={`url(#crWing-${uid})`}
            stroke="#475569"
            strokeWidth="1.2"
          />
          <path d="M96 72 C102 76 104 88 96 94" fill="none" stroke="#fff" strokeWidth="1.4" opacity="0.35" />
          <path d="M98 78 Q104 86 98 94" fill="none" stroke="#334155" strokeWidth="1" opacity="0.6" />
          <path d="M94 76 Q98 84 94 92" fill="none" stroke="#64748b" strokeWidth="0.9" opacity="0.55" />
          <path d="M90 74 Q92 82 90 90" fill="none" stroke="#94a3b8" strokeWidth="0.8" opacity="0.6" />
        </g>

        {/* Coda con gradienti */}
        <path d="M48 104 C40 118 32 124 38 104 Z" fill={`url(#crBody-${uid})`} stroke="#64748b" strokeWidth="0.9" />
        <path d="M60 106 C60 122 52 128 56 106 Z" fill="#94a3b8" stroke="#475569" strokeWidth="0.8" />
        <path d="M72 104 C80 118 88 124 82 104 Z" fill={`url(#crBody-${uid})`} stroke="#64748b" strokeWidth="0.9" />
        <ellipse cx="44" cy="108" rx="3" ry="5" fill="#fff" opacity="0.3" />

        {/* Collo + testa */}
        <g className="cr-head">
          <ellipse cx="60" cy="42" rx="24" ry="22" fill={`url(#crBody-${uid})`} />
          <ellipse cx="60" cy="42" rx="24" ry="22" fill={`url(#crBodyShade-${uid})`} />
          <ellipse cx="48" cy="32" rx="12" ry="8" fill="#fff" opacity="0.5" />
          {/* Guance */}
          <circle cx="42" cy="48" r="6.5" fill="#fda4af" opacity="0.55" />
          <circle cx="78" cy="48" r="6.5" fill="#fda4af" opacity="0.55" />
          <circle cx="40" cy="46" r="2.5" fill="#fff" opacity="0.25" />

          {/* Cresta lucida 3D */}
          <path
            d="M44 28 C46 10 56 6 60 20 C64 6 74 10 76 28 C70 22 64 24 60 26 C56 24 50 22 44 28 Z"
            fill={`url(#crComb-${uid})`}
          />
          <path d="M52 16 C54 9 58 9 60 16" fill="#fecaca" opacity="0.75" />
          <path d="M58 13 C62 7 68 9 70 17" fill="#fff" opacity="0.35" />
          <path d="M48 22 C50 18 54 18 56 22" fill="#fff" opacity="0.2" />

          {/* Occhi grandi espressivi */}
          <ellipse cx="48" cy="40" rx="9.5" ry="10" fill="#fff" stroke="#cbd5e1" strokeWidth="0.7" />
          <ellipse cx="72" cy="40" rx="9.5" ry="10" fill="#fff" stroke="#cbd5e1" strokeWidth="0.7" />
          {/* Ombra sotto occhio */}
          <ellipse cx="48" cy="46" rx="6" ry="2" fill="#94a3b8" opacity="0.25" />
          <ellipse cx="72" cy="46" rx="6" ry="2" fill="#94a3b8" opacity="0.25" />
          <circle cx="50" cy="41.5" r="4.2" fill="#0f172a" />
          <circle cx="74" cy="41.5" r="4.2" fill="#0f172a" />
          <circle cx="51.8" cy="39.4" r="1.7" fill="#fff" />
          <circle cx="75.8" cy="39.4" r="1.7" fill="#fff" />
          <circle cx="48.6" cy="43.2" r="0.8" fill="#fff" opacity="0.55" />
          <circle cx="72.6" cy="43.2" r="0.8" fill="#fff" opacity="0.55" />
          <path d="M40 32 Q48 28.5 56 32" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M64 32 Q72 28.5 80 32" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />

          {/* Becco con volume */}
          <path d="M54 50 L60 62 L66 50 Z" fill={`url(#crBeak-${uid})`} />
          <path d="M56 51.5 L60 58 L64 51.5" fill="none" stroke="#9a3412" strokeWidth="0.75" opacity="0.5" />
          <path d="M57 52 L60 54.5 L63 52" fill="#fef3c7" opacity="0.55" />
          <path d="M57 56 C55 62 60 64 63 58 C60 60 58 58 57 56 Z" fill="#ef4444" />
          <ellipse cx="59" cy="58" rx="1.5" ry="1" fill="#fecaca" opacity="0.5" />
        </g>

        {/* Zampette arancioni con gradiente */}
        <g stroke={`url(#crLeg-${uid})`} strokeWidth="2.8" strokeLinecap="round" fill="none">
          <path d="M48 108 L46 118 M46 118 L40 121 M46 118 L46 124 M46 118 L52 121" />
          <path d="M72 108 L74 118 M74 118 L68 121 M74 118 L74 124 M74 118 L80 121" />
        </g>
      </g>
    </svg>
  )
}
