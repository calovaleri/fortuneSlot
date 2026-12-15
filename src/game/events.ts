import { getSlotMath } from './slotConfig'

export type EventId =
  | 'book_expand'
  | 'multiplier_storm'
  | 'mystery_merge'
  | 'coin_rain'
  | 'sticky_wilds'
  | 'respins'
  | 'aurora_boost'
  | 'duel_strike'
  | 'tide_surge'
  | 'mirror_reels'
  | 'jackpot_tease'
  | 'ember_burst'

export type SlotEvent = {
  id: EventId
  name: string
  blurb: string
}

export const EVENT_CATALOG: Record<EventId, SlotEvent> = {
  book_expand: {
    id: 'book_expand',
    name: 'Libro Espandente',
    blurb: '3+ libri aprono free spins con simbolo che riempie i rulli',
  },
  multiplier_storm: {
    id: 'multiplier_storm',
    name: 'Tempesta ×',
    blurb: 'Una vincita può essere moltiplicata da ×2 a ×5',
  },
  mystery_merge: {
    id: 'mystery_merge',
    name: 'Mistero',
    blurb: 'Simboli casuali diventano uguali e creano linee extra',
  },
  coin_rain: {
    id: 'coin_rain',
    name: 'Pioggia d’Oro',
    blurb: 'Bonus istantaneo sul saldo, anche senza linea',
  },
  sticky_wilds: {
    id: 'sticky_wilds',
    name: 'Wild Appiccicosi',
    blurb: 'Wild speciali appaiono e pagano come jolly',
  },
  respins: {
    id: 'respins',
    name: 'Respin',
    blurb: 'Se non vinci, parte un giro gratis',
  },
  aurora_boost: {
    id: 'aurora_boost',
    name: 'Aura',
    blurb: 'Le prossime giocate hanno premio potenziato',
  },
  duel_strike: {
    id: 'duel_strike',
    name: 'Duello',
    blurb: 'Colpo secco: bonus alto o nulla',
  },
  tide_surge: {
    id: 'tide_surge',
    name: 'Marea',
    blurb: 'Ondata di premi crescenti sulla vincita',
  },
  mirror_reels: {
    id: 'mirror_reels',
    name: 'Specchio',
    blurb: 'I rulli esterni si copiano e aumentano le chance',
  },
  jackpot_tease: {
    id: 'jackpot_tease',
    name: 'Teaser Jackpot',
    blurb: 'Piccolo jackpot sorpresa sul saldo',
  },
  ember_burst: {
    id: 'ember_burst',
    name: 'Scoppio',
    blurb: 'Esplosione di premio basata sulla puntata',
  },
}

/** Set eventi unico per ogni sala */
export const THEME_EVENTS: Record<string, EventId[]> = {
  'book-of-toro': ['book_expand', 'sticky_wilds', 'duel_strike'],
  'book-of-jungle': ['book_expand', 'mystery_merge', 'tide_surge'],
  'book-of-pharaoh': ['book_expand', 'multiplier_storm', 'jackpot_tease'],
  'book-of-vikings': ['book_expand', 'aurora_boost', 'ember_burst'],
  'book-of-west': ['book_expand', 'duel_strike', 'respins'],
  'book-of-ocean': ['book_expand', 'tide_surge', 'mirror_reels'],
  'book-of-circus': ['book_expand', 'ember_burst', 'coin_rain'],
  'book-of-sakura': ['book_expand', 'mirror_reels', 'mystery_merge'],
  'book-of-mines': ['book_expand', 'coin_rain', 'jackpot_tease'],
  'book-of-vegas': ['book_expand', 'multiplier_storm', 'jackpot_tease'],
  'book-of-forest': ['book_expand', 'aurora_boost', 'mystery_merge'],
  'book-of-olympus': ['book_expand', 'ember_burst', 'multiplier_storm'],
  'book-of-cosmos': ['book_expand', 'mirror_reels', 'aurora_boost'],
  'book-of-pirates': ['book_expand', 'tide_surge', 'coin_rain'],
  'book-of-ice': ['book_expand', 'aurora_boost', 'respins'],
  'book-of-dragon': ['book_expand', 'ember_burst', 'sticky_wilds'],
  'book-of-wolves': ['book_expand', 'duel_strike', 'aurora_boost'],
  'book-of-copper': ['book_expand', 'respins', 'coin_rain'],
  'book-of-mirage': ['book_expand', 'tide_surge', 'mystery_merge'],
  'book-of-cathedral': ['book_expand', 'mirror_reels', 'jackpot_tease'],
  'book-of-mars': ['book_expand', 'multiplier_storm', 'ember_burst'],
  'book-of-spice': ['book_expand', 'coin_rain', 'duel_strike'],
  'book-of-mirrors': ['book_expand', 'mirror_reels', 'mystery_merge'],
  'book-of-station': ['book_expand', 'respins', 'tide_surge'],
  'book-of-jade': ['book_expand', 'sticky_wilds', 'aurora_boost'],
}

