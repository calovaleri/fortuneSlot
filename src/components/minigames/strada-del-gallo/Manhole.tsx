/** Tombino / targa moltiplicatore sull'asfalto. */

import { useId } from 'react'

type ManholeProps = {
  mult: number
  state: 'upcoming' | 'current' | 'done'
}

export function Manhole({ mult, state }: ManholeProps) {
  const uid = useId().replace(/:/g, '')
  const fillId = `mhFill-${uid}`
  const rimId = `mhRim-${uid}`
  return (
    <div className={`cr-manhole ${state}`} aria-hidden>
      <svg viewBox="0 0 88 88" width="100%" height="100%">
        <defs>
          <radialGradient id={fillId} cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor={state === 'current' ? '#3f3a2a' : '#2a3344'} />
            <stop offset="100%" stopColor={state === 'current' ? '#1a1610' : '#121826'} />
          </radialGradient>
          <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={state === 'current' ? '#f5d76e' : '#94a3b8'} />
            <stop offset="50%" stopColor={state === 'current' ? '#d4af37' : '#64748b'} />
            <stop offset="100%" stopColor={state === 'current' ? '#8a6914' : '#334155'} />
          </linearGradient>
        </defs>
        <circle cx="44" cy="44" r="40" fill={`url(#${rimId})`} />
        <circle cx="44" cy="44" r="34" fill={`url(#${fillId})`} />
        {/* Griglia */}
        <g stroke={state === 'current' ? '#a78b3a' : '#475569'} strokeWidth="1.2" opacity="0.45">
          <circle cx="44" cy="44" r="28" fill="none" />
          <circle cx="44" cy="44" r="18" fill="none" />
          <path d="M44 14 V74 M14 44 H74" />
          <path d="M24 24 L64 64 M64 24 L24 64" />
        </g>
        <circle
          cx="44"
          cy="44"
          r="34"
          fill="none"
          stroke={state === 'current' ? '#fde68a' : '#64748b'}
          strokeWidth="2"
          opacity={state === 'current' ? 0.85 : 0.35}
        />
      </svg>
      <span className="cr-manhole-label">×{mult.toFixed(2)}</span>
    </div>
  )
}
