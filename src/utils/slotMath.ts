/**
 * API matematica slot (reel strips, RTP, simulazione).
 * Wrapper stabile sopra engine / reelStrips / simulateRtp.
 */

export {
  evaluatePaylines,
  resolveSpin,
  spinGrid,
  emptyGrid,
  chooseExpandingSymbol,
} from '../game/engine'
export type { LineWin, SpinOutcome } from '../game/engine'

export {
  buildWeightedStrip,
  getReelStrips,
  stopFromStrip,
  getPayoutScale,
  setPayoutScale,
  clearReelStripCache,
} from '../game/reelStrips'

export {
  DEFAULT_SLOT_MATH,
  THEME_MATH,
  getSlotMath,
  MIN_BET,
  MAX_BET,
  FREE_SPINS_AWARD,
} from '../game/slotConfig'
export type { SlotMathConfig, Volatility } from '../game/slotConfig'

export {
  simulateSpins,
  calibrateSlotMath,
  calibrateAllThemes,
  runRtpSimulation,
  runDevSlotMathCheck,
} from '../game/simulateRtp'
export type { SimulateSpinsReport } from '../game/simulateRtp'
