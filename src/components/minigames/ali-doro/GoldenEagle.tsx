/** Aquila d'oro dettagliata — SVG inline con battito ali e scia. */

type GoldenEagleProps = {
  flying: boolean
  /** 0 idle → 1 alta quota (scala leggermente). */
  altitude?: number
}

export function GoldenEagle({ flying, altitude = 0 }: GoldenEagleProps) {
  const size = flying ? (altitude > 0.7 ? 74 : 108) : 100
  return (
    <div className={`ali-eagle-wrap ${flying ? 'is-flying' : 'is-idle'}`} aria-hidden>
      <svg
        className="ali-eagle-trail-svg"
        viewBox="0 0 100 30"
        width={size * 0.95}
        height={size * 0.28}
      >
        <defs>
          <linearGradient id="aliTrailGrad" x1="0" y1="0.5" x2="1" y2="0.5">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0" />
            <stop offset="35%" stopColor="#fbbf24" stopOpacity="0.5" />
            <stop offset="75%" stopColor="#f5d76e" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#fff7d6" stopOpacity="1" />
          </linearGradient>
          <filter id="aliTrailBlur" x="-20%" y="-80%" width="140%" height="260%">
            <feGaussianBlur stdDeviation="1.5" />
          </filter>
        </defs>
        <path
          className="ali-trail-ribbon"
          d="M2 17 C20 7, 36 23, 52 11 C64 4, 78 18, 96 15"
          fill="none"
          stroke="url(#aliTrailGrad)"
          strokeWidth="4.2"
          strokeLinecap="round"
          filter="url(#aliTrailBlur)"
        />
        <path
          className="ali-trail-ribbon"
          d="M10 17 C26 12, 42 19, 58 12 C70 8, 84 16, 96 15"
          fill="none"
          stroke="#fff7d6"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.8"
        />
        <circle className="ali-trail-spark s1" cx="28" cy="12" r="1.9" fill="#fde68a" />
        <circle className="ali-trail-spark s2" cx="44" cy="17" r="1.35" fill="#fff7d6" />
        <circle className="ali-trail-spark s3" cx="60" cy="10" r="1.55" fill="#fbbf24" />
        <circle className="ali-trail-spark s1" cx="76" cy="15" r="1.15" fill="#ffe9a0" />
      </svg>

      <svg
        className={`ali-eagle-svg ${flying ? 'is-flying' : ''}`}
        viewBox="0 0 200 130"
        width={size}
        height={size * (130 / 200)}
      >
        <defs>
          <linearGradient id="aliBodyGold" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#fff6c8" />
            <stop offset="30%" stopColor="#f5d76e" />
            <stop offset="65%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#7a5a12" />
          </linearGradient>
          <linearGradient id="aliWingGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffe9a0" />
            <stop offset="45%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#5c4210" />
          </linearGradient>
          <linearGradient id="aliFeatherHi" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff1b8" />
            <stop offset="100%" stopColor="#b8860b" />
          </linearGradient>
          <linearGradient id="aliBeak" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fcd34d" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#7c2d12" />
          </linearGradient>
          <radialGradient id="aliEyeGlow" cx="40%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="30%" stopColor="#fde68a" stopOpacity="0.95" />
            <stop offset="70%" stopColor="#f59e0b" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
          </radialGradient>
          <filter id="aliEagleShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#000" floodOpacity="0.5" />
          </filter>
          <filter id="aliEyeBloom" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="1.8" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g filter="url(#aliEagleShadow)">
          {/* Ala sinistra — 6 penne separate */}
          <g className="wing wing-l">
            <path d="M88 58 L12 42 L22 50 L88 62 Z" fill="url(#aliWingGold)" stroke="#4a3810" strokeWidth="0.5" />
            <path d="M86 62 L8 52 L18 60 L86 66 Z" fill="url(#aliFeatherHi)" stroke="#4a3810" strokeWidth="0.45" />
            <path d="M84 66 L6 62 L16 70 L84 70 Z" fill="url(#aliWingGold)" stroke="#4a3810" strokeWidth="0.45" />
            <path d="M82 70 L10 72 L20 80 L82 74 Z" fill="#b8860b" stroke="#3f2e0c" strokeWidth="0.4" />
            <path d="M80 74 L14 82 L24 88 L80 78 Z" fill="#8a6914" stroke="#3f2e0c" strokeWidth="0.4" />
            <path d="M90 54 L28 36 L36 44 L90 58 Z" fill="#f5d76e" stroke="#6b4f10" strokeWidth="0.45" opacity="0.9" />
          </g>

          {/* Ala destra — 6 penne separate */}
          <g className="wing wing-r">
            <path d="M112 58 L188 38 L178 48 L112 62 Z" fill="url(#aliWingGold)" stroke="#4a3810" strokeWidth="0.5" />
            <path d="M114 62 L192 48 L182 58 L114 66 Z" fill="url(#aliFeatherHi)" stroke="#4a3810" strokeWidth="0.45" />
            <path d="M116 66 L194 58 L184 68 L116 70 Z" fill="url(#aliWingGold)" stroke="#4a3810" strokeWidth="0.45" />
            <path d="M118 70 L190 68 L180 78 L118 74 Z" fill="#b8860b" stroke="#3f2e0c" strokeWidth="0.4" />
            <path d="M120 74 L186 78 L176 86 L120 78 Z" fill="#8a6914" stroke="#3f2e0c" strokeWidth="0.4" />
            <path d="M110 54 L172 32 L164 42 L110 58 Z" fill="#f5d76e" stroke="#6b4f10" strokeWidth="0.45" opacity="0.9" />
          </g>

          {/* Coda a ventaglio */}
          <g className="tail">
            <path d="M92 86 L76 122 L98 98 Z" fill="url(#aliWingGold)" stroke="#4a3810" strokeWidth="0.45" />
            <path d="M100 88 L100 126 L108 96 Z" fill="#d4af37" stroke="#4a3810" strokeWidth="0.4" />
            <path d="M108 86 L126 122 L104 98 Z" fill="url(#aliWingGold)" stroke="#4a3810" strokeWidth="0.45" />
            <path d="M96 90 L88 114" stroke="#5c4210" strokeWidth="0.7" opacity="0.55" />
            <path d="M104 90 L104 116" stroke="#6b4f10" strokeWidth="0.65" opacity="0.5" />
            <path d="M110 90 L118 114" stroke="#5c4210" strokeWidth="0.7" opacity="0.55" />
          </g>

          {/* Corpo slanciato (non uovo) */}
          <path
            d="M86 48
               C78 52 76 64 80 78
               C84 90 96 94 108 86
               C116 78 118 62 112 50
               C106 42 94 42 86 48 Z"
            fill="url(#aliBodyGold)"
          />
          {/* Petto piumato */}
          <path
            d="M90 54 C96 50 106 52 110 58 C108 70 104 80 100 84 C94 78 90 66 90 54 Z"
            fill="#fff1b8"
            opacity="0.55"
          />
          <path d="M92 58 C98 62 104 62 108 58" fill="none" stroke="#8a6914" strokeWidth="0.9" opacity="0.65" />
          <path d="M93 64 C98 69 104 69 107 64" fill="none" stroke="#8a6914" strokeWidth="0.8" opacity="0.55" />
          <path d="M94 70 C99 75 103 75 106 70" fill="none" stroke="#6b4f10" strokeWidth="0.75" opacity="0.5" />
          <path d="M95 76 C99 80 102 80 105 76" fill="none" stroke="#5c4210" strokeWidth="0.65" opacity="0.45" />

          {/* Collo + testa da rapace */}
          <path
            d="M104 46 C110 36 120 30 130 32 C126 42 122 48 116 52 C110 50 106 48 104 46 Z"
            fill="url(#aliBodyGold)"
          />
          <ellipse cx="124" cy="36" rx="13" ry="11" fill="url(#aliBodyGold)" />

          {/* Cresta */}
          <path d="M118 28 C122 16 132 12 140 16 C134 20 130 26 128 32 Z" fill="#f5d76e" />
          <path d="M126 18 L136 6 L138 18 Z" fill="#d4af37" />
          <path d="M132 16 L144 8 L140 20 Z" fill="#b8860b" />

          {/* Becco ad uncino */}
          <path d="M132 36 L156 30 L150 38 L154 42 L146 40 L134 42 Z" fill="url(#aliBeak)" />
          <path d="M150 38 L158 44 L148 41 Z" fill="#5c2a0a" />
          <path d="M134 38 L150 34" stroke="#7c2d12" strokeWidth="0.6" opacity="0.55" />

          {/* Occhio luminoso con bagliore */}
          <circle cx="126" cy="34" r="6.5" fill="url(#aliEyeGlow)" filter="url(#aliEyeBloom)" />
          <circle cx="126" cy="34" r="2.8" fill="#fffef5" />
          <circle cx="127" cy="34.6" r="1.35" fill="#1a1208" />
          <circle cx="127.7" cy="33.7" r="0.45" fill="#fff" />
        </g>
      </svg>
    </div>
  )
}
