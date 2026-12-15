/**
 * Config matematica centralizzata minigiochi (RTP target di settore).
 */

export const MINI_RTP = {
  /** Aviator / Ali d'Oro */
  aliDoro: 0.97,
  /** Chicken Road / Strada del Gallo */
  gallo: 0.97,
  /** Mines / Cristallo */
  cristallo: 0.96,
  /** Plinko / Caduta — target medio (per-rischio in CADUTA_RTP) */
  caduta: 0.98,
} as const

export const MINI_RTP_RANGE = {
  aliDoro: { min: 0.965, max: 0.975 },
  gallo: { min: 0.97, max: 0.98 },
  cristallo: { min: 0.955, max: 0.965 },
  caduta: { min: 0.97, max: 0.99 },
} as const

export const CADUTA_RTP: Record<'low' | 'medium' | 'high', number> = {
  low: 0.985,
  medium: 0.98,
  high: 0.98,
}

export type GalloDifficulty = 'easy' | 'medium' | 'hard' | 'hardcore'

/** 10 passi — stesso RTP, varianza crescente (P(max)≈RTP/mMax). */
export const GALLO_BY_DIFFICULTY: Record<
  GalloDifficulty,
  { label: string; mults: readonly number[] }
> = {
  easy: {
    label: 'Facile',
    mults: [1.09, 1.22, 1.4, 1.65, 1.95, 2.35, 2.9, 3.6, 4.6, 6],
  },
  medium: {
    label: 'Medio',
    /** P(max)≈RTP/50 ≈ 1.94% */
    mults: [1.12, 1.4, 1.85, 2.5, 3.5, 5.0, 7.5, 12, 22, 50],
  },
  hard: {
    label: 'Difficile',
    /** P(max)≈1.4% */
    mults: [1.15, 1.55, 2.2, 3.3, 5.2, 8.5, 14, 25, 42, 70],
  },
  hardcore: {
    label: 'Hardcore',
    /** P(max)≈0.97% */
    mults: [1.2, 1.7, 2.6, 4.2, 7.0, 12, 22, 40, 70, 100],
  },
}

export const CRISTALLO_TILES = 25
export const CRISTALLO_MINE_OPTIONS = [3, 5, 10, 15, 20] as const
export const CRISTALLO_DEFAULT_MINES = 5

export function isMiniMathDevEnv(): boolean {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV) {
      return true
    }
  } catch {
    // ignore
  }
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process
  return proc?.env?.NODE_ENV === 'development'
}
