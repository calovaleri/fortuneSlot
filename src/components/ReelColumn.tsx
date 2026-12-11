import { useEffect, useMemo, useState } from 'react'
import { buildStrip } from '../game/engine'
import type { SlotSymbol, SlotTheme } from '../game/types'

type ReelColumnProps = {
  theme: SlotTheme
  symbols: SlotSymbol[]
  spinning: boolean
  stopDelayMs: number
  highlightCells: number[]
  expanded: boolean
  expanding: boolean
  reelIndex: number
  onStopped: (reelIndex: number) => void
}

export function ReelColumn({
  theme,
  symbols,
  spinning,
  stopDelayMs,
  highlightCells,
  expanded,
  expanding,
  reelIndex,
  onStopped,
}: ReelColumnProps) {
  const [phase, setPhase] = useState<'idle' | 'spin' | 'land'>('idle')
  const blurStrip = useMemo(() => buildStrip(theme, 20), [theme, spinning])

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
    <div className={`reel-column ${expanded ? 'is-expanded' : ''} ${expanding ? 'is-expanding' : ''}`}>
      <div className="reel-window">
        {phase === 'spin' ? (
          <div className="reel-strip is-spinning" aria-hidden="true">
            {[...blurStrip, ...blurStrip].map((symbol, index) => (
              <div
                key={`spin-${index}`}
                className={`reel-cell ${symbol.kind}`}
              >
                <span className="reel-glyph">{symbol.glyph}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className={`reel-strip ${phase === 'land' ? 'is-landing' : ''}`}>
            {symbols.map((symbol, row) => (
              <div
                key={`${symbol.id}-${row}-${symbol.glyph}-${expanded}`}
                className={[
                  'reel-cell',
                  symbol.kind,
                  highlightCells.includes(row) ? 'is-win' : '',
                  symbol.kind === 'book' ? 'is-book-pulse' : '',
                  expanded ? 'is-expand-cell' : '',
                ].join(' ')}
              >
                <span className="reel-glyph">{symbol.glyph}</span>
                <span className="reel-name">{symbol.label}</span>
              </div>
            ))}
          </div>
        )}
        <div className="reel-shine" aria-hidden="true" />
        <div className="reel-line reel-line-a" aria-hidden="true" />
        <div className="reel-line reel-line-b" aria-hidden="true" />
      </div>
    </div>
  )
}
