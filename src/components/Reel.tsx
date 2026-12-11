import type { SlotSymbol } from '../game/symbols'

type ReelProps = {
  symbol: SlotSymbol
  spinning: boolean
  delayMs: number
  highlight: boolean
}

export function Reel({ symbol, spinning, delayMs, highlight }: ReelProps) {
  return (
    <div
      className={[
        'relative flex h-28 w-24 items-center justify-center overflow-hidden rounded-sm border sm:h-36 sm:w-28',
        highlight
          ? 'border-[var(--gold)] bg-[#123526] win-flash'
          : 'border-[var(--panel-edge)] bg-[#0a1c14]',
      ].join(' ')}
      style={{ animationDelay: `${delayMs}ms` }}
      aria-label={symbol.label}
    >
      <div
        className={[
          'flex flex-col items-center gap-1 text-center transition-transform',
          spinning ? 'reel-spinning' : '',
        ].join(' ')}
      >
        <span className="text-4xl sm:text-5xl" aria-hidden="true">
          {symbol.emoji}
        </span>
        <span className="font-[family-name:var(--font-display)] text-[10px] tracking-[0.18em] text-[var(--gold-soft)] uppercase sm:text-xs">
          {symbol.label}
        </span>
      </div>
    </div>
  )
}
