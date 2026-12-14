/**
 * Configurazione matematica centralizzata (RTP / volatilità / puntate).
 * Usata da tutte le slot Book-style del sito.
 */

export type Volatility = 'low' | 'medium' | 'medium-high' | 'high'

export type SlotMathConfig = {
  rtpTarget: number
  rtpMin: number
  rtpMax: number
  volatility: Volatility
  minBet: number
  maxBet: number
  /** Hit frequency target (frazione di spin con vincita > 0) */
  hitFrequencyTarget: number
  freeSpinsAward: number
  /** Moltiplicatore vincite durante free spins (simbolo espandente attivo) */
  freeSpinsWinMult: number
  reelStripLength: number
  /** Quote di composizione strip (somma ≈ 1) */
  stripMix: {
    low: number
    mid: number
    premium: number
    special: number
  }
  /**
   * Target sulla sola distribuzione delle vincite (informativo / diagnostica).
   * small <2x, medium 2–10x, large 10–50x, mega >50x della puntata totale.
   */
  winShareTarget: {
    small: number
    medium: number
    large: number
    mega: number
  }
  /** Probabilità eventi laterali per spin (base game) */
  sideEventChance: number
  /** Tolleranza RTP vs target prima di warning/ricalibrazione */
  rtpTolerance: number
  defaultPayoutScale: number
  defaultRarityScale: number
}

export const DEFAULT_SLOT_MATH: SlotMathConfig = {
  rtpTarget: 0.96,
  rtpMin: 0.94,
  rtpMax: 0.97,
  volatility: 'medium-high',
  minBet: 0.1,
  maxBet: 100,
  hitFrequencyTarget: 0.27,
  freeSpinsAward: 10,
  freeSpinsWinMult: 2,
  reelStripLength: 60,
  stripMix: {
    low: 0.55,
    mid: 0.27,
    premium: 0.12,
    special: 0.06,
  },
  /** Scale runtime pre-calibrati (sim 100k → ~96% RTP) */
  defaultPayoutScale: 1.11,
  defaultRarityScale: 0.78,
  winShareTarget: {
    small: 0.7,
    medium: 0.2,
    large: 0.08,
    mega: 0.02,
  },
  sideEventChance: 0.07,
  rtpTolerance: 0.02,
}

/** Override per-tema (RTP / volatilità). Default = DEFAULT_SLOT_MATH */
export const THEME_MATH: Record<string, Partial<SlotMathConfig>> = {
  'book-of-toro': { volatility: 'medium-high', rtpTarget: 0.96 },
  'book-of-vegas': { volatility: 'high', rtpTarget: 0.95 },
  'book-of-ice': { volatility: 'medium', rtpTarget: 0.965 },
  'book-of-circus': { volatility: 'high', rtpTarget: 0.94 },
  'book-of-jade': { volatility: 'medium', rtpTarget: 0.965 },
}

export function getSlotMath(themeId?: string): SlotMathConfig {
  if (!themeId) return { ...DEFAULT_SLOT_MATH }
  const over = THEME_MATH[themeId]
  return over ? { ...DEFAULT_SLOT_MATH, ...over } : { ...DEFAULT_SLOT_MATH }
}

/** Alias puntate — single source of truth */
export const MIN_BET = DEFAULT_SLOT_MATH.minBet
export const MAX_BET = DEFAULT_SLOT_MATH.maxBet
export const FREE_SPINS_AWARD = DEFAULT_SLOT_MATH.freeSpinsAward

export function isMathDevEnv(): boolean {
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
