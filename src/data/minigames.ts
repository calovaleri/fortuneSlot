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
    cover: '/minigame-covers/cristallo-del-destino.webp',
    accent: '#7dd3fc',
    themeBg: '/minigame-covers/cristallo-del-destino.webp',
  },
  {
    id: 'caduta-doro',
    title: 'Caduta d’Oro',
    blurb: 'Lascia cadere la sfera tra i pioli della torre antica.',
    badge: 'NUOVO',
    cover: '/minigame-covers/caduta-doro.webp',
    accent: '#fbbf24',
    themeBg: '/minigame-covers/caduta-doro.webp',
  },
  {
    id: 'strada-del-gallo',
    title: 'La Strada del Gallo',
    blurb: 'Avanza sul sentiero al tramonto. Ogni passo alza il moltiplicatore.',
    badge: 'HOT',
    cover: '/minigame-covers/strada-del-gallo.webp',
    accent: '#fb923c',
    themeBg: '/minigame-covers/strada-del-gallo.webp',
  },
  {
    id: 'ali-doro',
    title: 'Ali d’Oro',
    blurb: 'Decolla con l’aquila d’oro. Incassa prima che voli via.',
    badge: 'NUOVO',
    cover: '/minigame-covers/ali-doro.webp',
    accent: '#fde68a',
    themeBg: '/minigame-covers/ali-doro.webp',
  },
  {
    id: 'blackjack',
    title: 'Blackjack',
    blurb: 'Classico tavolo casinò. Blackjack paga 3:2, side bet Perfect Pairs e 21+3.',
    badge: 'NUOVO',
    cover: '/minigame-covers/blackjack.webp',
    accent: '#d4af37',
    themeBg: '/minigame-covers/blackjack.webp',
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
