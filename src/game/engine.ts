import type { Grid, SlotSymbol, SlotTheme } from './types'
import { REEL_COUNT, ROW_COUNT } from './types'

export function pickSymbol(symbols: SlotSymbol[], random = Math.random): SlotSymbol {
  const total = symbols.reduce((sum, symbol) => sum + symbol.weight, 0)
  let ticket = random() * total
  for (const symbol of symbols) {
    ticket -= symbol.weight
    if (ticket <= 0) return symbol
  }
  return symbols[symbols.length - 1]
}

/** Build a long strip used for the spinning reel visual */
export function buildStrip(theme: SlotTheme, length = 28): SlotSymbol[] {
  return Array.from({ length }, () => pickSymbol(theme.symbols))
}

export function spinGrid(theme: SlotTheme): Grid {
  return Array.from({ length: REEL_COUNT }, () =>
    Array.from({ length: ROW_COUNT }, () => pickSymbol(theme.symbols)),
  )
}

export type LineWin = {
  row: number
  count: number
  symbol: SlotSymbol
  amount: number
}

export type SpinResult = {
  grid: Grid
  lineWins: LineWin[]
  totalWin: number
}

/** 3 horizontal paylines, left-to-right consecutive matches (min 3) */
export function evaluateGrid(grid: Grid, bet: number): SpinResult {
  const lineWins: LineWin[] = []
  let totalWin = 0

  for (let row = 0; row < ROW_COUNT; row += 1) {
    const first = grid[0][row]
    let count = 1
    for (let reel = 1; reel < REEL_COUNT; reel += 1) {
      if (grid[reel][row].id === first.id) count += 1
      else break
    }
    if (count >= 3) {
      const payoutIndex = Math.min(count, 6) - 3
      const mult = first.payouts[payoutIndex]
      const amount = bet * mult
      lineWins.push({ row, count, symbol: first, amount })
      totalWin += amount
    }
  }

  return { grid, lineWins, totalWin }
}

export function emptyGrid(theme: SlotTheme): Grid {
  return spinGrid(theme)
}
