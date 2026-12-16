export type MiniGameId =
  | 'cristallo-del-destino'
  | 'caduta-doro'
  | 'strada-del-gallo'
  | 'ali-doro'
  | 'blackjack'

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
  {
    id: 'blackjack',
    title: 'Blackjack',
    blurb: 'Classico tavolo casinò. Blackjack paga 3:2, side bet Perfect Pairs e 21+3.',
    badge: 'NUOVO',
    cover:
      'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&w=1200&q=80',
    accent: '#d4af37',
    themeBg:
      'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&w=1600&q=70',
  },
]

export function getMiniGame(id: string): MiniGameMeta | undefined {
  return MINI_GAMES.find((g) => g.id === id)
}

/** Cristallo = Mines (RTP 96%) — vedi miniMath / minigameConfig */
export {
  CRISTALLO_GEM_MULTS as CRISTALLO_MULTS,
  CRISTALLO_CURSE_P as CRISTALLO_CURSE_CHANCE,
  minesMultiplier,
  minesNextSafeChance,
  placeMines,
} from '../game/miniMath'
export {
  CRISTALLO_TILES,
  CRISTALLO_MINE_OPTIONS,
  CRISTALLO_DEFAULT_MINES,
} from '../game/minigameConfig'

export const CRISTALLO_GEM = '💎'

/** Caduta d’Oro — Plinko calibrato 97–99% (miniMath) */
export const CADUTA_ROW_OPTIONS = [8, 12, 16] as const
export type CadutaRows = (typeof CADUTA_ROW_OPTIONS)[number]
export type CadutaRisk = 'low' | 'medium' | 'high'
export const CADUTA_BALL_OPTIONS = [1, 5, 10, 25, 50, 100] as const

export {
  CADUTA_TABLE,
  getCadutaBuckets,
  sampleCadutaBucket,
} from '../game/miniMath'

/** Passi Strada del Gallo — RTP 97%, 4 difficoltà */
export {
  GALLO_MULTS as GALLO_STEPS,
  GALLO_HIT as GALLO_HIT_CHANCE,
  getGalloProfile,
  GALLO_BY_DIFFICULTY,
} from '../game/miniMath'
export type { GalloDifficulty } from '../game/miniMath'

export const MINI_BETS = [0.5, 1, 2, 5, 10, 25, 50, 100] as const
export const MINI_MIN_BET = 0.5
export const MINI_MAX_BET = 100
export const MINI_START_BALANCE = 500

export type MiniHistoryItem = {
  id: string
  label: string
  kind: 'win' | 'lose' | 'neutral'
}
