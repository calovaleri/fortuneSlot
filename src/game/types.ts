export type LetterId = '10' | 'J' | 'Q' | 'K' | 'A'

export type SymbolId = LetterId | 'book' | string

export type SlotSymbol = {
  id: SymbolId
  label: string
  glyph: string
  kind: 'letter' | 'theme' | 'book'
  weight: number
  /** Multipliers for 3 / 4 / 5 of a kind on a payline */
  payouts: [number, number, number]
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
  bookLabel: string
  symbols: SlotSymbol[]
}

/** grid[reel][row] — 5 reels × 3 rows */
export type Grid = SlotSymbol[][]

export const REEL_COUNT = 5
export const ROW_COUNT = 3
export const STARTING_BALANCE = 0
export const SYMBOL_HEIGHT = 88

/** Re-export math config (single source of truth) */
export { FREE_SPINS_AWARD, MAX_BET, MIN_BET } from './slotConfig'

/** 10 paylines Book-style (5×3) */
export const PAYLINES: number[][] = [
  [1, 1, 1, 1, 1], // centro
  [0, 0, 0, 0, 0], // alto
  [2, 2, 2, 2, 2], // basso
  [0, 1, 2, 1, 0], // V
  [2, 1, 0, 1, 2], // ^
  [0, 0, 1, 2, 2],
  [2, 2, 1, 0, 0],
  [1, 0, 0, 0, 1],
  [1, 2, 2, 2, 1],
  [0, 1, 1, 1, 0],
]
