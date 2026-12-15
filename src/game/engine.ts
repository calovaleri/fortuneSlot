import {
  buildWeightedStrip,
  getPayoutScale,
  getReelStrips,
  stopFromStrip,
} from './reelStrips'
import { getSlotMath } from './slotConfig'
import type { Grid, SlotSymbol, SlotTheme } from './types'
import { PAYLINES, REEL_COUNT, ROW_COUNT } from './types'

export function pickSymbol(symbols: SlotSymbol[], random = Math.random): SlotSymbol {
  const total = symbols.reduce((sum, symbol) => sum + symbol.weight, 0)
  let ticket = random() * total
  for (const symbol of symbols) {
    ticket -= symbol.weight
    if (ticket <= 0) return symbol
  }
  return symbols[symbols.length - 1]
}

/** Strip blur UI — stesso generatore pesato */
export function buildStrip(theme: SlotTheme, length = 24): SlotSymbol[] {
  return buildWeightedStrip(theme, length)
}

export function spinGrid(theme: SlotTheme, random = Math.random): Grid {
  const strips = getReelStrips(theme)
  return strips.map((strip) => stopFromStrip(strip, random))
}

export function emptyGrid(theme: SlotTheme): Grid {
  return spinGrid(theme)
}

/** Solo il simbolo Wild sostituisce — lo Scatter/Book NON è wild. */
function isWild(symbol: SlotSymbol): boolean {
  return symbol.id === 'wild'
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

function minMatchFor(symbol: SlotSymbol, themeId: string): number {
  const math = getSlotMath(themeId)
  if (symbol.kind === 'letter') return math.lowSymbolMinMatch
  if (symbol.id === 'wild') return 3
  return math.midSymbolMinMatch
}

/**
 * Linee L→R, 3+ (o 4+ per lettere).
 * amount = (puntata / nLinee) × moltiplicatore.
 */
export function evaluatePaylines(grid: Grid, bet: number, themeId = ''): LineWin[] {
  const wins: LineWin[] = []
  const lineCount = Math.max(1, PAYLINES.length)
  const betPerLine = bet / lineCount
  const payoutScale = themeId ? getPayoutScale(themeId) : 1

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

    if (!resolved) {
      // Linea di soli wild → paga come wild se presente
      const wildCell = cells.find((c) => c.id === 'wild') ?? cells[0]
      resolved = wildCell
    }

    const need = minMatchFor(resolved, themeId)
    if (count >= need && resolved) {
      const payoutIndex = Math.min(count, 5) - 3
      const baseMult = resolved.payouts[payoutIndex]
      if (baseMult <= 0) return
      const mult = baseMult * payoutScale
      const winAmount = Number((betPerLine * mult).toFixed(4))
      if (winAmount > 0) {
        wins.push({
          lineIndex,
          count,
          symbol: resolved,
          amount: Number(winAmount.toFixed(2)),
          positions: Array.from({ length: count }, (_, reel) => ({
            reel,
            row: pattern[reel],
          })),
        })
      }
    }
  })

  return wins
}

/** Scatter: moltiplicatore sulla puntata totale (non per linea). */
function scatterPayout(book: SlotSymbol, count: number, bet: number, themeId = ''): number {
  if (count < 3) return 0
  const idx = Math.min(count, 5) - 3
  const scale = themeId ? getPayoutScale(themeId) : 1
  return Number((bet * book.payouts[idx] * scale).toFixed(2))
}

export function chooseExpandingSymbol(theme: SlotTheme, random = Math.random): SlotSymbol {
  const pool = theme.symbols.filter((s) => s.kind === 'theme' || s.kind === 'letter')
  return pool[Math.floor(random() * pool.length)]
}

export function applyMysteryMerge(grid: Grid, theme: SlotTheme, random = Math.random): Grid {
  const pool = theme.symbols.filter((s) => s.kind === 'letter' || s.kind === 'theme')
  const target = pickSymbol(pool.length ? pool : theme.symbols, random)
  const next = grid.map((reel) => reel.map((cell) => cell))
  let changes = 0
  for (let reel = 0; reel < REEL_COUNT; reel += 1) {
    for (let row = 0; row < ROW_COUNT; row += 1) {
      if (random() < 0.08) {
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
    random?: () => number
  },
): SpinOutcome {
  const random = options?.random ?? Math.random
  const math = getSlotMath(theme.id)
  const baseGrid = spinGrid(theme, random)
  const expandingSymbol = options?.expandingSymbol ?? null

  let displayGrid = baseGrid
  let expandedReels: number[] = []

  if (options?.mysteryMerge) {
    displayGrid = applyMysteryMerge(displayGrid, theme, random)
  }
  if (options?.stickyWilds && options.stickyWilds > 0) {
    displayGrid = applyStickyWilds(displayGrid, theme, options.stickyWilds, random)
  }
  if (options?.mirrorReels) {
    displayGrid = applyMirrorReels(displayGrid)
  }

  if (expandingSymbol) {
    const expanded = applyExpansion(displayGrid, expandingSymbol)
    displayGrid = expanded.grid
    expandedReels = expanded.expandedReels
  }

  const lineWins = evaluatePaylines(displayGrid, bet, theme.id)
  const scatterCount = countScatters(baseGrid)
  const book = theme.symbols.find((s) => s.kind === 'book')!
  const scatterWin = scatterPayout(book, scatterCount, bet, theme.id)
  const freeSpinsTriggered = scatterCount >= 3 ? math.freeSpinsAward : 0

  const featureMult = expandingSymbol ? math.freeSpinsWinMult : 1
  const raw =
    lineWins.reduce((sum, w) => sum + w.amount, 0) * featureMult + scatterWin * featureMult
  const totalWin = Number(raw.toFixed(2))

  return {
    baseGrid,
    displayGrid,
    lineWins,
    totalWin,
    scatterCount,
    scatterWin: Number((scatterWin * featureMult).toFixed(2)),
    freeSpinsTriggered,
    expandedReels,
    expandingSymbol,
  }
}
