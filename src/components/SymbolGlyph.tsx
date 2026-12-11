import type { SlotSymbol } from '../game/types'

const TORO_ART: Record<string, { src: string; motion: string }> = {
  cape: { src: '/symbols/toro/toro-paw.jpg', motion: 'bull-paw' },
  horn: { src: '/symbols/toro/toro-head.jpg', motion: 'bull-head' },
  arena: { src: '/symbols/toro/toro-charge.jpg', motion: 'bull-charge' },
  matador: { src: '/symbols/toro/toro-leap.jpg', motion: 'bull-leap' },
  toro: { src: '/symbols/toro/toro-king.jpg', motion: 'bull-king' },
  book: { src: '/symbols/toro/toro-book.jpg', motion: 'bull-book' },
}

type SymbolGlyphProps = {
  symbol: SlotSymbol
  themeId: string
  compact?: boolean
}

export function SymbolGlyph({ symbol, themeId, compact = false }: SymbolGlyphProps) {
  if (symbol.kind === 'letter') {
    return (
      <span className={`glyph-letter ${compact ? 'is-compact' : ''}`} aria-hidden="true">
        {symbol.glyph}
      </span>
    )
  }

  if (themeId === 'book-of-toro') {
    const art = TORO_ART[symbol.id] ?? (symbol.kind === 'book' ? TORO_ART.book : null)
    if (art) {
      return (
        <span className={`glyph-art ${art.motion} ${compact ? 'is-compact' : ''}`} aria-hidden="true">
          <img src={art.src} alt="" draggable={false} />
        </span>
      )
    }
  }

  return (
    <span className={`glyph-emoji ${symbol.kind} ${compact ? 'is-compact' : ''}`} aria-hidden="true">
      {symbol.glyph}
    </span>
  )
}
