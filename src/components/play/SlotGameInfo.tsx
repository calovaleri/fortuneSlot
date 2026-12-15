import { resolveArt } from '../../game/artMap'
import { EVENT_CATALOG, THEME_EVENTS } from '../../game/events'
import type { SlotTheme } from '../../game/types'
import { SymbolGlyph } from '../SymbolGlyph'

export function SlotGameInfo({ theme }: { theme: SlotTheme }) {
  const roomEvents = THEME_EVENTS[theme.id] ?? ['book_expand']
  const letterSymbols = theme.symbols.filter((s) => s.kind === 'letter')
  const themeSymbols = theme.symbols.filter((s) => s.kind === 'theme')
  const book = theme.symbols.find((s) => s.kind === 'book')
  const bookArt = resolveArt(theme.id, 'book')

  return (
    <div className="slot-game-info">
      <p>{theme.tagline}</p>

      <h3 style={{ marginTop: '1rem' }}>Eventi</h3>
      <ul style={{ margin: 0, paddingLeft: '1.1rem' }}>
        {roomEvents.map((id) => (
          <li key={id}>
            <strong>{EVENT_CATALOG[id].name}</strong> — {EVENT_CATALOG[id].blurb}
          </li>
        ))}
      </ul>

      <h3 style={{ marginTop: '1rem' }}>Legenda</h3>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.45rem' }}>
        {[...letterSymbols, ...themeSymbols].map((symbol) => (
          <li
            key={symbol.id}
            style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}
          >
            <SymbolGlyph symbol={symbol} themeId={theme.id} compact />
            <span>
              {symbol.label}: ×{symbol.payouts.join('/')}
            </span>
          </li>
        ))}
      </ul>

      {book ? (
        <div style={{ marginTop: '1rem', display: 'grid', gap: '0.45rem' }}>
          <h3>Libro</h3>
          {bookArt ? (
            <img src={bookArt} alt="" width={56} height={56} style={{ objectFit: 'contain' }} />
          ) : null}
          <p>
            <strong>{book.label}</strong>: wild + scatter. 3+ libri = free spins con simbolo
            espandente.
          </p>
        </div>
      ) : null}
    </div>
  )
}
