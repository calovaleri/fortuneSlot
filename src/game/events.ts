export type EventId =
  | 'book_expand'
  | 'multiplier_storm'
  | 'mystery_merge'
  | 'coin_rain'
  | 'sticky_wilds'
  | 'respins'
  | 'aurora_boost'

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
    blurb: 'Wild speciali restano e pagano come jolly',
  },
  respins: {
    id: 'respins',
    name: 'Respin',
    blurb: 'Se non vinci, un rullo può ripartire gratis',
  },
  aurora_boost: {
    id: 'aurora_boost',
    name: 'Aura',
    blurb: 'Le prossime giocate hanno premio potenziato',
  },
}

/** Eventi tipici per ogni sala (oltre al libro base) */
export const THEME_EVENTS: Record<string, EventId[]> = {
  'book-of-toro': ['book_expand', 'sticky_wilds', 'multiplier_storm'],
  'book-of-jungle': ['book_expand', 'mystery_merge', 'coin_rain'],
  'book-of-pharaoh': ['book_expand', 'multiplier_storm', 'respins'],
  'book-of-vikings': ['book_expand', 'sticky_wilds', 'aurora_boost'],
  'book-of-west': ['book_expand', 'coin_rain', 'respins'],
  'book-of-ocean': ['book_expand', 'mystery_merge', 'aurora_boost'],
  'book-of-circus': ['book_expand', 'multiplier_storm', 'coin_rain'],
  'book-of-sakura': ['book_expand', 'mystery_merge', 'sticky_wilds'],
  'book-of-mines': ['book_expand', 'coin_rain', 'multiplier_storm'],
  'book-of-vegas': ['book_expand', 'multiplier_storm', 'respins'],
  'book-of-forest': ['book_expand', 'aurora_boost', 'mystery_merge'],
  'book-of-olympus': ['book_expand', 'multiplier_storm', 'sticky_wilds'],
  'book-of-cosmos': ['book_expand', 'aurora_boost', 'respins'],
  'book-of-pirates': ['book_expand', 'coin_rain', 'sticky_wilds'],
  'book-of-ice': ['book_expand', 'aurora_boost', 'mystery_merge'],
}

export type FrameStyle = 'temple' | 'neon' | 'ice' | 'wood' | 'metal' | 'ocean' | 'ember'

export const THEME_FRAMES: Record<string, FrameStyle> = {
  'book-of-toro': 'temple',
  'book-of-jungle': 'wood',
  'book-of-pharaoh': 'temple',
  'book-of-vikings': 'metal',
  'book-of-west': 'ember',
  'book-of-ocean': 'ocean',
  'book-of-circus': 'ember',
  'book-of-sakura': 'wood',
  'book-of-mines': 'metal',
  'book-of-vegas': 'neon',
  'book-of-forest': 'wood',
  'book-of-olympus': 'temple',
  'book-of-cosmos': 'neon',
  'book-of-pirates': 'ember',
  'book-of-ice': 'ice',
}

export type TriggeredEvent =
  | { id: 'multiplier_storm'; mult: number }
  | { id: 'mystery_merge' }
  | { id: 'coin_rain'; amount: number }
  | { id: 'sticky_wilds'; count: number }
  | { id: 'respins' }
  | { id: 'aurora_boost'; spins: number }
  | null

export function rollSideEvent(themeId: string, bet: number, random = Math.random): TriggeredEvent {
  const pool = (THEME_EVENTS[themeId] ?? ['book_expand']).filter((id) => id !== 'book_expand')
  // ~18% chance of a side event each spin
  if (random() > 0.18 || pool.length === 0) return null
  const pick = pool[Math.floor(random() * pool.length)]
  switch (pick) {
    case 'multiplier_storm':
      return { id: 'multiplier_storm', mult: [2, 3, 4, 5][Math.floor(random() * 4)] }
    case 'mystery_merge':
      return { id: 'mystery_merge' }
    case 'coin_rain':
      return { id: 'coin_rain', amount: Number((bet * (1 + random() * 4)).toFixed(2)) }
    case 'sticky_wilds':
      return { id: 'sticky_wilds', count: 1 + Math.floor(random() * 3) }
    case 'respins':
      return { id: 'respins' }
    case 'aurora_boost':
      return { id: 'aurora_boost', spins: 3 }
    default:
      return null
  }
}
