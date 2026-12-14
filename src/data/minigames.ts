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
  themeBg: string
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
    themeBg:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=70',
  },
  {
    id: 'caduta-doro',
    title: 'Caduta d’Oro',
    blurb: 'Lascia cadere la sfera tra i pioli della torre antica.',
    badge: 'NUOVO',
    cover:
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
    accent: '#fbbf24',
    themeBg:
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1600&q=70',
  },
  {
    id: 'strada-del-gallo',
    title: 'La Strada del Gallo',
    blurb: 'Avanza sul sentiero al tramonto. Ogni passo alza il moltiplicatore.',
    badge: 'HOT',
    cover:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    accent: '#fb923c',
    themeBg:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=70',
  },
  {
    id: 'ali-doro',
    title: 'Ali d’Oro',
    blurb: 'Decolla con l’aquila d’oro. Incassa prima che voli via.',
    badge: 'NUOVO',
    cover:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    accent: '#fde68a',
    themeBg:
      'https://images.unsplash.com/photo-1507400492013-162706c8c05e?auto=format&fit=crop&w=1600&q=70',
  },
]

export function getMiniGame(id: string): MiniGameMeta | undefined {
  return MINI_GAMES.find((g) => g.id === id)
}

/** Moltiplicatori Cristallo del Destino */
export const CRISTALLO_MULTS = [1.2, 1.5, 2, 5] as const
export const CRISTALLO_CURSE_CHANCE = 0.18
export const CRISTALLO_GEM: Record<number, string> = {
  1.2: '🟢',
  1.5: '🔷',
  2: '🟣',
  5: '💎',
}

/** Caduta d’Oro — stile Plinko (righe → bucket = righe + 1) */
export const CADUTA_ROW_OPTIONS = [8, 12, 16] as const
export type CadutaRows = (typeof CADUTA_ROW_OPTIONS)[number]
export type CadutaRisk = 'low' | 'medium' | 'high'
export const CADUTA_BALL_OPTIONS = [1, 5, 10, 25, 50, 100] as const

/** Tabelle moltiplicatori per righe × rischio (simmetriche, stile Stake) */
export const CADUTA_TABLE: Record<
  CadutaRows,
  Record<CadutaRisk, readonly number[]>
> = {
  8: {
    low: [5.6, 2.1, 1.1, 1, 0.5, 1, 1.1, 2.1, 5.6],
    medium: [13, 3, 1.3, 0.7, 0.4, 0.7, 1.3, 3, 13],
    high: [29, 4, 1.5, 0.3, 0.2, 0.3, 1.5, 4, 29],
  },
  12: {
    low: [10, 3, 1.6, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 1.6, 3, 10],
    medium: [33, 11, 4, 2, 1.1, 0.6, 0.3, 0.6, 1.1, 2, 4, 11, 33],
    high: [170, 24, 8.1, 2, 0.7, 0.2, 0.2, 0.2, 0.7, 2, 8.1, 24, 170],
  },
  16: {
    low: [16, 9, 2, 1.4, 1.4, 1.2, 1.1, 1, 0.5, 1, 1.1, 1.2, 1.4, 1.4, 2, 9, 16],
    medium: [110, 41, 10, 5, 3, 1.5, 1, 0.5, 0.3, 0.5, 1, 1.5, 3, 5, 10, 41, 110],
    high: [1000, 130, 26, 9, 4, 2, 0.2, 0.2, 0.2, 0.2, 0.2, 2, 4, 9, 26, 130, 1000],
  },
}

export function getCadutaBuckets(rows: CadutaRows, risk: CadutaRisk): readonly number[] {
  return CADUTA_TABLE[rows][risk]
}

/** Passi Strada del Gallo */
export const GALLO_STEPS = [1.1, 1.3, 1.6, 2, 3, 5] as const
export const GALLO_HIT_CHANCE = [0.08, 0.14, 0.22, 0.32, 0.45, 0.58] as const

export const MINI_BETS = [0.5, 1, 2, 5, 10, 25, 50, 100] as const
export const MINI_MIN_BET = 0.5
export const MINI_MAX_BET = 100
export const MINI_START_BALANCE = 500

export type MiniHistoryItem = {
  id: string
  label: string
  kind: 'win' | 'lose' | 'neutral'
}
