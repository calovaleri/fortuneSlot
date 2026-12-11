export type LetterId = '10' | 'J' | 'Q' | 'K' | 'A'

export type SymbolId = LetterId | string

export type SlotSymbol = {
  id: SymbolId
  label: string
  glyph: string
  kind: 'letter' | 'theme'
  weight: number
  /** Multipliers for 3 / 4 / 5 / 6 of a kind on a payline */
  payouts: [number, number, number, number]
}

export type SlotTheme = {
  id: string
  name: string
  tagline: string
  ambience: string
  accent: string
  accentSoft: string
  panel: string
  glow: string
  backdrop: string
  symbols: SlotSymbol[]
}

export type Grid = SlotSymbol[][] // [reel][row] — 6 reels × 3 rows

export const REEL_COUNT = 6
export const ROW_COUNT = 3
export const BET_OPTIONS = [10, 25, 50, 100, 250] as const
export const STARTING_CREDITS = 2500
export const SYMBOL_HEIGHT = 84
