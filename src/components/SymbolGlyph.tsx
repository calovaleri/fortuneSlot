import { resolveArt } from '../game/artMap'
import type { SlotSymbol } from '../game/types'

type SymbolGlyphProps = {
  symbol: SlotSymbol
  themeId: string
  compact?: boolean
}

export function SymbolGlyph({ symbol, themeId, compact = false }: SymbolGlyphProps) {
  const src = resolveArt(themeId, symbol.id)

  if (src) {
    return (
      <span
        className={`glyph-art glyph-premium ${symbol.kind} ${compact ? 'is-compact' : ''} motion-${symbol.id}`}
        aria-hidden="true"
      >
        <img src={src} alt="" draggable={false} />
      </span>
    )
  }

  // Fallback tipografico solo se manca l'asset
  if (symbol.kind === 'letter') {
    return (
      <span className={`glyph-letter ${compact ? 'is-compact' : ''}`} aria-hidden="true">
        {symbol.glyph}
      </span>
    )
  }

  return (
    <span className={`glyph-letter ${compact ? 'is-compact' : ''}`} aria-hidden="true">
      ?
    </span>
  )
}
