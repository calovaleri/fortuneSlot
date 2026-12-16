/**
 * Blackjack rule helpers / config for the minigame (math only — no UI).
 */

export {
  BJ_CONFIG,
  canDoubleDown,
  canSplit,
  canSplitMore,
  createShoe,
  draw,
  needsShuffle,
  handValue,
  isBlackjack,
  evaluatePerfectPairs,
  evaluate21Plus3,
  dealerShouldHit,
  settleMainHand,
  simulateBlackjackHands,
  runDevBlackjackCheck,
  hardTotal,
} from '../components/minigames/blackjack/blackjackLogic'

export type { BjSimReport } from '../components/minigames/blackjack/blackjackLogic'
