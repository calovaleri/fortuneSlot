/** Re-export calibrated blackjack logic (backward-compatible entry). */
export {
  BJ_CONFIG,
  SUITS,
  RANKS,
  makeCard,
  createShoe,
  shuffle,
  draw,
  needsShuffle,
  handValue,
  isSoft,
  isBlackjack,
  canSplit,
  canSplitMore,
  canDoubleDown,
  hardTotal,
  isRed,
  evaluatePerfectPairs,
  evaluate21Plus3,
  dealerShouldHit,
  settleMainHand,
  simulateBlackjackHands,
  runDevBlackjackCheck,
} from './blackjackLogic'

export type { BjSimReport } from './blackjackLogic'
