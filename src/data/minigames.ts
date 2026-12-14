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

/** Moltiplicatori Cristallo del Destino (RTP ~96.5% — miniMath) */
export { CRISTALLO_GEM_MULTS as CRISTALLO_MULTS, CRISTALLO_CURSE_P as CRISTALLO_CURSE_CHANCE } from '../game/miniMath'
export const CRISTALLO_GEM: Record<number, string> = {
  1.2: '🟢',
  1.35: '🔷',
  1.55: '🟣',
  2.1: '💎',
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
    low: [9.5, 2.9, 1.55, 1.35, 1.05, 0.95, 0.5, 0.95, 1.05, 1.35, 1.55, 2.9, 9.5],
    /** ~96–97% EV binomiale (calibrato miniMath) */
    medium: [32, 10.8, 3.9, 1.95, 1.08, 0.58, 0.32, 0.58, 1.08, 1.95, 3.9, 10.8, 32],
    high: [160, 22, 7.6, 1.9, 0.65, 0.2, 0.2, 0.2, 0.65, 1.9, 7.6, 22, 160],
  },
  16: {
    low: [15, 8.5, 1.9, 1.35, 1.35, 1.15, 1.05, 0.95, 0.5, 0.95, 1.05, 1.15, 1.35, 1.35, 1.9, 8.5, 15],
    medium: [100, 38, 9.5, 4.7, 2.8, 1.4, 0.95, 0.5, 0.3, 0.5, 0.95, 1.4, 2.8, 4.7, 9.5, 38, 100],
    high: [920, 120, 24, 8.4, 3.7, 1.9, 0.2, 0.2, 0.2, 0.2, 0.2, 1.9, 3.7, 8.4, 24, 120, 920],
  },
}

export function getCadutaBuckets(rows: CadutaRows, risk: CadutaRisk): readonly number[] {
  return CADUTA_TABLE[rows][risk]
}

/** Passi Strada del Gallo (10 tappe, RTP ~97%) — vedi src/game/miniMath.ts */
export { GALLO_MULTS as GALLO_STEPS, GALLO_HIT as GALLO_HIT_CHANCE } from '../game/miniMath'

export const MINI_BETS = [0.5, 1, 2, 5, 10, 25, 50, 100] as const
export const MINI_MIN_BET = 0.5
export const MINI_MAX_BET = 100
export const MINI_START_BALANCE = 500

export type MiniHistoryItem = {
  id: string
  label: string
  kind: 'win' | 'lose' | 'neutral'
}
