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
  /** Moltiplicatore vincite in free spins (1 = solo expansion) */
  freeSpinsWinMult: number
  reelStripLength: number
  /** Conteggi assoluti su strip (somma ≈ reelStripLength) */
  stripCounts: {
    low: number
    mid: number
    premium: number
    wild: number
    scatter: number
  }
  /** Lettere pagano solo da N uguali */
  lowSymbolMinMatch: number
  midSymbolMinMatch: number
  /** Chance side-event (EV basso, non deve spingere RTP > target) */
  sideEventChance: number
  defaultPayoutScale: number
}

export const DEFAULT_SLOT_MATH: SlotMathConfig = {
  rtpTarget: 0.96,
  rtpMin: 0.94,
  rtpMax: 0.965,
  hitFrequencyTarget: 0.26,
  hitFrequencyMin: 0.23,
  hitFrequencyMax: 0.295,
  volatility: 'medium-high',
  minBet: 0.1,
  maxBet: 100,
  freeSpinsAward: 8,
  freeSpinsWinMult: 1,
  reelStripLength: 72,
  stripCounts: {
    low: 44,
    mid: 17,
    premium: 8,
    wild: 2,
    scatter: 1,
  },
  lowSymbolMinMatch: 3,
  midSymbolMinMatch: 3,
  sideEventChance: 0.006,
  /** Scala default (book-of-toro); override per tema in THEME_MATH */
  defaultPayoutScale: 22.867,
}

/**
 * Override per tema — payoutScale calibrato con simulateSpins(100000) sessione completa.
 * RTP target 94–96.5%, hit ~24–28%.
 */
export const THEME_MATH: Record<string, Partial<SlotMathConfig>> = {
  'book-of-toro': { volatility: 'medium-high', rtpTarget: 0.96, defaultPayoutScale: 22.867 },
  'book-of-jungle': { volatility: 'medium-high', rtpTarget: 0.96, defaultPayoutScale: 27.09 },
  'book-of-pharaoh': { volatility: 'medium-high', rtpTarget: 0.96, defaultPayoutScale: 27.107 },
  'book-of-vikings': { volatility: 'medium-high', rtpTarget: 0.955, defaultPayoutScale: 27.19 },
  'book-of-west': { volatility: 'medium-high', rtpTarget: 0.96, defaultPayoutScale: 26.669 },
  'book-of-ocean': { volatility: 'medium-high', rtpTarget: 0.955, defaultPayoutScale: 26.87 },
  'book-of-circus': {
    volatility: 'high',
    rtpTarget: 0.945,
    defaultPayoutScale: 27.306,
  },
  'book-of-sakura': { volatility: 'medium', rtpTarget: 0.96, defaultPayoutScale: 27.101 },
  'book-of-mines': { volatility: 'medium-high', rtpTarget: 0.96, defaultPayoutScale: 25.911 },
  'book-of-vegas': { volatility: 'high', rtpTarget: 0.95, defaultPayoutScale: 26.702 },
  'book-of-forest': { volatility: 'medium', rtpTarget: 0.96, defaultPayoutScale: 27.006 },
  'book-of-olympus': { volatility: 'high', rtpTarget: 0.95, defaultPayoutScale: 26.438 },
  'book-of-cosmos': { volatility: 'medium-high', rtpTarget: 0.96, defaultPayoutScale: 25.882 },
  'book-of-pirates': { volatility: 'medium-high', rtpTarget: 0.955, defaultPayoutScale: 28.226 },
  'book-of-ice': { volatility: 'medium', rtpTarget: 0.962, defaultPayoutScale: 26.713 },
  'book-of-dragon': { volatility: 'high', rtpTarget: 0.95, defaultPayoutScale: 26.576 },
  'book-of-wolves': { volatility: 'medium-high', rtpTarget: 0.96, defaultPayoutScale: 25.232 },
  'book-of-copper': { volatility: 'medium', rtpTarget: 0.96, defaultPayoutScale: 28.004 },
  'book-of-mirage': {
    volatility: 'medium-high',
    rtpTarget: 0.96,
    defaultPayoutScale: 19.395,
    stripCounts: { low: 42, mid: 19, premium: 8, wild: 2, scatter: 1 },
  },
  'book-of-cathedral': { volatility: 'medium', rtpTarget: 0.96, defaultPayoutScale: 25.884 },
  'book-of-mars': { volatility: 'high', rtpTarget: 0.95, defaultPayoutScale: 26.787 },
  'book-of-spice': { volatility: 'medium-high', rtpTarget: 0.955, defaultPayoutScale: 26.976 },
  'book-of-mirrors': { volatility: 'medium-high', rtpTarget: 0.96, defaultPayoutScale: 27.09 },
  'book-of-station': { volatility: 'medium', rtpTarget: 0.96, defaultPayoutScale: 26.227 },
  'book-of-jade': { volatility: 'medium', rtpTarget: 0.962, defaultPayoutScale: 26.088 },
}

export function getSlotMath(themeId?: string): SlotMathConfig {
  if (!themeId) return { ...DEFAULT_SLOT_MATH }
  const over = THEME_MATH[themeId]
  if (!over) return { ...DEFAULT_SLOT_MATH }
  return {
    ...DEFAULT_SLOT_MATH,
    ...over,
    stripCounts: over.stripCounts
      ? { ...DEFAULT_SLOT_MATH.stripCounts, ...over.stripCounts }
      : DEFAULT_SLOT_MATH.stripCounts,
  }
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
