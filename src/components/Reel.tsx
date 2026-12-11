import type { AnimationStyle, SlotSymbol } from '../game/symbols'

type ReelProps = {
  symbol: SlotSymbol
  spinning: boolean
  animation: AnimationStyle
  highlight: boolean
  index: number
}

const spinClass: Record<AnimationStyle, string> = {
  blur: 'anim-blur',
  bounce: 'anim-bounce',
  cascade: 'anim-cascade',
  flip: 'anim-flip',
  neon: 'anim-neon',
  orbit: 'anim-orbit',
}

const landClass: Record<AnimationStyle, string> = {
  blur: 'land-blur',
  bounce: 'land-bounce',
  cascade: 'land-cascade',
  flip: 'land-flip',
  neon: 'land-neon',
  orbit: 'land-orbit',
}

export function Reel({ symbol, spinning, animation, highlight, index }: ReelProps) {
  return (
    <div
      className={[
        'reel-frame relative flex h-28 w-24 items-center justify-center overflow-hidden sm:h-36 sm:w-28',
        highlight ? 'reel-win' : '',
      ].join(' ')}
      style={{ animationDelay: `${index * 70}ms` }}
      aria-label={symbol.label}
    >
      <div
        key={`${symbol.id}-${spinning ? 'spin' : 'stop'}-${symbol.label}`}
        className={[
          'reel-face flex flex-col items-center gap-1 text-center',
          spinning ? spinClass[animation] : landClass[animation],
        ].join(' ')}
        style={{ animationDelay: `${index * 90}ms` }}
      >
        <span className="text-4xl sm:text-5xl" aria-hidden="true">
          {symbol.emoji}
        </span>
        <span className="reel-label font-[family-name:var(--font-display)] text-[10px] tracking-[0.18em] uppercase sm:text-xs">
          {symbol.label}
        </span>
      </div>
    </div>
  )
}
