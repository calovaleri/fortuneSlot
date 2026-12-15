import { motion } from 'framer-motion'
import type { LineWin } from '../../game/engine'
import { isLowSlotPerf, isMobileSlotViewport } from '../../game/slotPerf'
import { REEL_COUNT, ROW_COUNT } from '../../game/types'

type PaylineGlowProps = {
  lineWins: LineWin[]
}

/** Linee dorate luminose sulle payline vincenti — non blocca i click */
export function PaylineGlow({ lineWins }: PaylineGlowProps) {
  if (lineWins.length === 0) return null
  const lite = isMobileSlotViewport() || isLowSlotPerf()

  if (lite) {
    return (
      <svg
        className="toro-payline-glow"
        viewBox={`0 0 ${REEL_COUNT} ${ROW_COUNT}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {lineWins.map((win) => {
          const points = win.positions.map((p) => `${p.reel + 0.5},${p.row + 0.5}`).join(' ')
          return (
            <polyline
              key={`line-${win.lineIndex}`}
              className="toro-payline-glow-stroke"
              points={points}
              fill="none"
            />
          )
        })}
      </svg>
    )
  }

  return (
    <motion.svg
      className="toro-payline-glow"
      viewBox={`0 0 ${REEL_COUNT} ${ROW_COUNT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0.7, 1, 0.75] }}
      transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
    >
      {lineWins.map((win) => {
        const points = win.positions.map((p) => `${p.reel + 0.5},${p.row + 0.5}`).join(' ')
        return (
          <g key={`line-${win.lineIndex}`}>
            <polyline className="toro-payline-glow-stroke soft" points={points} fill="none" />
            <motion.polyline
              className="toro-payline-glow-stroke"
              points={points}
              fill="none"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
            />
          </g>
        )
      })}
    </motion.svg>
  )
}
