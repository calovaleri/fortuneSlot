/** Tombino metallico 3D con bordo lucido, griglia e alone oro. */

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
  const gritId = `mhGrit-${uid}`
  const current = state === 'current'
  return (
    <div className={`cr-manhole ${state}`} aria-hidden>
      <svg viewBox="0 0 96 96" width="100%" height="100%">
        <defs>
          <radialGradient id={fillId} cx="36%" cy="28%" r="74%">
            <stop offset="0%" stopColor={current ? '#5c4e2e' : '#4b5568'} />
            <stop offset="40%" stopColor={current ? '#3a3220' : '#1e293b'} />
            <stop offset="78%" stopColor={current ? '#1a160e' : '#0f172a'} />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
          <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={current ? '#fffbeb' : '#f8fafc'} />
            <stop offset="22%" stopColor={current ? '#fde68a' : '#cbd5e1'} />
            <stop offset="48%" stopColor={current ? '#d4af37' : '#94a3b8'} />
            <stop offset="75%" stopColor={current ? '#92700c' : '#475569'} />
            <stop offset="100%" stopColor={current ? '#3f2f08' : '#1e293b'} />
          </linearGradient>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#d4af37" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
          </radialGradient>
          <filter id={gritId}>
            <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" result="n" />
            <feColorMatrix
              in="n"
              type="matrix"
              values="0 0 0 0 0.2
                      0 0 0 0 0.18
                      0 0 0 0 0.12
                      0 0 0 0.35 0"
            />
          </filter>
        </defs>
        {/* Soft ground shadow */}
        <ellipse cx="48" cy="86" rx="34" ry="6" fill="#000" opacity="0.35" />
        {current ? <circle cx="48" cy="48" r="46" fill={`url(#${glowId})`} /> : null}
        <circle cx="48" cy="48" r="42" fill={`url(#${rimId})`} />
        {/* Rim specular */}
        <path
          d="M16 28 A34 34 0 0 1 80 28"
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          opacity="0.4"
          strokeLinecap="round"
        />
        <path
          d="M20 70 A30 30 0 0 0 76 70"
          fill="none"
          stroke="#000"
          strokeWidth="2.5"
          opacity="0.35"
          strokeLinecap="round"
        />
        <circle cx="48" cy="48" r="34.5" fill={`url(#${fillId})`} />
        <circle cx="48" cy="48" r="34.5" filter={`url(#${gritId})`} opacity="0.45" />
        {/* Inner grid */}
        <g stroke={current ? '#c9a227' : '#64748b'} strokeWidth="1.4" opacity="0.55">
          <circle cx="48" cy="48" r="27" fill="none" />
          <circle cx="48" cy="48" r="17" fill="none" />
          <path d="M48 16 V80 M16 48 H80" />
          <path d="M26 26 L70 70 M70 26 L26 70" />
        </g>
        <circle
          cx="48"
          cy="48"
          r="34.5"
          fill="none"
          stroke={current ? '#fde68a' : '#475569'}
          strokeWidth="2.4"
          opacity={current ? 0.95 : 0.45}
        />
      </svg>
      <span className="cr-manhole-label">×{mult.toFixed(2)}</span>
    </div>
  )
}
