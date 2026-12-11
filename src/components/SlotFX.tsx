import { formatEuro } from '../game/money'
import type { SlotSymbol } from '../game/types'
import { SymbolGlyph } from './SymbolGlyph'

type SlotFXProps = {
  mode: 'none' | 'win' | 'bigwin' | 'freespins' | 'expand' | 'scatter' | 'event'
  themeId?: string
  expandingSymbol?: SlotSymbol | null
  amount?: number
  eventLabel?: string
}

export function SlotFX({
  mode,
  themeId = '',
  expandingSymbol,
  amount = 0,
  eventLabel = '',
}: SlotFXProps) {
  if (mode === 'none') return null

  return (
    <div className={`slot-fx mode-${mode}`} aria-live="polite">
      <div className="slot-fx-burst" aria-hidden="true" />
      <div className="slot-fx-ring" aria-hidden="true" />
      {mode === 'freespins' && (
        <div className="slot-fx-banner">
          <p className="slot-fx-kicker">3+ LIBRI</p>
          <h3>FREE SPINS</h3>
          <p>Simbolo speciale in arrivo</p>
        </div>
      )}
      {mode === 'expand' && expandingSymbol && (
        <div className="slot-fx-banner">
          <p className="slot-fx-kicker">SIMBOLO ESPANDENTE</p>
          <h3 className="slot-fx-expand-symbol">
            <SymbolGlyph symbol={expandingSymbol} themeId={themeId} />
          </h3>
        </div>
      )}
      {mode === 'scatter' && (
        <div className="slot-fx-banner">
          <p className="slot-fx-kicker">SCATTER</p>
          <h3>LIBRO ATTIVO</h3>
        </div>
      )}
      {mode === 'event' && (
        <div className="slot-fx-banner">
          <p className="slot-fx-kicker">EVENTO</p>
          <h3>{eventLabel || 'Evento speciale'}</h3>
        </div>
      )}
      {(mode === 'win' || mode === 'bigwin') && (
        <div className="slot-fx-banner">
          <p className="slot-fx-kicker">{mode === 'bigwin' ? 'BIG WIN' : 'VINCITA'}</p>
          <h3>+{formatEuro(amount)}</h3>
        </div>
      )}
    </div>
  )
}
