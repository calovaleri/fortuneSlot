import { memo } from 'react'
import { resolveArt } from '../game/artMap'
import { THEME_LETTER_STYLES } from '../game/letterStyles'
import type { SlotSymbol } from '../game/types'

type SymbolGlyphProps = {
  symbol: SlotSymbol
  themeId: string
  compact?: boolean
}

function SymbolGlyphInner({ symbol, themeId, compact = false }: SymbolGlyphProps) {
  if (symbol.kind === 'letter') {
    const palette = THEME_LETTER_STYLES[themeId]
    const color = palette?.colors[symbol.id as '10' | 'J' | 'Q' | 'K' | 'A'] ?? '#f6df9a'
    const skin = palette?.skin ?? 'carved'
    return (
      <span
        className={`glyph-letter letter-skin-${skin} ${compact ? 'is-compact' : ''}`}
        style={{ color, textShadow: compact ? undefined : `0 0 12px ${color}88` }}
        aria-hidden="true"
      >
        {symbol.glyph}
      </span>
    )
  }

  const src = resolveArt(themeId, symbol.id)
  if (src) {
    return (
      <span
        className={`glyph-art glyph-premium ${symbol.kind} ${compact ? 'is-compact' : ''} motion-${symbol.id}`}
        aria-hidden="true"
      >
        <img
          src={src}
          alt=""
          draggable={false}
          decoding="async"
          loading={compact ? 'eager' : 'lazy'}
        />
      </span>
    )
  }

  return (
    <span className={`glyph-letter ${compact ? 'is-compact' : ''}`} aria-hidden="true">
      ?
    </span>
  )
}

export const SymbolGlyph = memo(SymbolGlyphInner)
