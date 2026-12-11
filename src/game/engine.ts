import type { Grid, SlotSymbol, SlotTheme } from './types'
import {
  FREE_SPINS_AWARD,
  PAYLINES,
  REEL_COUNT,
  ROW_COUNT,
} from './types'

export function pickSymbol(symbols: SlotSymbol[], random = Math.random): SlotSymbol {
  const total = symbols.reduce((sum, symbol) => sum + symbol.weight, 0)
  let ticket = random() * total
  for (const symbol of symbols) {
    ticket -= symbol.weight
    if (ticket <= 0) return symbol
  }
  return symbols[symbols.length - 1]
}

export function buildStrip(theme: SlotTheme, length = 24): SlotSymbol[] {
  return Array.from({ length }, () => pickSymbol(theme.symbols))
}

export function spinGrid(theme: SlotTheme): Grid {
  return Array.from({ length: REEL_COUNT }, () =>
    Array.from({ length: ROW_COUNT }, () => pickSymbol(theme.symbols)),
  )
}

export function emptyGrid(theme: SlotTheme): Grid {
  return spinGrid(theme)
}

function isWild(symbol: SlotSymbol): boolean {
  return symbol.kind === 'book' || symbol.id === 'wild'
}

export type LineWin = {
  lineIndex: number
  count: number
  symbol: SlotSymbol
  amount: number
  positions: Array<{ reel: number; row: number }>
}

export type SpinOutcome = {
  baseGrid: Grid
  displayGrid: Grid
  lineWins: LineWin[]
  totalWin: number
  scatterCount: number
  scatterWin: number
  freeSpinsTriggered: number
  expandedReels: number[]
  expandingSymbol: SlotSymbol | null
}

function countScatters(grid: Grid): number {
  let count = 0
  for (const reel of grid) {
    for (const cell of reel) {
      if (cell.kind === 'book') count += 1
    }
  }
  return count
}

function applyExpansion(grid: Grid, expanding: SlotSymbol): { grid: Grid; expandedReels: number[] } {
  const next: Grid = grid.map((reel) => reel.map((cell) => cell))
  const expandedReels: number[] = []

  for (let reel = 0; reel < REEL_COUNT; reel += 1) {
    if (!next[reel].some((cell) => cell.id === expanding.id)) continue
    expandedReels.push(reel)
    next[reel] = [expanding, expanding, expanding]
  }

  return { grid: next, expandedReels }
}

function evaluatePaylines(grid: Grid, bet: number): LineWin[] {
  const wins: LineWin[] = []

  PAYLINES.forEach((pattern, lineIndex) => {
    const cells = pattern.map((row, reel) => grid[reel][row])

    let resolved: SlotSymbol | null = null
    let count = 0

    for (let reel = 0; reel < REEL_COUNT; reel += 1) {
      const cell = cells[reel]
      if (!resolved) {
        count += 1
        if (!isWild(cell)) resolved = cell
        continue
      }
      if (cell.id === resolved.id || isWild(cell)) {
        count += 1
      } else {
        break
      }
    }

    if (!resolved) resolved = cells[0]

    if (count >= 3 && resolved) {
      const payoutIndex = Math.min(count, 5) - 3
      const mult = resolved.payouts[payoutIndex]
      const winAmount = bet * Math.max(1, Math.round(mult / 5))
      wins.push({
        lineIndex,
        count,
        symbol: resolved,
        amount: winAmount,
        positions: Array.from({ length: count }, (_, reel) => ({
          reel,
          row: pattern[reel],
        })),
      })
    }
  })

  return wins
}

function scatterPayout(book: SlotSymbol, count: number, bet: number): number {
  if (count < 3) return 0
  const idx = Math.min(count, 5) - 3
  return bet * Math.max(1, Math.round(book.payouts[idx] / 5))
}

export function chooseExpandingSymbol(theme: SlotTheme, random = Math.random): SlotSymbol {
  const pool = theme.symbols.filter((s) => s.kind === 'theme' || s.kind === 'letter')
  return pool[Math.floor(random() * pool.length)]
}

export function applyMysteryMerge(grid: Grid, theme: SlotTheme, random = Math.random): Grid {
  const target = pickSymbol(theme.symbols.filter((s) => s.kind !== 'book'))
  const next = grid.map((reel) => reel.map((cell) => cell))
  let changes = 0
  for (let reel = 0; reel < REEL_COUNT; reel += 1) {
    for (let row = 0; row < ROW_COUNT; row += 1) {
      if (random() < 0.28) {
        next[reel][row] = target
        changes += 1
      }
    }
  }
  return changes > 0 ? next : grid
}

export function applyStickyWilds(grid: Grid, theme: SlotTheme, count: number, random = Math.random): Grid {
  const wild =
    theme.symbols.find((s) => s.id === 'wild') ??
    theme.symbols.find((s) => s.kind === 'book')!
  const next = grid.map((reel) => reel.map((cell) => cell))
  const spots: Array<[number, number]> = []
  for (let reel = 0; reel < REEL_COUNT; reel += 1) {
    for (let row = 0; row < ROW_COUNT; row += 1) spots.push([reel, row])
  }
  for (let i = spots.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[spots[i], spots[j]] = [spots[j], spots[i]]
  }
  spots.slice(0, count).forEach(([reel, row]) => {
    next[reel][row] = wild
  })
  return next
}

export function applyMirrorReels(grid: Grid): Grid {
  const next = grid.map((reel) => reel.map((cell) => cell))
  next[4] = next[0].map((cell) => cell)
  next[3] = next[1].map((cell) => cell)
  return next
}

export function resolveSpin(
  theme: SlotTheme,
  bet: number,
  options?: {
    expandingSymbol?: SlotSymbol | null
    mysteryMerge?: boolean
    stickyWilds?: number
    mirrorReels?: boolean
  },
): SpinOutcome {
  const baseGrid = spinGrid(theme)
  const expandingSymbol = options?.expandingSymbol ?? null

  let displayGrid = baseGrid
  let expandedReels: number[] = []

  if (options?.mysteryMerge) {
    displayGrid = applyMysteryMerge(displayGrid, theme)
  }
  if (options?.stickyWilds && options.stickyWilds > 0) {
    displayGrid = applyStickyWilds(displayGrid, theme, options.stickyWilds)
  }
  if (options?.mirrorReels) {
    displayGrid = applyMirrorReels(displayGrid)
  }

  if (expandingSymbol) {
    const expanded = applyExpansion(displayGrid, expandingSymbol)
    displayGrid = expanded.grid
    expandedReels = expanded.expandedReels
  }

  const lineWins = evaluatePaylines(displayGrid, bet)
  const scatterCount = countScatters(baseGrid)
  const book = theme.symbols.find((s) => s.kind === 'book')!
  const scatterWin = scatterPayout(book, scatterCount, bet)
  const freeSpinsTriggered = scatterCount >= 3 ? FREE_SPINS_AWARD : 0
  const totalWin = lineWins.reduce((sum, w) => sum + w.amount, 0) + scatterWin

  return {
    baseGrid,
    displayGrid,
    lineWins,
    totalWin,
    scatterCount,
    scatterWin,
    freeSpinsTriggered,
    expandedReels,
    expandingSymbol,
  }
}
