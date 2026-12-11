export type SymbolId =
  | 'cherry'
  | 'lemon'
  | 'bell'
  | 'bar'
  | 'diamond'
  | 'seven'
  | 'star'
  | 'clover'
  | 'coin'
  | 'crown'

export type SlotSymbol = {
  id: SymbolId
  label: string
  emoji: string
  weight: number
  payout: number
}

export type AnimationStyle =
  | 'blur'
  | 'bounce'
  | 'cascade'
  | 'flip'
  | 'neon'
  | 'orbit'

export type SlotTheme = {
  id: string
  name: string
  tagline: string
  animation: AnimationStyle
  accent: string
  accentSoft: string
  panel: string
  glow: string
  symbols: SlotSymbol[]
}

const CLASSIC: SlotSymbol[] = [
  { id: 'cherry', label: 'Ciliegia', emoji: '🍒', weight: 28, payout: 2 },
  { id: 'lemon', label: 'Limone', emoji: '🍋', weight: 24, payout: 3 },
  { id: 'bell', label: 'Campana', emoji: '🔔', weight: 18, payout: 5 },
  { id: 'bar', label: 'BAR', emoji: '⬛', weight: 14, payout: 8 },
  { id: 'diamond', label: 'Diamante', emoji: '💎', weight: 10, payout: 15 },
  { id: 'seven', label: 'Sette', emoji: '7️⃣', weight: 6, payout: 50 },
]

const FRUIT: SlotSymbol[] = [
  { id: 'cherry', label: 'Ciliegia', emoji: '🍒', weight: 26, payout: 2 },
  { id: 'lemon', label: 'Limone', emoji: '🍋', weight: 22, payout: 3 },
  { id: 'star', label: 'Uva', emoji: '🍇', weight: 18, payout: 4 },
  { id: 'bell', label: 'Anguria', emoji: '🍉', weight: 16, payout: 6 },
  { id: 'diamond', label: 'Ananas', emoji: '🍍', weight: 12, payout: 12 },
  { id: 'seven', label: 'Jackpot', emoji: '🎰', weight: 6, payout: 40 },
]

const NEON: SlotSymbol[] = [
  { id: 'coin', label: 'Chip', emoji: '🪙', weight: 24, payout: 2 },
  { id: 'star', label: 'Stella', emoji: '⭐', weight: 22, payout: 4 },
  { id: 'diamond', label: 'Cristallo', emoji: '💠', weight: 18, payout: 6 },
  { id: 'bell', label: 'Blitz', emoji: '⚡', weight: 16, payout: 8 },
  { id: 'crown', label: 'Corona', emoji: '👑', weight: 12, payout: 18 },
  { id: 'seven', label: 'Max', emoji: '🔮', weight: 8, payout: 45 },
]

const PHARAOH: SlotSymbol[] = [
  { id: 'coin', label: 'Scarabeo', emoji: '🪲', weight: 26, payout: 2 },
  { id: 'star', label: 'Occhio', emoji: '👁️', weight: 22, payout: 3 },
  { id: 'bar', label: 'Ankh', emoji: '☥', weight: 18, payout: 5 },
  { id: 'diamond', label: 'Gemma', emoji: '🔷', weight: 14, payout: 10 },
  { id: 'crown', label: 'Faraone', emoji: '🔱', weight: 12, payout: 20 },
  { id: 'seven', label: 'Piramide', emoji: '🔺', weight: 8, payout: 55 },
]

const COSMIC: SlotSymbol[] = [
  { id: 'star', label: 'Stella', emoji: '🌟', weight: 26, payout: 2 },
  { id: 'coin', label: 'Pianeta', emoji: '🪐', weight: 22, payout: 4 },
  { id: 'diamond', label: 'Cometa', emoji: '☄️', weight: 18, payout: 6 },
  { id: 'clover', label: 'Galassia', emoji: '🌌', weight: 14, payout: 10 },
  { id: 'crown', label: 'Nova', emoji: '🌕', weight: 12, payout: 16 },
  { id: 'seven', label: 'Buco nero', emoji: '🕳️', weight: 8, payout: 60 },
]

const FLIP: SlotSymbol[] = [
  { id: 'cherry', label: 'Cuori', emoji: '♥️', weight: 24, payout: 2 },
  { id: 'lemon', label: 'Quadri', emoji: '♦️', weight: 22, payout: 3 },
  { id: 'clover', label: 'Fiori', emoji: '♣️', weight: 20, payout: 5 },
  { id: 'bar', label: 'Picche', emoji: '♠️', weight: 16, payout: 8 },
  { id: 'crown', label: 'Jolly', emoji: '🃏', weight: 12, payout: 20 },
  { id: 'seven', label: 'Asso', emoji: '🅰️', weight: 6, payout: 48 },
]

export const SLOT_THEMES: SlotTheme[] = [
  {
    id: 'fortune-classic',
    name: 'Fortune Classic',
    tagline: 'Rulli classici con sfocatura veloce',
    animation: 'blur',
    accent: '#e2b84a',
    accentSoft: '#f6df9a',
    panel: '#0f2a1f',
    glow: 'rgba(226, 184, 74, 0.45)',
    symbols: CLASSIC,
  },
  {
    id: 'neon-circuit',
    name: 'Neon Circuit',
    tagline: 'Lampeggi al neon e scie elettriche',
    animation: 'neon',
    accent: '#2ee6a6',
    accentSoft: '#9ff7d4',
    panel: '#071a22',
    glow: 'rgba(46, 230, 166, 0.5)',
    symbols: NEON,
  },
  {
    id: 'fruit-carnival',
    name: 'Fruit Carnival',
    tagline: 'Atterraggi elastici e rimbalzi',
    animation: 'bounce',
    accent: '#ff6b4a',
    accentSoft: '#ffd0c2',
    panel: '#2a120c',
    glow: 'rgba(255, 107, 74, 0.45)',
    symbols: FRUIT,
  },
  {
    id: 'pharaoh-vault',
    name: 'Pharaoh Vault',
    tagline: 'Simboli che cadono a cascata',
    animation: 'cascade',
    accent: '#d4a017',
    accentSoft: '#ffe29a',
    panel: '#1a1408',
    glow: 'rgba(212, 160, 23, 0.5)',
    symbols: PHARAOH,
  },
  {
    id: 'star-drift',
    name: 'Star Drift',
    tagline: 'Rotazioni orbitali e zoom finale',
    animation: 'orbit',
    accent: '#7eb6ff',
    accentSoft: '#d7e8ff',
    panel: '#0b1020',
    glow: 'rgba(126, 182, 255, 0.5)',
    symbols: COSMIC,
  },
  {
    id: 'wild-flip',
    name: 'Wild Flip',
    tagline: 'Carte che si ribaltano in 3D',
    animation: 'flip',
    accent: '#f0c75e',
    accentSoft: '#fff1c2',
    panel: '#1a0f14',
    glow: 'rgba(240, 199, 94, 0.45)',
    symbols: FLIP,
  },
]

export const BET_OPTIONS = [10, 25, 50, 100] as const
export const STARTING_CREDITS = 1500

export function getTheme(id: string): SlotTheme | undefined {
  return SLOT_THEMES.find((theme) => theme.id === id)
}

export function pickSymbol(symbols: SlotSymbol[], random = Math.random): SlotSymbol {
  const total = symbols.reduce((sum, symbol) => sum + symbol.weight, 0)
  let ticket = random() * total
  for (const symbol of symbols) {
    ticket -= symbol.weight
    if (ticket <= 0) return symbol
  }
  return symbols[symbols.length - 1]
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
