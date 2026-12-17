/** Staccionata di sicurezza — barriera cartoonesca sulla corsia superata. */

import { useId } from 'react'

type SafetyFenceProps = {
  tone?: number
}

export function SafetyFence({ tone = 0 }: SafetyFenceProps) {
  const uid = useId().replace(/:/g, '')
  const warm = tone % 2 === 0
  const wood = `crFenceWood-${uid}`
  const rail = `crFenceRail-${uid}`
  const shadow = `crFenceShadow-${uid}`
  return (
    <div className="cr-safety-fence" aria-hidden>
      <svg className="cr-safety-fence-svg" viewBox="0 0 120 56" width="100%" height="100%">
        <defs>
          <linearGradient id={wood} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={warm ? '#f0c987' : '#e8d4a8'} />
            <stop offset="35%" stopColor={warm ? '#c9853a' : '#b8955a'} />
            <stop offset="75%" stopColor={warm ? '#8a5318' : '#6f5530'} />
            <stop offset="100%" stopColor={warm ? '#4a2c0c' : '#3a2c18'} />
          </linearGradient>
          <linearGradient id={rail} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#5c3a14" />
            <stop offset="40%" stopColor="#d4a04a" />
            <stop offset="100%" stopColor="#3f2610" />
          </linearGradient>
          <filter id={shadow} x="-10%" y="-20%" width="120%" height="160%">
            <feDropShadow dx="0" dy="2" stdDeviation="1.4" floodColor="#000" floodOpacity="0.45" />
          </filter>
        </defs>

        <ellipse cx="60" cy="52" rx="52" ry="4" fill="#000" opacity="0.35" />

        <g filter={`url(#${shadow})`}>
          {[10, 34, 58, 82, 106].map((x) => (
            <rect
              key={x}
              x={x - 4}
              y="8"
              width="8"
              height="40"
              rx="2"
              fill={`url(#${wood})`}
              stroke="#3f2610"
              strokeWidth="0.7"
            />
          ))}
          <rect
            x="6"
            y="14"
            width="108"
            height="8"
            rx="2"
            fill={`url(#${rail})`}
            stroke="#3f2610"
            strokeWidth="0.6"
          />
          <rect
            x="6"
            y="30"
            width="108"
            height="8"
            rx="2"
            fill={`url(#${rail})`}
            stroke="#3f2610"
            strokeWidth="0.6"
          />
          <rect x="8" y="15.5" width="104" height="2.2" rx="1" fill="#fff6d6" opacity="0.35" />
          <rect x="8" y="31.5" width="104" height="2.2" rx="1" fill="#fff6d6" opacity="0.28" />
          {[10, 34, 58, 82, 106].map((x) => (
            <g key={`n-${x}`}>
              <circle cx={x} cy="18" r="1.35" fill="#fde68a" />
              <circle cx={x} cy="34" r="1.35" fill="#fde68a" />
              <circle cx={x - 0.4} cy="17.5" r="0.45" fill="#fff" opacity="0.7" />
              <circle cx={x - 0.4} cy="33.5" r="0.45" fill="#fff" opacity="0.7" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}
