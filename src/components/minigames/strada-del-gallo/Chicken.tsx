/** Gallina cartoonesca dettagliata — vista top-down / ¾. */

type ChickenProps = {
  hit?: boolean
  win?: boolean
  size?: number
}

export function Chicken({ hit, win, size = 72 }: ChickenProps) {
  return (
    <svg
      className={`cr-chicken-svg ${hit ? 'is-hit' : ''} ${win ? 'is-win' : ''}`}
      viewBox="0 0 100 110"
      width={size}
      height={size * 1.1}
      aria-hidden
    >
      <defs>
        <radialGradient id="crBody" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#e2e8f0" />
        </radialGradient>
        <linearGradient id="crComb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
        <linearGradient id="crBeak" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
        <linearGradient id="crWing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
      </defs>

      {/* Ombra */}
      <ellipse cx="50" cy="102" rx="28" ry="6" fill="rgba(0,0,0,0.35)" />

      {/* Corpo */}
      <ellipse cx="50" cy="62" rx="28" ry="32" fill="url(#crBody)" />
      {/* Piume petto */}
      <path d="M40 58 Q50 64 60 58" fill="none" stroke="#cbd5e1" strokeWidth="1.2" opacity="0.7" />
      <path d="M38 66 Q50 74 62 66" fill="none" stroke="#cbd5e1" strokeWidth="1.1" opacity="0.55" />
      <path d="M40 74 Q50 80 60 74" fill="none" stroke="#94a3b8" strokeWidth="1" opacity="0.45" />

      {/* Ali */}
      <path
        d="M24 58 C12 62 10 78 22 82 C28 78 30 68 28 60 Z"
        fill="url(#crWing)"
        stroke="#94a3b8"
        strokeWidth="1"
      />
      <path d="M20 66 Q16 72 20 78" fill="none" stroke="#94a3b8" strokeWidth="0.8" opacity="0.6" />
      <path
        d="M76 58 C88 62 90 78 78 82 C72 78 70 68 72 60 Z"
        fill="url(#crWing)"
        stroke="#94a3b8"
        strokeWidth="1"
      />
      <path d="M80 66 Q84 72 80 78" fill="none" stroke="#94a3b8" strokeWidth="0.8" opacity="0.6" />

      {/* Coda */}
      <path d="M42 88 C36 98 30 102 34 88 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.8" />
      <path d="M50 90 C50 102 44 106 48 90 Z" fill="#e2e8f0" />
      <path d="M58 88 C64 98 70 102 66 88 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.8" />

      {/* Collo + testa */}
      <ellipse cx="50" cy="36" rx="20" ry="18" fill="url(#crBody)" />
      {/* Guance */}
      <circle cx="36" cy="40" r="5" fill="#fda4af" opacity="0.45" />
      <circle cx="64" cy="40" r="5" fill="#fda4af" opacity="0.45" />

      {/* Cresta */}
      <path d="M38 24 C40 10 48 8 50 18 C52 8 60 10 62 24 C56 20 50 22 44 20 Z" fill="url(#crComb)" />
      <path d="M44 16 C46 10 50 10 52 16" fill="#fecaca" opacity="0.5" />

      {/* Occhi espressivi */}
      <ellipse cx="40" cy="34" rx="7.5" ry="8" fill="#fff" />
      <ellipse cx="60" cy="34" rx="7.5" ry="8" fill="#fff" />
      <circle cx="42" cy="35" r="3.2" fill="#1e293b" />
      <circle cx="62" cy="35" r="3.2" fill="#1e293b" />
      <circle cx="43.2" cy="33.6" r="1.1" fill="#fff" />
      <circle cx="63.2" cy="33.6" r="1.1" fill="#fff" />
      {/* Sopracciglia */}
      <path d="M34 28 Q40 26 46 28" fill="none" stroke="#64748b" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M54 28 Q60 26 66 28" fill="none" stroke="#64748b" strokeWidth="1.2" strokeLinecap="round" />

      {/* Becco */}
      <path d="M46 42 L50 50 L54 42 Z" fill="url(#crBeak)" />
      <path d="M47 43 L50 48 L53 43" fill="none" stroke="#c2410c" strokeWidth="0.6" opacity="0.5" />

      {/* Bargiglio */}
      <path d="M48 48 C46 54 50 56 52 50 C50 52 48 50 48 48 Z" fill="#ef4444" />

      {/* Zampette */}
      <path d="M40 92 L38 100 M40 100 L34 102 M40 100 L40 104 M40 100 L46 102" fill="none" stroke="#ea580c" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M60 92 L62 100 M62 100 L56 102 M62 100 L62 104 M62 100 L68 102" fill="none" stroke="#ea580c" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}
