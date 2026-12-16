/** Aquila d'oro dettagliata — SVG inline con battito ali e scia. */

type GoldenEagleProps = {
  flying: boolean
  /** 0 idle → 1 alta quota (scala leggermente). */
  altitude?: number
}

export function GoldenEagle({ flying, altitude = 0 }: GoldenEagleProps) {
  const size = flying ? (altitude > 0.65 ? 64 : 96) : 88
  return (
    <div className={`ali-eagle-wrap ${flying ? 'is-flying' : 'is-idle'}`} aria-hidden>
      {/* Scia luminosa dietro */}
      <svg
        className="ali-eagle-trail-svg"
        viewBox="0 0 80 24"
        width={size * 0.85}
        height={size * 0.26}
      >
        <defs>
          <linearGradient id="aliTrailGrad" x1="0" y1="0.5" x2="1" y2="0.5">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0" />
            <stop offset="55%" stopColor="#fbbf24" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#fff7d6" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path
          className="ali-trail-ribbon"
          d="M4 12 C22 6, 40 18, 58 10 C64 8, 70 12, 76 11"
          fill="none"
          stroke="url(#aliTrailGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle className="ali-trail-spark s1" cx="28" cy="10" r="1.6" fill="#fde68a" />
        <circle className="ali-trail-spark s2" cx="42" cy="14" r="1.2" fill="#fff7d6" />
        <circle className="ali-trail-spark s3" cx="54" cy="9" r="1.4" fill="#fbbf24" />
      </svg>

      <svg
        className={`ali-eagle-svg ${flying ? 'is-flying' : ''}`}
        viewBox="0 0 160 110"
        width={size}
        height={size * 0.69}
      >
        <defs>
          <linearGradient id="aliBodyGold" x1="0.2" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor="#fff1b8" />
            <stop offset="35%" stopColor="#f5d76e" />
            <stop offset="70%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#8a6914" />
          </linearGradient>
          <linearGradient id="aliWingGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffe9a0" />
            <stop offset="45%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#7a5a12" />
          </linearGradient>
          <linearGradient id="aliBeak" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <radialGradient id="aliEyeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff" />
            <stop offset="40%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
          </radialGradient>
          <filter id="aliEagleShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#000" floodOpacity="0.45" />
          </filter>
        </defs>

        <g filter="url(#aliEagleShadow)">
          {/* Ala sinistra — 6 penne */}
          <g className="wing wing-l">
            <path
              d="M72 48 C48 40 28 34 10 42 C18 36 32 38 44 46 C36 40 22 38 8 46 C16 42 30 44 42 52 C34 48 20 48 6 56 C18 52 36 54 54 58 Z"
              fill="url(#aliWingGold)"
            />
            <path d="M70 50 C55 46 40 44 26 48" fill="none" stroke="#8a6914" strokeWidth="0.7" opacity="0.55" />
            <path d="M68 54 C52 52 38 52 24 56" fill="none" stroke="#8a6914" strokeWidth="0.6" opacity="0.45" />
            <path d="M66 58 C50 58 36 58 22 62" fill="none" stroke="#6b4f10" strokeWidth="0.55" opacity="0.4" />
            <path d="M64 46 C50 42 36 40 22 44" fill="none" stroke="#f5d76e" strokeWidth="0.5" opacity="0.5" />
            <path d="M62 62 C48 62 34 64 20 68" fill="none" stroke="#5c4210" strokeWidth="0.5" opacity="0.35" />
          </g>

          {/* Ala destra — 6 penne */}
          <g className="wing wing-r">
            <path
              d="M88 48 C112 36 132 28 150 34 C140 30 126 36 114 48 C122 40 136 34 152 38 C142 36 128 44 116 54 C124 48 138 44 154 50 C140 48 122 54 104 58 Z"
              fill="url(#aliWingGold)"
            />
            <path d="M90 50 C105 44 120 40 136 44" fill="none" stroke="#8a6914" strokeWidth="0.7" opacity="0.55" />
            <path d="M92 54 C108 50 124 48 140 52" fill="none" stroke="#8a6914" strokeWidth="0.6" opacity="0.45" />
            <path d="M94 58 C110 56 126 56 142 60" fill="none" stroke="#6b4f10" strokeWidth="0.55" opacity="0.4" />
            <path d="M96 46 C112 40 128 36 144 40" fill="none" stroke="#f5d76e" strokeWidth="0.5" opacity="0.5" />
            <path d="M98 62 C114 62 130 64 146 68" fill="none" stroke="#5c4210" strokeWidth="0.5" opacity="0.35" />
          </g>

          {/* Corpo + petto piumato */}
          <ellipse cx="80" cy="56" rx="16" ry="22" fill="url(#aliBodyGold)" />
          <path
            d="M72 48 C76 52 84 52 88 48 C86 58 84 66 80 70 C76 66 74 58 72 48 Z"
            fill="#f5d76e"
            opacity="0.55"
          />
          <path d="M74 52 C78 56 82 56 86 52" fill="none" stroke="#b8860b" strokeWidth="0.7" opacity="0.55" />
          <path d="M75 58 C79 62 81 62 85 58" fill="none" stroke="#b8860b" strokeWidth="0.6" opacity="0.45" />
          <path d="M76 64 C79 67 81 67 84 64" fill="none" stroke="#8a6914" strokeWidth="0.55" opacity="0.4" />

          {/* Coda a ventaglio */}
          <g className="tail">
            <path d="M74 74 L66 96 L80 82 Z" fill="url(#aliWingGold)" />
            <path d="M80 76 L80 100 L86 80 Z" fill="#d4af37" />
            <path d="M86 74 L94 96 L80 82 Z" fill="url(#aliWingGold)" />
            <path d="M78 78 L74 92" fill="none" stroke="#6b4f10" strokeWidth="0.5" opacity="0.45" />
            <path d="M82 78 L86 92" fill="none" stroke="#6b4f10" strokeWidth="0.5" opacity="0.45" />
          </g>

          {/* Testa + cresta */}
          <ellipse cx="88" cy="34" rx="11" ry="10" fill="url(#aliBodyGold)" />
          <path d="M84 26 C86 18 92 14 100 16 C96 20 96 26 94 30 Z" fill="#f5d76e" />
          <path d="M90 18 L96 10 L98 18 Z" fill="#d4af37" />
          <path d="M94 16 L102 12 L100 20 Z" fill="#b8860b" />

          {/* Becco */}
          <path d="M96 34 L112 36 L96 40 Z" fill="url(#aliBeak)" />
          <path d="M96 36 L108 36.5" stroke="#7c2d12" strokeWidth="0.5" opacity="0.5" />

          {/* Occhio luminoso */}
          <circle cx="92" cy="32" r="4.2" fill="url(#aliEyeGlow)" />
          <circle cx="92" cy="32" r="2.1" fill="#fff8e7" />
          <circle cx="92.6" cy="32.4" r="1.05" fill="#1a1208" />
          <circle cx="93.1" cy="31.7" r="0.35" fill="#fff" />
        </g>
      </svg>
    </div>
  )
}
