/** Tombino metallico lucido con alone dorato sulla corsia corrente. */

import { useId } from 'react'

type ManholeProps = {
  mult: number
  state: 'upcoming' | 'current' | 'done'
}

export function Manhole({ mult, state }: ManholeProps) {
  const uid = useId().replace(/:/g, '')
  const fillId = `mhFill-${uid}`
  const rimId = `mhRim-${uid}`
  const glowId = `mhGlow-${uid}`
  const current = state === 'current'
  return (
    <div className={`cr-manhole ${state}`} aria-hidden>
      <svg viewBox="0 0 96 96" width="100%" height="100%">
        <defs>
          <radialGradient id={fillId} cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor={current ? '#4a3f28' : '#3a4558'} />
            <stop offset="55%" stopColor={current ? '#2a2418' : '#1e293b'} />
            <stop offset="100%" stopColor={current ? '#12100a' : '#0b1220'} />
          </radialGradient>
          <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={current ? '#fff1b8' : '#e2e8f0'} />
            <stop offset="35%" stopColor={current ? '#f5d76e' : '#94a3b8'} />
            <stop offset="70%" stopColor={current ? '#d4af37' : '#64748b'} />
            <stop offset="100%" stopColor={current ? '#7a5a12' : '#334155'} />
          </linearGradient>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.55" />
            <stop offset="70%" stopColor="#d4af37" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
          </radialGradient>
        </defs>
        {current ? <circle cx="48" cy="48" r="46" fill={`url(#${glowId})`} /> : null}
        <circle cx="48" cy="48" r="42" fill={`url(#${rimId})`} />
        <circle cx="48" cy="48" r="35" fill={`url(#${fillId})`} />
        {/* Highlight bordo */}
        <path
          d="M18 30 A32 32 0 0 1 78 30"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          opacity="0.28"
          strokeLinecap="round"
        />
        {/* Griglia */}
        <g stroke={current ? '#c9a227' : '#64748b'} strokeWidth="1.35" opacity="0.5">
          <circle cx="48" cy="48" r="28" fill="none" />
          <circle cx="48" cy="48" r="18" fill="none" />
          <path d="M48 16 V80 M16 48 H80" />
          <path d="M26 26 L70 70 M70 26 L26 70" />
        </g>
        <circle
          cx="48"
          cy="48"
          r="35"
          fill="none"
          stroke={current ? '#fde68a' : '#475569'}
          strokeWidth="2.2"
          opacity={current ? 0.9 : 0.4}
        />
      </svg>
      <span className="cr-manhole-label">×{mult.toFixed(2)}</span>
    </div>
  )
}
