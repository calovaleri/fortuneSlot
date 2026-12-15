import { memo, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { buildStrip } from '../game/engine'
import { isLowSlotPerf, isMobileSlotViewport } from '../game/slotPerf'
import { playReelStop } from '../game/sounds'
import type { SlotSymbol, SlotTheme } from '../game/types'
import { SymbolGlyph } from './SymbolGlyph'

type ReelColumnProps = {
  theme: SlotTheme
  symbols: SlotSymbol[]
  spinning: boolean
  stopDelayMs?: number
  autoStop?: boolean
  highlightCells: number[]
  pulseWin?: boolean
  expanded: boolean
  expanding: boolean
  reelIndex: number
  soundEnabled?: boolean
  onReelStopSound?: (reelIndex: number) => void
  onStopped: (reelIndex: number) => void
}

function ReelColumnInner({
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
  const onStoppedRef = useRef(onStopped)
  const onReelStopSoundRef = useRef(onReelStopSound)
  onStoppedRef.current = onStopped
  onReelStopSoundRef.current = onReelStopSound

  const spinStrip = useMemo(() => {
    const lite = isMobileSlotViewport() || isLowSlotPerf()
    const len = lite ? 8 : 24
    const strip = buildStrip(theme, len)
    // Mobile: una sola passata (meno DOM); desktop: doppia per loop CSS
    return lite ? strip : [...strip, ...strip]
  }, [theme, spinning])

  const landReel = () => {
    setPhase('land')
    if (onReelStopSoundRef.current) onReelStopSoundRef.current(reelIndex)
    else playReelStop(soundEnabled, reelIndex)
    onStoppedRef.current(reelIndex)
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinning, stopDelayMs, autoStop, reelIndex, soundEnabled])

  const liteSpin = phase === 'spin' && (isMobileSlotViewport() || isLowSlotPerf())

  return (
    <div
      className={`reel-column ${expanded ? 'is-expanded' : ''} ${expanding ? 'is-expanding' : ''} ${phase === 'spin' ? 'is-whirling' : ''} ${phase === 'land' ? 'is-bouncing' : ''}`}
      style={{ '--reel-i': reelIndex } as CSSProperties}
    >
      <div className="reel-window">
        {phase === 'spin' ? (
          <div className="reel-strip is-spinning" aria-hidden="true">
            {spinStrip.map((symbol, index) => (
              <div
                key={`spin-${index}`}
                className={`reel-cell ${symbol.kind}${liteSpin ? ' is-spin-lite' : ' is-blur-spin'}`}
              >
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
        {!liteSpin ? (
          <>
            <div className="reel-shine" aria-hidden="true" />
            <div className="reel-motion-blur" aria-hidden="true" />
            <div className="reel-line reel-line-a" aria-hidden="true" />
            <div className="reel-line reel-line-b" aria-hidden="true" />
          </>
        ) : null}
      </div>
    </div>
  )
}

export const ReelColumn = memo(ReelColumnInner)
