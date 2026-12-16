/** Aquila d'oro — piume organiche a Bezier, asset da casinò (non icona flat). */

type GoldenEagleProps = {
  flying: boolean
  altitude?: number
}

export function GoldenEagle({ flying, altitude = 0 }: GoldenEagleProps) {
  const size = flying ? (altitude > 0.7 ? 78 : 114) : 106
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
        viewBox="0 0 220 140"
        width={size}
        height={size * (140 / 220)}
      >
        <defs>
          <linearGradient id="aliBodyGold" x1="0.3" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stopColor="#fff8d0" />
            <stop offset="25%" stopColor="#f5d76e" />
            <stop offset="55%" stopColor="#d4af37" />
            <stop offset="85%" stopColor="#9a7414" />
            <stop offset="100%" stopColor="#5c4210" />
          </linearGradient>
          <linearGradient id="aliWingGold" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0%" stopColor="#fff1b8" />
            <stop offset="35%" stopColor="#e8c547" />
            <stop offset="100%" stopColor="#6b4f10" />
          </linearGradient>
          <linearGradient id="aliFeatherHi" x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor="#fff6c8" />
            <stop offset="50%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#7a5a12" />
          </linearGradient>
          <linearGradient id="aliChestGold" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#fff1b8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#b8860b" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id="aliBeak" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="45%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#7c2d12" />
          </linearGradient>
          <radialGradient id="aliEyeGlow" cx="38%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#fde68a" />
            <stop offset="70%" stopColor="#f59e0b" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
          </radialGradient>
          <filter id="aliEagleShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.48" />
          </filter>
          <filter id="aliEyeBloom" x="-90%" y="-90%" width="280%" height="280%">
            <feGaussianBlur stdDeviation="1.8" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g filter="url(#aliEagleShadow)">
          {/* ── Ala sinistra: silhouette + piume sovrapposte ── */}
          <g className="wing wing-l">
            {/* Base ala (unisce le penne) */}
            <path
              d="M100 54 C78 46 48 34 20 30 C8 28 2 38 8 46 C4 54 6 66 16 72 C36 84 64 82 88 76 C96 72 102 64 100 54 Z"
              fill="url(#aliWingGold)"
              stroke="#5c4210"
              strokeWidth="0.5"
              strokeOpacity="0.45"
            />
            <path d="M98 56 C82 50 68 52 58 62 C66 56 82 56 96 62 Z" fill="#f5d76e" opacity="0.85" />
            {/* Punte delle penne che escono dalla base */}
            <path d="M48 36 C30 28 14 26 8 32 C18 30 34 36 48 44 Z" fill="url(#aliFeatherHi)" />
            <path d="M42 46 C22 40 8 42 4 50 C14 46 30 50 46 56 Z" fill="#d4af37" opacity="0.9" />
            <path d="M40 56 C20 54 6 58 4 66 C16 60 32 62 48 66 Z" fill="#b8860b" opacity="0.9" />
            <path d="M44 66 C26 70 12 78 10 86 C22 78 38 74 54 72 Z" fill="#8a6914" opacity="0.85" />
            <path d="M52 74 C36 82 24 92 22 100 C34 90 50 82 66 78 Z" fill="#6b4f10" opacity="0.8" />
            <path d="M94 58 C62 48 38 38 22 34" fill="none" stroke="#5c4210" strokeWidth="0.6" opacity="0.4" />
            <path d="M92 64 C58 60 32 56 14 56" fill="none" stroke="#4a3810" strokeWidth="0.5" opacity="0.35" />
            <path d="M90 70 C60 72 36 76 18 82" fill="none" stroke="#3f2e0c" strokeWidth="0.45" opacity="0.35" />
            <path d="M72 54 Q58 50 44 52" fill="none" stroke="#fde68a" strokeWidth="0.45" opacity="0.4" />
            <path d="M68 62 Q52 60 36 64" fill="none" stroke="#fde68a" strokeWidth="0.4" opacity="0.35" />
          </g>

          {/* ── Ala destra ── */}
          <g className="wing wing-r">
            <path
              d="M120 54 C142 46 172 34 200 30 C212 28 218 38 212 46 C216 54 214 66 204 72 C184 84 156 82 132 76 C124 72 118 64 120 54 Z"
              fill="url(#aliWingGold)"
              stroke="#5c4210"
              strokeWidth="0.5"
              strokeOpacity="0.45"
            />
            <path d="M122 56 C138 50 152 52 162 62 C154 56 138 56 124 62 Z" fill="#f5d76e" opacity="0.85" />
            <path d="M172 36 C190 28 206 26 212 32 C202 30 186 36 172 44 Z" fill="url(#aliFeatherHi)" />
            <path d="M178 46 C198 40 212 42 216 50 C206 46 190 50 174 56 Z" fill="#d4af37" opacity="0.9" />
            <path d="M180 56 C200 54 214 58 216 66 C204 60 188 62 172 66 Z" fill="#b8860b" opacity="0.9" />
            <path d="M176 66 C194 70 208 78 210 86 C198 78 182 74 166 72 Z" fill="#8a6914" opacity="0.85" />
            <path d="M168 74 C184 82 196 92 198 100 C186 90 170 82 154 78 Z" fill="#6b4f10" opacity="0.8" />
            <path d="M126 58 C158 48 182 38 198 34" fill="none" stroke="#5c4210" strokeWidth="0.6" opacity="0.4" />
            <path d="M128 64 C162 60 188 56 206 56" fill="none" stroke="#4a3810" strokeWidth="0.5" opacity="0.35" />
            <path d="M130 70 C160 72 184 76 202 82" fill="none" stroke="#3f2e0c" strokeWidth="0.45" opacity="0.35" />
            <path d="M148 54 Q162 50 176 52" fill="none" stroke="#fde68a" strokeWidth="0.45" opacity="0.4" />
            <path d="M152 62 Q168 60 184 64" fill="none" stroke="#fde68a" strokeWidth="0.4" opacity="0.35" />
          </g>

          {/* Coda — 5 penne curve a ventaglio */}
          <g className="tail">
            <path d="M102 92 C94 106 82 122 74 132 C80 126 94 110 104 98 Z" fill="url(#aliWingGold)" />
            <path d="M108 94 C102 110 96 126 90 136 C98 128 106 112 112 100 Z" fill="#d4af37" />
            <path d="M112 94 C112 112 112 128 112 138 C116 128 118 112 116 98 Z" fill="#f5d76e" />
            <path d="M116 94 C122 110 128 126 134 136 C128 128 122 112 118 100 Z" fill="#d4af37" />
            <path d="M122 92 C130 106 142 122 150 132 C144 126 130 110 120 98 Z" fill="url(#aliWingGold)" />
            <path d="M104 98 C96 114 88 126 80 132" fill="none" stroke="#5c4210" strokeWidth="0.5" opacity="0.4" />
            <path d="M112 98 C112 116 112 128 112 136" fill="none" stroke="#6b4f10" strokeWidth="0.5" opacity="0.4" />
            <path d="M120 98 C128 114 136 126 144 132" fill="none" stroke="#5c4210" strokeWidth="0.5" opacity="0.4" />
          </g>

          {/* Corpo slanciato da rapace */}
          <path
            d="M96 52
               C88 56 84 70 86 86
               C88 100 100 108 114 104
               C126 100 134 86 132 68
               C130 54 118 46 108 46
               C102 46 98 48 96 52 Z"
            fill="url(#aliBodyGold)"
          />
          <path d="M92 78 C96 94 108 102 120 96 C114 86 104 80 96 76 Z" fill="#7a5a12" opacity="0.25" />

          {/* Petto piumato a scaglie */}
          <path
            d="M102 58 C110 52 120 54 124 62 C122 78 116 92 110 98 C104 90 100 72 102 58 Z"
            fill="url(#aliChestGold)"
          />
          {[
            [104, 62, 108, 66, 114, 66, 118, 62],
            [104, 68, 108, 73, 114, 73, 118, 68],
            [105, 74, 109, 79, 113, 79, 117, 74],
            [106, 80, 109, 84, 113, 84, 116, 80],
            [107, 86, 110, 89, 112, 89, 115, 86],
          ].map((p, i) => (
            <path
              key={i}
              d={`M${p[0]} ${p[1]} Q${p[2]} ${p[3]} ${(p[0] + p[6]) / 2} ${p[3] + 1} Q${p[4]} ${p[5]} ${p[6]} ${p[7]}`}
              fill="none"
              stroke={i % 2 ? '#8a6914' : '#a07818'}
              strokeWidth={0.9 - i * 0.08}
              opacity={0.72 - i * 0.07}
            />
          ))}
          {[
            [108, 64],
            [114, 66],
            [110, 72],
            [115, 74],
            [111, 80],
            [114, 84],
          ].map(([cx, cy], i) => (
            <ellipse key={`sc${i}`} cx={cx} cy={cy} rx="2.8" ry="2.1" fill="#fff8d0" opacity="0.28" />
          ))}

          {/* Collo */}
          <path
            d="M114 54 C120 42 132 36 142 38 C138 50 132 56 124 60 C118 58 114 56 114 54 Z"
            fill="url(#aliBodyGold)"
          />
          <path d="M122 48 C126 44 132 44 136 48" fill="none" stroke="#b8860b" strokeWidth="0.55" opacity="0.5" />
          <path d="M124 52 C128 49 132 49 136 52" fill="none" stroke="#8a6914" strokeWidth="0.5" opacity="0.45" />

          {/* Testa */}
          <path
            d="M128 32
               C132 24 144 22 152 28
               C158 32 160 42 154 48
               C148 54 136 54 128 48
               C122 42 122 36 128 32 Z"
            fill="url(#aliBodyGold)"
          />
          <path d="M132 34 C140 28 150 30 152 36 C146 32 138 32 134 36 Z" fill="#fff6c8" opacity="0.4" />

          {/* Cresta a pennacchi */}
          <path d="M134 30 C136 16 146 10 156 16 C148 16 142 24 140 32 Z" fill="#f5d76e" />
          <path d="M140 26 C144 12 154 8 164 16 C156 14 148 20 146 30 Z" fill="#d4af37" />
          <path d="M146 24 C150 12 160 8 168 18 C162 14 154 18 152 28 Z" fill="#b8860b" />

          {/* Becco uncino */}
          <path
            d="M148 40
               C158 36 168 34 176 34
               C172 38 168 40 164 42
               C170 44 172 48 166 50
               C158 46 152 44 148 44 Z"
            fill="url(#aliBeak)"
          />
          <path d="M164 42 C168 46 168 48 164 48" fill="#5c2a0a" />
          <path d="M150 42 L164 38" stroke="#7c2d12" strokeWidth="0.55" opacity="0.5" />

          {/* Occhio */}
          <circle cx="140" cy="38" r="7.2" fill="url(#aliEyeGlow)" filter="url(#aliEyeBloom)" />
          <circle cx="140" cy="38" r="3.2" fill="#fffef5" />
          <circle cx="141.2" cy="38.7" r="1.5" fill="#1a1208" />
          <circle cx="141.9" cy="37.8" r="0.5" fill="#fff" />
          <path d="M134 34 C136 32 138 32 140 33" fill="none" stroke="#8a6914" strokeWidth="0.7" opacity="0.55" />
        </g>
      </svg>
    </div>
  )
}
