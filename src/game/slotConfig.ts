/**
 * Configurazione matematica centralizzata (RTP / hit frequency).
 * Solo logica rulli/vincite — nessuna UI.
 */

export type Volatility = 'low' | 'medium' | 'medium-high' | 'high'

export type SlotMathConfig = {
  rtpTarget: number
  rtpMin: number
  rtpMax: number
  hitFrequencyTarget: number
  hitFrequencyMin: number
  hitFrequencyMax: number
  volatility: Volatility
  minBet: number
  maxBet: number
  freeSpinsAward: number
  freeSpinsWinMult: number
  reelStripLength: number
  /** Conteggi assoluti su strip da 60 */
  stripCounts: {
    low: number
    mid: number
    premium: number
    wild: number
    scatter: number
  }
  /** Lettere pagano solo da N uguali (default 4 → abbassa hit frequency) */
  lowSymbolMinMatch: number
  midSymbolMinMatch: number
  sideEventChance: number
  defaultPayoutScale: number
}

export const DEFAULT_SLOT_MATH: SlotMathConfig = {
  rtpTarget: 0.96,
  rtpMin: 0.94,
  rtpMax: 0.97,
  hitFrequencyTarget: 0.27,
  hitFrequencyMin: 0.24,
  hitFrequencyMax: 0.3,
  volatility: 'medium-high',
  minBet: 0.1,
  maxBet: 100,
  freeSpinsAward: 10,
  freeSpinsWinMult: 2,
  reelStripLength: 60,
  stripCounts: {
    low: 36,
    mid: 15,
    premium: 6,
    wild: 2,
    scatter: 1,
  },
  lowSymbolMinMatch: 4,
  midSymbolMinMatch: 3,
  sideEventChance: 0.02,
  /** Calibrato con simulateSpins 100k → RTP~96%, hit~27% */
  defaultPayoutScale: 6.77,
}

export const THEME_MATH: Record<string, Partial<SlotMathConfig>> = {
  'book-of-toro': { volatility: 'medium-high', rtpTarget: 0.96 },
  'book-of-jungle': {
    volatility: 'medium-high',
    rtpTarget: 0.96,
    stripCounts: { low: 36, mid: 15, premium: 6, wild: 2, scatter: 1 },
    /** Calibrato simulateSpins 100k seed42 → RTP~96.05% hit~26.3% */
    defaultPayoutScale: 8.15,
  },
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
