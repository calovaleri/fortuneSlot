import { SYMBOLS } from '../game/symbols'

export function Paytable() {
  return (
    <section className="rise-in mx-auto w-full max-w-xl px-4 pb-10" style={{ animationDelay: '120ms' }}>
      <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg tracking-[0.2em] text-[var(--gold)] uppercase">
        Tabella vincite
      </h2>
      <p className="mb-4 text-sm text-[var(--muted)]">
        Tre simboli uguali pagano il moltiplicatore sulla puntata. Due uguali danno un premio minore.
      </p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
        {SYMBOLS.map((symbol) => (
          <li
            key={symbol.id}
            className="flex items-center justify-between border-b border-[var(--panel-edge)]/60 py-2 text-sm"
          >
            <span className="flex items-center gap-2">
              <span aria-hidden="true">{symbol.emoji}</span>
              <span>{symbol.label}</span>
            </span>
            <span className="font-semibold text-[var(--gold-soft)]">×{symbol.payout}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
