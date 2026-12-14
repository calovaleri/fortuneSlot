export type MiniGameId =
  | 'cristallo-del-destino'
  | 'caduta-doro'
  | 'strada-del-gallo'
  | 'ali-doro'

export type MiniGameBadge = 'HOT' | 'NUOVO'

export type MiniGameMeta = {
  id: MiniGameId
  title: string
  blurb: string
  badge: MiniGameBadge
  cover: string
  accent: string
}

export const MINI_GAMES: MiniGameMeta[] = [
  {
    id: 'cristallo-del-destino',
    title: 'Cristallo del Destino',
    blurb: 'Svela gemme nella miniera. Incassa prima della pietra maledetta.',
    badge: 'HOT',
    cover:
      'https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?auto=format&fit=crop&w=1200&q=80',
    accent: '#7dd3fc',
  },
  {
    id: 'caduta-doro',
    title: 'Caduta d’Oro',
    blurb: 'Lascia cadere la sfera tra i pioli della torre antica.',
    badge: 'NUOVO',
    cover:
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
    accent: '#fbbf24',
  },
  {
    id: 'strada-del-gallo',
    title: 'La Strada del Gallo',
    blurb: 'Avanza sul sentiero al tramonto. Ogni passo alza il moltiplicatore.',
    badge: 'HOT',
    cover:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    accent: '#fb923c',
  },
  {
    id: 'ali-doro',
    title: 'Ali d’Oro',
    blurb: 'Decolla con l’aquila d’oro. Incassa prima che voli via.',
    badge: 'NUOVO',
    cover:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    accent: '#fde68a',
  },
]

export function getMiniGame(id: string): MiniGameMeta | undefined {
  return MINI_GAMES.find((g) => g.id === id)
}

/** Moltiplicatori Cristallo del Destino */
export const CRISTALLO_MULTS = [1.2, 1.5, 2, 5] as const
export const CRISTALLO_CURSE_CHANCE = 0.18

/** Bucket Caduta d’Oro (sinistra → destra) */
export const CADUTA_BUCKETS = [0.2, 0.5, 1, 2, 5, 10] as const

/** Passi Strada del Gallo */
export const GALLO_STEPS = [1.1, 1.3, 1.6, 2, 3, 5] as const
export const GALLO_HIT_CHANCE = [0.08, 0.14, 0.22, 0.32, 0.45, 0.58] as const

export const MINI_BETS = [0.5, 1, 2, 5, 10, 25] as const
export const MINI_START_BALANCE = 500
