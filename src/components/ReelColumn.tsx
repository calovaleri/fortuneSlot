import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { buildStrip } from '../game/engine'
import { playReelStop } from '../game/sounds'
import type { SlotSymbol, SlotTheme } from '../game/types'
import { SymbolGlyph } from './SymbolGlyph'

type ReelColumnProps = {
  theme: SlotTheme
  symbols: SlotSymbol[]
  spinning: boolean
  stopDelayMs: number
  highlightCells: number[]
  pulseWin?: boolean
  expanded: boolean
  expanding: boolean
  reelIndex: number
  soundEnabled?: boolean
  onStopped: (reelIndex: number) => void
}

export function ReelColumn({
  theme,
  symbols,
  spinning,
  stopDelayMs,
  highlightCells,
  pulseWin = false,
  expanded,
  expanding,
  reelIndex,
  soundEnabled = true,
  onStopped,
}: ReelColumnProps) {
  const [phase, setPhase] = useState<'idle' | 'spin' | 'land'>('idle')
  const blurStrip = useMemo(() => buildStrip(theme, 24), [theme, spinning])

  useEffect(() => {
    if (!spinning) {
      setPhase('idle')
      return
    }

    setPhase('spin')
    const stopTimer = window.setTimeout(() => {
      setPhase('land')
      playReelStop(soundEnabled, reelIndex)
      onStopped(reelIndex)
    }, stopDelayMs)

    return () => window.clearTimeout(stopTimer)
  }, [spinning, stopDelayMs, onStopped, reelIndex, soundEnabled])

  return (
    <div
      className={`reel-column ${expanded ? 'is-expanded' : ''} ${expanding ? 'is-expanding' : ''} ${phase === 'spin' ? 'is-whirling' : ''}`}
      style={{ '--reel-i': reelIndex } as CSSProperties}
    >
      <div className="reel-window">
        {phase === 'spin' ? (
          <div className="reel-strip is-spinning" aria-hidden="true">
            {[...blurStrip, ...blurStrip].map((symbol, index) => (
              <div key={`spin-${index}`} className={`reel-cell ${symbol.kind}`}>
                <SymbolGlyph symbol={symbol} themeId={theme.id} compact />
              </div>
            ))}
          </div>
        ) : (
          <div className={`reel-strip ${phase === 'land' ? 'is-landing' : ''}`}>
            {symbols.map((symbol, row) => (
              <div
                key={`${symbol.id}-${row}-${expanded}`}
                className={[
                  'reel-cell',
                  symbol.kind,
                  highlightCells.includes(row) ? 'is-win' : '',
                  pulseWin && highlightCells.includes(row) ? 'is-toro-pulse' : '',
                  symbol.kind === 'book' ? 'is-book-pulse' : '',
                  expanded ? 'is-expand-cell' : '',
                ].join(' ')}
                aria-label={symbol.label}
              >
                <SymbolGlyph symbol={symbol} themeId={theme.id} />
              </div>
            ))}
          </div>
        )}
        <div className="reel-shine" aria-hidden="true" />
        <div className="reel-motion-blur" aria-hidden="true" />
        <div className="reel-line reel-line-a" aria-hidden="true" />
        <div className="reel-line reel-line-b" aria-hidden="true" />
      </div>
    </div>
  )
}
