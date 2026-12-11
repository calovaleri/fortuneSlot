import { useEffect, useMemo, useState } from 'react'
import { buildStrip } from '../game/engine'
import type { SlotSymbol, SlotTheme } from '../game/types'

type ReelColumnProps = {
  theme: SlotTheme
  symbols: SlotSymbol[]
  spinning: boolean
  stopDelayMs: number
  highlightRows: number[]
  reelIndex: number
  onStopped: (reelIndex: number) => void
}

export function ReelColumn({
  theme,
  symbols,
  spinning,
  stopDelayMs,
  highlightRows,
  reelIndex,
  onStopped,
}: ReelColumnProps) {
  const [phase, setPhase] = useState<'idle' | 'spin' | 'land'>('idle')
  const blurStrip = useMemo(() => buildStrip(theme, 18), [theme, spinning])

  useEffect(() => {
    if (!spinning) {
      setPhase('idle')
      return
    }

    setPhase('spin')
    const stopTimer = window.setTimeout(() => {
      setPhase('land')
      onStopped(reelIndex)
    }, stopDelayMs)

    return () => window.clearTimeout(stopTimer)
  }, [spinning, stopDelayMs, onStopped, reelIndex])

  return (
    <div className="reel-column">
      <div className="reel-window">
        {phase === 'spin' ? (
          <div className="reel-strip is-spinning" aria-hidden="true">
            {[...blurStrip, ...blurStrip].map((symbol, index) => (
              <div
                key={`spin-${index}`}
                className={`reel-cell ${symbol.kind === 'letter' ? 'is-letter' : 'is-theme'}`}
              >
                <span className="reel-glyph">{symbol.glyph}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className={`reel-strip ${phase === 'land' ? 'is-landing' : ''}`}>
            {symbols.map((symbol, row) => (
              <div
                key={`${symbol.id}-${row}-${symbol.glyph}`}
                className={[
                  'reel-cell',
                  symbol.kind === 'letter' ? 'is-letter' : 'is-theme',
                  highlightRows.includes(row) ? 'is-win' : '',
                ].join(' ')}
              >
                <span className="reel-glyph">{symbol.glyph}</span>
                <span className="reel-name">{symbol.label}</span>
              </div>
            ))}
          </div>
        )}
        <div className="reel-shine" aria-hidden="true" />
        <div className="reel-line reel-line-top" aria-hidden="true" />
        <div className="reel-line reel-line-mid" aria-hidden="true" />
        <div className="reel-line reel-line-bot" aria-hidden="true" />
      </div>
    </div>
  )
}
