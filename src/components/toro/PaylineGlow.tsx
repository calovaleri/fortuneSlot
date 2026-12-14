import type { LineWin } from '../../game/engine'
import { REEL_COUNT, ROW_COUNT } from '../../game/types'

type PaylineGlowProps = {
  lineWins: LineWin[]
}

/** Linee dorate luminose sulle payline vincenti — non blocca i click */
export function PaylineGlow({ lineWins }: PaylineGlowProps) {
  if (lineWins.length === 0) return null

  return (
    <svg className="toro-payline-glow" viewBox={`0 0 ${REEL_COUNT} ${ROW_COUNT}`} preserveAspectRatio="none" aria-hidden="true">
      {lineWins.map((win) => {
        const points = win.positions
          .map((p) => `${p.reel + 0.5},${p.row + 0.5}`)
          .join(' ')
        return (
          <g key={`line-${win.lineIndex}`}>
            <polyline className="toro-payline-glow-stroke soft" points={points} fill="none" />
            <polyline className="toro-payline-glow-stroke" points={points} fill="none" />
          </g>
        )
      })}
    </svg>
  )
}
