/**
 * Blackjack math — 6-deck shoe, S17, BJ 3:2, DAS, split once.
 * Side bets: Perfect Pairs (5/10/30) + 21+3 (5/10/20/100).
 */

import type { BjCard, Rank, Suit } from './types'

export const SUITS: Suit[] = ['S', 'H', 'D', 'C']
export const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

const RANK_VALUE: Record<Rank, number> = {
  A: 11,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  J: 10,
  Q: 10,
  K: 10,
}

let idSeq = 0

export function makeCard(suit: Suit, rank: Rank): BjCard {
  idSeq += 1
  return { suit, rank, id: `${rank}${suit}-${idSeq}` }
}

export function createShoe(decks = 6, random = Math.random): BjCard[] {
  const shoe: BjCard[] = []
  for (let d = 0; d < decks; d += 1) {
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        shoe.push(makeCard(suit, rank))
      }
    }
  }
  return shuffle(shoe, random)
}

export function shuffle<T>(arr: T[], random = Math.random): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

export function draw(shoe: BjCard[]): { card: BjCard; shoe: BjCard[] } {
  if (shoe.length === 0) {
    const fresh = createShoe(6)
    return { card: fresh[0]!, shoe: fresh.slice(1) }
  }
  return { card: shoe[0]!, shoe: shoe.slice(1) }
}

export function needsShuffle(shoe: BjCard[], decks = 6): boolean {
  return shoe.length < decks * 52 * 0.25
}

export function handValue(cards: BjCard[]): { total: number; soft: boolean } {
  let total = 0
  let aces = 0
  for (const c of cards) {
    total += RANK_VALUE[c.rank]
    if (c.rank === 'A') aces += 1
  }
  while (total > 21 && aces > 0) {
    total -= 10
    aces -= 1
  }
  return { total, soft: aces > 0 && total <= 21 }
}

/** Soft = Ace counted as 11 without busting. */
export function isSoft(cards: BjCard[]): boolean {
  let total = 0
  let aces = 0
  for (const c of cards) {
    total += RANK_VALUE[c.rank]
    if (c.rank === 'A') aces += 1
  }
  if (aces === 0) return false
  while (total > 21 && aces > 0) {
    total -= 10
    aces -= 1
  }
  return aces > 0 && total <= 21
}

export function isBlackjack(cards: BjCard[]): boolean {
  return cards.length === 2 && handValue(cards).total === 21
}

export function canSplit(cards: BjCard[]): boolean {
  return cards.length === 2 && cards[0]!.rank === cards[1]!.rank
}

export function isRed(suit: Suit): boolean {
  return suit === 'H' || suit === 'D'
}

/** Perfect Pairs: mixed 6:1, colored 12:1, perfect 25:1 (calibrato ~95–97% RTP) */
export function evaluatePerfectPairs(
  a: BjCard,
  b: BjCard,
): { kind: 'perfect' | 'colored' | 'mixed' | null; mult: number } {
  if (a.rank !== b.rank) return { kind: null, mult: 0 }
  if (a.suit === b.suit) return { kind: 'perfect', mult: 25 }
  if (isRed(a.suit) === isRed(b.suit)) return { kind: 'colored', mult: 12 }
  return { kind: 'mixed', mult: 7 }
}

function rankOrder(rank: Rank): number {
  if (rank === 'A') return 14
  if (rank === 'K') return 13
  if (rank === 'Q') return 12
  if (rank === 'J') return 11
  return Number(rank)
}

function isFlush(cards: BjCard[]): boolean {
  return cards.every((c) => c.suit === cards[0]!.suit)
}

function isStraight(cards: BjCard[]): boolean {
  const vals = cards.map((c) => rankOrder(c.rank)).sort((a, b) => a - b)
  // A-2-3
  if (vals[0] === 2 && vals[1] === 3 && vals[2] === 14) return true
  return vals[0]! + 1 === vals[1] && vals[1]! + 1 === vals[2]
}

function isTrips(cards: BjCard[]): boolean {
  return cards[0]!.rank === cards[1]!.rank && cards[1]!.rank === cards[2]!.rank
}

/**
 * 21+3: flush 5:1, straight 10:1, trips 20:1, SF 40:1, suited trips 100:1
 * (SF 40:1 per house edge; suited trips resta 100:1)
 */
export function evaluate21Plus3(
  p1: BjCard,
  p2: BjCard,
  dealerUp: BjCard,
): { kind: 'suitedTrips' | 'straightFlush' | 'trips' | 'straight' | 'flush' | null; mult: number } {
  const cards = [p1, p2, dealerUp]
  const flush = isFlush(cards)
  const straight = isStraight(cards)
  const trips = isTrips(cards)
  if (trips && flush) return { kind: 'suitedTrips', mult: 100 }
  if (straight && flush) return { kind: 'straightFlush', mult: 40 }
  if (trips) return { kind: 'trips', mult: 30 }
  if (straight) return { kind: 'straight', mult: 10 }
  if (flush) return { kind: 'flush', mult: 5.5 }
  return { kind: null, mult: 0 }
}

/** Dealer S17 — stands on soft 17. */
export function dealerShouldHit(cards: BjCard[]): boolean {
  const { total } = handValue(cards)
  return total < 17
}

