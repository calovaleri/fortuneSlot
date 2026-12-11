export type SymbolId =
  | 'cherry'
  | 'lemon'
  | 'bell'
  | 'bar'
  | 'diamond'
  | 'seven'

export type SlotSymbol = {
  id: SymbolId
  label: string
  emoji: string
  weight: number
  payout: number
}

export const SYMBOLS: SlotSymbol[] = [
  { id: 'cherry', label: 'Ciliegia', emoji: '🍒', weight: 28, payout: 2 },
  { id: 'lemon', label: 'Limone', emoji: '🍋', weight: 24, payout: 3 },
  { id: 'bell', label: 'Campana', emoji: '🔔', weight: 18, payout: 5 },
  { id: 'bar', label: 'BAR', emoji: '▮', weight: 14, payout: 8 },
  { id: 'diamond', label: 'Diamante', emoji: '💎', weight: 10, payout: 15 },
  { id: 'seven', label: 'Sette', emoji: '7️⃣', weight: 6, payout: 50 },
]

export const BET_OPTIONS = [10, 25, 50, 100] as const
export const STARTING_CREDITS = 1000
export const REEL_COUNT = 3

export function pickSymbol(random = Math.random): SlotSymbol {
  const total = SYMBOLS.reduce((sum, symbol) => sum + symbol.weight, 0)
  let ticket = random() * total
  for (const symbol of SYMBOLS) {
    ticket -= symbol.weight
    if (ticket <= 0) return symbol
  }
  return SYMBOLS[SYMBOLS.length - 1]
}

export function evaluateWin(reels: SlotSymbol[], bet: number): number {
  const [a, b, c] = reels
  if (a.id === b.id && b.id === c.id) {
    return bet * a.payout
  }
  if (a.id === b.id || b.id === c.id || a.id === c.id) {
    const pair = a.id === b.id ? a : b.id === c.id ? b : a
    return Math.floor(bet * Math.max(1, pair.payout / 4))
  }
  return 0
}