export type FrameStyle =
  | 'temple'
  | 'neon'
  | 'ice'
  | 'wood'
  | 'metal'
  | 'ocean'
  | 'ember'
  | 'sakura'
  | 'cosmos'
  | 'circus'
  | 'mines'
  | 'forest'
  | 'olympus'
  | 'pirate'
  | 'west'
  | 'dragon'
  | 'wolves'
  | 'copper'
  | 'mirage'
  | 'cathedral'
  | 'mars'
  | 'spice'
  | 'mirrors'
  | 'station'
  | 'jade'

/** Cornice unica per ogni sala */
export const THEME_FRAMES: Record<string, FrameStyle> = {
  'book-of-toro': 'temple',
  'book-of-jungle': 'wood',
  'book-of-pharaoh': 'olympus',
  'book-of-vikings': 'metal',
  'book-of-west': 'west',
  'book-of-ocean': 'ocean',
  'book-of-circus': 'circus',
  'book-of-sakura': 'sakura',
  'book-of-mines': 'mines',
  'book-of-vegas': 'neon',
  'book-of-forest': 'forest',
  'book-of-olympus': 'ember',
  'book-of-cosmos': 'cosmos',
  'book-of-pirates': 'pirate',
  'book-of-ice': 'ice',
  'book-of-dragon': 'dragon',
  'book-of-wolves': 'wolves',
  'book-of-copper': 'copper',
  'book-of-mirage': 'mirage',
  'book-of-cathedral': 'cathedral',
  'book-of-mars': 'mars',
  'book-of-spice': 'spice',
  'book-of-mirrors': 'mirrors',
  'book-of-station': 'station',
  'book-of-jade': 'jade',
}

export type TriggeredEvent =
  | { id: 'multiplier_storm'; mult: number }
  | { id: 'mystery_merge' }
  | { id: 'coin_rain'; amount: number }
  | { id: 'sticky_wilds'; count: number }
  | { id: 'respins' }
  | { id: 'aurora_boost'; spins: number }
  | { id: 'duel_strike'; amount: number }
  | { id: 'tide_surge'; mult: number }
  | { id: 'mirror_reels' }
  | { id: 'jackpot_tease'; amount: number }
  | { id: 'ember_burst'; amount: number }
  | null

/**
 * Side-event a EV basso (~1–2% RTP totale).
 * Premi piccoli così non rompono il target 94–96.5%.
 */
export function rollSideEvent(themeId: string, bet: number, random = Math.random): TriggeredEvent {
  const pool = (THEME_EVENTS[themeId] ?? ['book_expand']).filter((id) => id !== 'book_expand')
  if (random() > getSlotMath(themeId).sideEventChance || pool.length === 0) return null
  const pick = pool[Math.floor(random() * pool.length)]
  switch (pick) {
    case 'multiplier_storm':
      return { id: 'multiplier_storm', mult: [1.5, 2, 2, 3][Math.floor(random() * 4)] }
    case 'mystery_merge':
      return { id: 'mystery_merge' }
    case 'coin_rain':
      return { id: 'coin_rain', amount: Number((bet * (0.2 + random() * 0.8)).toFixed(2)) }
    case 'sticky_wilds':
      return { id: 'sticky_wilds', count: 1 }
    case 'respins':
      return { id: 'respins' }
    case 'aurora_boost':
      return { id: 'aurora_boost', spins: 2 }
    case 'duel_strike':
      return {
        id: 'duel_strike',
        amount: random() > 0.55 ? Number((bet * (0.5 + random() * 1.5)).toFixed(2)) : 0,
      }
    case 'tide_surge':
      return { id: 'tide_surge', mult: Number((1.2 + random() * 0.8).toFixed(1)) }
    case 'mirror_reels':
      return { id: 'mirror_reels' }
    case 'jackpot_tease':
      return { id: 'jackpot_tease', amount: Number((bet * (0.8 + random() * 2.2)).toFixed(2)) }
    case 'ember_burst':
      return { id: 'ember_burst', amount: Number((bet * (0.4 + random() * 1.2)).toFixed(2)) }
    default:
      return null
  }
}