export function settleMainHand(
  player: BjCard[],
  dealer: BjCard[],
  bet: number,
  opts: { doubled?: boolean; fromSplit?: boolean } = {},
): { net: number; label: string } {
  const p = handValue(player).total
  const d = handValue(dealer).total
  const pBj = !opts.fromSplit && isBlackjack(player)
  const dBj = isBlackjack(dealer)

  if (pBj && dBj) return { net: 0, label: 'Pareggio Blackjack' }
  if (pBj) return { net: bet * 1.5, label: 'Blackjack 3:2' }
  if (dBj) return { net: -bet, label: 'Blackjack del banco' }
  if (p > 21) return { net: -bet, label: 'Sballato' }
  if (d > 21) return { net: bet, label: 'Banco sballato' }
  if (p > d) return { net: bet, label: 'Vinto' }
  if (p < d) return { net: -bet, label: 'Perso' }
  return { net: 0, label: 'Pareggio' }
}

export type BjSimReport = {
  game: string
  hands: number
  rtpPercent: number
  hitFrequencyPercent: number
  sidePpRtpPercent: number
  side213RtpPercent: number
  notes: string
  warning?: string
}

/** Dealer up-card rank value 2–11 (A=11). */
function upValue(card: BjCard): number {
  return RANK_VALUE[card.rank]
}

/** Multi-deck S17 basic-strategy hit decision (no pair split/double in sim). */
function basicStrategyHit(player: BjCard[], dealerUp: BjCard): boolean {
  const { total, soft } = handValue(player)
  const up = upValue(dealerUp)
  if (total >= 21) return false
  if (soft) {
    // Soft totals (A counted as 11)
    if (total <= 17) return true
    if (total === 18) return up >= 9 // hit soft 18 vs 9/10/A
    return false
  }
  if (total <= 11) return true
  if (total === 12) return up <= 3 || up >= 7
  if (total >= 13 && total <= 16) return up >= 7
  return false // 17+
}

/**
 * Basic-strategy simulator for RTP checks (DEV).
 * Main ≈99.5% theoretical with S17/3:2; sim uses BS without split/double (~99%).
 * Side bets: pays X:1 includes stake return on win.
 */
export function simulateBlackjackHands(n = 100_000, random = Math.random): BjSimReport {
  let wagered = 0
  let returned = 0
  let wins = 0
  let ppWagered = 0
  let ppReturned = 0
  let s213Wagered = 0
  let s213Returned = 0

  let shoe = createShoe(6, random)
  for (let i = 0; i < n; i += 1) {
    if (needsShuffle(shoe)) shoe = createShoe(6, random)
    const bet = 1
    wagered += bet
    ppWagered += bet
    s213Wagered += bet

    let card: BjCard
    ;({ card, shoe } = draw(shoe))
    const p1 = card
    ;({ card, shoe } = draw(shoe))
    const d1 = card
    ;({ card, shoe } = draw(shoe))
    const p2 = card
    ;({ card, shoe } = draw(shoe))
    const d2 = card

    // Pays X to 1 → return stake + X*stake on win
    const pp = evaluatePerfectPairs(p1, p2)
    if (pp.kind) ppReturned += bet * (pp.mult + 1)
    const s213 = evaluate21Plus3(p1, p2, d1)
    if (s213.kind) s213Returned += bet * (s213.mult + 1)

    let player = [p1, p2]
    let dealer = [d1, d2]

    if (isBlackjack(player) || isBlackjack(dealer)) {
      const { net } = settleMainHand(player, dealer, bet)
      returned += bet + net
      if (net > 0) wins += 1
      continue
    }

    while (basicStrategyHit(player, d1)) {
      ;({ card, shoe } = draw(shoe))
      player = [...player, card]
      if (handValue(player).total > 21) break
    }

    if (handValue(player).total <= 21) {
      while (dealerShouldHit(dealer)) {
        ;({ card, shoe } = draw(shoe))
        dealer = [...dealer, card]
      }
    }

    const { net } = settleMainHand(player, dealer, bet)
    returned += bet + net
    if (net > 0) wins += 1
  }

  const rtp = returned / wagered
  const ppRtp = ppReturned / ppWagered
  const s213Rtp = s213Returned / s213Wagered
  const hitFreq = wins / n

  let warning: string | undefined
  // Main: full BS+DAS ≈99.5%; questa sim senza split/double resta ~97–99%
  if (rtp > 1.005 || rtp < 0.97) {
    warning = `Main RTP ${((rtp) * 100).toFixed(2)}% fuori range 97–100.5%`
  }
  if (ppRtp > 0.98 || ppRtp < 0.94) {
    warning = `${warning ? `${warning}; ` : ''}PP RTP ${((ppRtp) * 100).toFixed(2)}% (target ~95–97%)`
  }
  if (s213Rtp > 0.98 || s213Rtp < 0.94) {
    warning = `${warning ? `${warning}; ` : ''}21+3 RTP ${((s213Rtp) * 100).toFixed(2)}% (target ~95–97%)`
  }

  return {
    game: 'blackjack',
    hands: n,
    rtpPercent: Number((rtp * 100).toFixed(2)),
    hitFrequencyPercent: Number((hitFreq * 100).toFixed(2)),
    sidePpRtpPercent: Number((ppRtp * 100).toFixed(2)),
    side213RtpPercent: Number((s213Rtp * 100).toFixed(2)),
    notes: 'S17 BJ 3:2 · PP 7/12/25 · 21+3 5.5/10/30/40/100 · 6-deck · main ~99.5% w/ full BS',
    warning,
  }
}

export function runDevBlackjackCheck() {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && !import.meta.env.DEV) return
  } catch {
    // ignore
  }
  const r = simulateBlackjackHands(80_000)
  const line = `[blackjack] RTP main=${r.rtpPercent}% PP=${r.sidePpRtpPercent}% 21+3=${r.side213RtpPercent}% hit=${r.hitFrequencyPercent}%`
  if (r.warning) console.warn(line, r.warning)
  else console.info(line)
}
