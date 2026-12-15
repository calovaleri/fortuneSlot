import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { buildStrip } from '../game/engine'
import { playReelStop } from '../game/sounds'
import type { SlotSymbol, SlotTheme } from '../game/types'
import { SymbolGlyph } from './SymbolGlyph'

type ReelColumnProps = {
  theme: SlotTheme
  symbols: SlotSymbol[]
  /** Stato isSpinning individuale del rullo */
  spinning: boolean
  /** Usato solo se autoStop=true (timer interno) */
  stopDelayMs?: number
  /** Se false, lo stop è guidato dal parent (spinning → false) */
  autoStop?: boolean
  highlightCells: number[]
  pulseWin?: boolean
  expanded: boolean
  expanding: boolean
  reelIndex: number
  soundEnabled?: boolean
  /** Suono stop dedicato (Howler); se assente usa fallback Web Audio */
  onReelStopSound?: (reelIndex: number) => void
  onStopped: (reelIndex: number) => void
}

export function ReelColumn({
  theme,
  symbols,
  spinning,
  stopDelayMs = 800,
  autoStop = true,
  highlightCells,
  pulseWin = false,
  expanded,
  expanding,
  reelIndex,
  soundEnabled = true,
  onReelStopSound,
  onStopped,
}: ReelColumnProps) {
  const [phase, setPhase] = useState<'idle' | 'spin' | 'land'>('idle')
  const wasSpinningRef = useRef(false)
  const blurStrip = useMemo(() => {
    const mobile =
      typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches
    return buildStrip(theme, mobile ? 10 : 24)
  }, [theme, spinning])

  const landReel = () => {
    setPhase('land')
    if (onReelStopSound) onReelStopSound(reelIndex)
    else playReelStop(soundEnabled, reelIndex)
    onStopped(reelIndex)
  }

  useEffect(() => {
    if (spinning) {
      wasSpinningRef.current = true
      setPhase('spin')

      if (!autoStop) return undefined

      const stopTimer = window.setTimeout(() => {
        wasSpinningRef.current = false
        landReel()
      }, stopDelayMs)

      return () => window.clearTimeout(stopTimer)
    }

    if (wasSpinningRef.current) {
      wasSpinningRef.current = false
      landReel()
      return undefined
    }

    setPhase('idle')
    return undefined
    // landReel closes over latest sound/onStopped; deps cover those
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinning, stopDelayMs, autoStop, onStopped, reelIndex, soundEnabled])

  return (
    <div
      className={`reel-column ${expanded ? 'is-expanded' : ''} ${expanding ? 'is-expanding' : ''} ${phase === 'spin' ? 'is-whirling' : ''} ${phase === 'land' ? 'is-bouncing' : ''}`}
      style={{ '--reel-i': reelIndex } as CSSProperties}
    >
      <div className="reel-window">
        {phase === 'spin' ? (
          <div className="reel-strip is-spinning" aria-hidden="true">
            {[...blurStrip, ...blurStrip].map((symbol, index) => (
              <div key={`spin-${index}`} className={`reel-cell ${symbol.kind} is-blur-spin`}>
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
