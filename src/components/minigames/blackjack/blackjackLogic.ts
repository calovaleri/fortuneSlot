/**
 * Blackjack math & RTP calibration (Roobet-like rules, higher house edge).
 * Real 6-deck shoe — no card weighting. RTP from rules only.
 *
 * Targets:
 * - Main: 97.5% – 98.0%
 * - Perfect Pairs: 93% – 95%
 * - 21+3: 93% – 95%
 *
 * HE levers (not card weights): 6-deck CSM-style shuffle every N hands,
 * no double down, no DAS, max 3 hands, S17, BJ 3:2.
 * (Full double 9–11 + BS pushes main RTP ~99%; disabled to hit 97.5–98%.)
 */

import type { BjCard, Rank, Suit } from './types'

export const SUITS: Suit[] = ['S', 'H', 'D', 'C']
export const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

/** Game rule config (house edge levers — not card weights). */
export const BJ_CONFIG = {
  decks: 6,
  /** Reshuffle after this many hands (plus penetration check). */
  handsPerShuffle: 10,
  /** Also reshuffle when shoe below this fraction. */
  penetration: 0.35,
  /** Max player hands (2 = one split, no resplit). */
  maxHands: 2,
  /**
   * Only Aces and 8s may be split — HE lever to keep main RTP ≤98%
   * with BJ 3:2 / S17 / real 6-deck shoe (full-pair BS split → ~98.1%+).
   */
  splitRanks: ['A', '8'] as const,
  /**
   * Double down disabled — required for main RTP 97.5–98%
   * (hard 9–11 + BS on a real shoe → ~99%).
   */
  allowDoubleDown: false,
  /** If doubles were enabled: hard totals only in this range (no soft / no DAS). */
  doubleHardMin: 9,
  doubleHardMax: 11,
  allowDoubleAfterSplit: false,
  blackjackPays: 1.5, // 3:2
  insurancePays: 2, // 2:1
  /** Perfect Pairs pays X:1 — theoretical ~93.9% with 6 decks */
  perfectPairs: { mixed: 6, colored: 12, perfect: 25 },
  /** 21+3 pays X:1 — calibrated ~93–95% RTP */
  twentyOnePlus3: {
    flush: 5,
    straight: 10,
    trips: 27,
    straightFlush: 40,
    suitedTrips: 90,
  },
  rtpMain: { min: 0.975, max: 0.98 },
  rtpSide: { min: 0.93, max: 0.95 },
} as const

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

export function createShoe(decks = BJ_CONFIG.decks, random = Math.random): BjCard[] {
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
    const fresh = createShoe()
    return { card: fresh[0]!, shoe: fresh.slice(1) }
  }
  return { card: shoe[0]!, shoe: shoe.slice(1) }
}

export function needsShuffle(shoe: BjCard[], handsSinceShuffle = 0): boolean {
  if (handsSinceShuffle >= BJ_CONFIG.handsPerShuffle) return true
  return shoe.length < BJ_CONFIG.decks * 52 * BJ_CONFIG.penetration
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

export function isSoft(cards: BjCard[]): boolean {
  return handValue(cards).soft
}

export function isBlackjack(cards: BjCard[]): boolean {
  return cards.length === 2 && handValue(cards).total === 21
}

export function canSplit(cards: BjCard[]): boolean {
  if (cards.length !== 2 || cards[0]!.rank !== cards[1]!.rank) return false
  return (BJ_CONFIG.splitRanks as readonly Rank[]).includes(cards[0]!.rank)
}

/** Hard total only (Aces as 1) for double gate. */
export function hardTotal(cards: BjCard[]): number {
  let total = 0
  for (const c of cards) {
    total += c.rank === 'A' ? 1 : RANK_VALUE[c.rank]
  }
  return total
}

export function canDoubleDown(
  cards: BjCard[],
  opts: { fromSplit?: boolean } = {},
): boolean {
  if (!BJ_CONFIG.allowDoubleDown) return false
  if (cards.length !== 2) return false
  if (opts.fromSplit && !BJ_CONFIG.allowDoubleAfterSplit) return false
  const { total, soft } = handValue(cards)
  if (soft) return false
  return total >= BJ_CONFIG.doubleHardMin && total <= BJ_CONFIG.doubleHardMax
}

export function canSplitMore(currentHands: number): boolean {
  return currentHands < BJ_CONFIG.maxHands
}

export function isRed(suit: Suit): boolean {
  return suit === 'H' || suit === 'D'
}

export function evaluatePerfectPairs(
  a: BjCard,
  b: BjCard,
): { kind: 'perfect' | 'colored' | 'mixed' | null; mult: number } {
  if (a.rank !== b.rank) return { kind: null, mult: 0 }
  const { mixed, colored, perfect } = BJ_CONFIG.perfectPairs
  if (a.suit === b.suit) return { kind: 'perfect', mult: perfect }
  if (isRed(a.suit) === isRed(b.suit)) return { kind: 'colored', mult: colored }
  return { kind: 'mixed', mult: mixed }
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
  if (vals[0] === 2 && vals[1] === 3 && vals[2] === 14) return true
  return vals[0]! + 1 === vals[1] && vals[1]! + 1 === vals[2]
}

function isTrips(cards: BjCard[]): boolean {
  return cards[0]!.rank === cards[1]!.rank && cards[1]!.rank === cards[2]!.rank
}

export function evaluate21Plus3(
  p1: BjCard,
  p2: BjCard,
  dealerUp: BjCard,
): { kind: 'suitedTrips' | 'straightFlush' | 'trips' | 'straight' | 'flush' | null; mult: number } {
  const cards = [p1, p2, dealerUp]
  const flush = isFlush(cards)
  const straight = isStraight(cards)
  const trips = isTrips(cards)
  const p = BJ_CONFIG.twentyOnePlus3
  if (trips && flush) return { kind: 'suitedTrips', mult: p.suitedTrips }
  if (straight && flush) return { kind: 'straightFlush', mult: p.straightFlush }
  if (trips) return { kind: 'trips', mult: p.trips }
  if (straight) return { kind: 'straight', mult: p.straight }
  if (flush) return { kind: 'flush', mult: p.flush }
  return { kind: null, mult: 0 }
}

/** Dealer S17 — stands on all 17 including soft. */
export function dealerShouldHit(cards: BjCard[]): boolean {
  return handValue(cards).total < 17
}

export function settleMainHand(
  player: BjCard[],
  dealer: BjCard[],
  bet: number,
  opts: { fromSplit?: boolean } = {},
): { net: number; label: string } {
  const p = handValue(player).total
  const d = handValue(dealer).total
  const pBj = !opts.fromSplit && isBlackjack(player)
  const dBj = isBlackjack(dealer)

  if (pBj && dBj) return { net: 0, label: 'Pareggio Blackjack' }
  if (pBj) return { net: bet * BJ_CONFIG.blackjackPays, label: 'Blackjack 3:2' }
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
  naturalBjPercent: number
  sidePpRtpPercent: number
  side213RtpPercent: number
  winBuckets: { lt1x: number; x1to2: number; x2to5: number; gt5x: number }
  notes: string
  warning?: string
}

function upValue(card: BjCard): number {
  return RANK_VALUE[card.rank]
}

function basicStrategyHit(player: BjCard[], dealerUp: BjCard): boolean {
  const { total, soft } = handValue(player)
  const up = upValue(dealerUp)
  if (total >= 21) return false
  if (soft) {
    if (total <= 17) return true
    if (total === 18) return up >= 9
    return false
  }
  if (total <= 11) return true
  if (total === 12) return up <= 3 || up >= 7
  if (total >= 13 && total <= 16) return up >= 7
  return false
}

/** Split when house allows the rank (A/8) — always correct vs any up-card. */
function basicStrategyWouldSplit(cards: BjCard[], _dealerUp: BjCard): boolean {
  return canSplit(cards)
}

function playHitStand(
  player: BjCard[],
  dealerUp: BjCard,
  shoe: BjCard[],
  random: () => number,
): { player: BjCard[]; shoe: BjCard[] } {
  let p = player
  let s = shoe
  while (basicStrategyHit(p, dealerUp)) {
    if (s.length === 0) s = createShoe(BJ_CONFIG.decks, random)
    const drawn = draw(s)
    s = drawn.shoe
    p = [...p, drawn.card]
    if (handValue(p).total > 21) break
  }
  return { player: p, shoe: s }
}

/**
 * Simulates main + side bets with BS under house rules
 * (6-deck, shuffle every N, no double, no DAS, split up to maxHands).
 */
export function simulateBlackjackHands(n = 100_000, random = Math.random): BjSimReport {
  let wagered = 0
  let returned = 0
  let wins = 0
  let naturalBj = 0
  let ppWagered = 0
  let ppReturned = 0
  let s213Wagered = 0
  let s213Returned = 0
  const buckets = { lt1x: 0, x1to2: 0, x2to5: 0, gt5x: 0 }

  let shoe = createShoe(BJ_CONFIG.decks, random)
  let handsSinceShuffle = 0

  for (let i = 0; i < n; i += 1) {
    if (needsShuffle(shoe, handsSinceShuffle)) {
      shoe = createShoe(BJ_CONFIG.decks, random)
      handsSinceShuffle = 0
    }
    handsSinceShuffle += 1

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

    const pp = evaluatePerfectPairs(p1, p2)
    if (pp.kind) ppReturned += bet * (pp.mult + 1)
    const s213 = evaluate21Plus3(p1, p2, d1)
    if (s213.kind) s213Returned += bet * (s213.mult + 1)

    type Hand = { cards: BjCard[]; fromSplit: boolean; stake: number }
    let hands: Hand[] = [{ cards: [p1, p2], fromSplit: false, stake: bet }]
    let dealer = [d1, d2]

    if (isBlackjack(hands[0]!.cards)) naturalBj += 1

    if (isBlackjack(hands[0]!.cards) || isBlackjack(dealer)) {
      const { net } = settleMainHand(hands[0]!.cards, dealer, bet)
      const payout = bet + net
      returned += payout
      if (net > 0) wins += 1
      const mult = payout / bet
      if (mult < 1) buckets.lt1x += 1
      else if (mult < 2) buckets.x1to2 += 1
      else if (mult < 5) buckets.x2to5 += 1
      else buckets.gt5x += 1
      continue
    }

    // Splits (up to maxHands); no DAS / no double
    let guard = 0
    while (guard++ < 8) {
      const splitIdx = hands.findIndex(
        (h) =>
          h.cards.length === 2 &&
          basicStrategyWouldSplit(h.cards, d1) &&
          canSplitMore(hands.length) &&
          // Split aces: one card only — never resplit aces
          !(h.fromSplit && h.cards[0]!.rank === 'A'),
      )
      if (splitIdx < 0) break
      const orig = hands[splitIdx]!
      wagered += bet
      let c1: BjCard
      let c2: BjCard
      ;({ card: c1, shoe } = draw(shoe))
      ;({ card: c2, shoe } = draw(shoe))
      const left: Hand = {
        cards: [orig.cards[0]!, c1],
        fromSplit: true,
        stake: bet,
      }
      const right: Hand = {
        cards: [orig.cards[1]!, c2],
        fromSplit: true,
        stake: bet,
      }
      hands = [...hands.slice(0, splitIdx), left, right, ...hands.slice(splitIdx + 1)]
    }

    const finished: Hand[] = []
    for (const h of hands) {
      // Split aces: one card only
      if (h.fromSplit && h.cards[0]!.rank === 'A' && h.cards.length === 2) {
        finished.push(h)
        continue
      }
      // Optional double under config (normally off)
      if (
        BJ_CONFIG.allowDoubleDown &&
        canDoubleDown(h.cards, { fromSplit: h.fromSplit }) &&
        basicStrategyWouldDouble(h.cards, d1)
      ) {
        wagered += bet
        ;({ card, shoe } = draw(shoe))
        finished.push({
          cards: [...h.cards, card],
          fromSplit: h.fromSplit,
          stake: h.stake + bet,
        })
        continue
      }
      const played = playHitStand(h.cards, d1, shoe, random)
      shoe = played.shoe
      finished.push({ ...h, cards: played.player })
    }

    const anyAlive = finished.some((h) => handValue(h.cards).total <= 21)
    if (anyAlive) {
      while (dealerShouldHit(dealer)) {
        ;({ card, shoe } = draw(shoe))
        dealer = [...dealer, card]
      }
    }

    let roundReturn = 0
    let roundWin = false
    for (const h of finished) {
      const { net } = settleMainHand(h.cards, dealer, h.stake, { fromSplit: h.fromSplit })
      const payout = Math.max(0, h.stake + net)
      roundReturn += payout
      if (net > 0) roundWin = true
    }
    returned += roundReturn
    if (roundWin) wins += 1
    const mult = roundReturn / bet
    if (mult < 1) buckets.lt1x += 1
    else if (mult < 2) buckets.x1to2 += 1
    else if (mult < 5) buckets.x2to5 += 1
    else buckets.gt5x += 1
  }

  const rtp = returned / wagered
  const ppRtp = ppReturned / ppWagered
  const s213Rtp = s213Returned / s213Wagered
  const hitFreq = wins / n

  let warning: string | undefined
  const { min: mMin, max: mMax } = BJ_CONFIG.rtpMain
  const { min: sMin, max: sMax } = BJ_CONFIG.rtpSide
  if (rtp > 0.985 || rtp < 0.97) {
    warning = `Main RTP ${(rtp * 100).toFixed(2)}% fuori banda ampia 97–98.5% — ricalibrare regole`
  } else if (rtp > mMax || rtp < mMin) {
    warning = `Main RTP ${(rtp * 100).toFixed(2)}% fuori target ${mMin * 100}–${mMax * 100}%`
  }
  if (ppRtp > sMax || ppRtp < sMin) {
    warning = `${warning ? `${warning}; ` : ''}PP RTP ${(ppRtp * 100).toFixed(2)}% fuori ${sMin * 100}–${sMax * 100}%`
  }
  if (s213Rtp > sMax || s213Rtp < sMin) {
    warning = `${warning ? `${warning}; ` : ''}21+3 RTP ${(s213Rtp * 100).toFixed(2)}% fuori ${sMin * 100}–${sMax * 100}%`
  }

  return {
    game: 'blackjack',
    hands: n,
    rtpPercent: Number((rtp * 100).toFixed(2)),
    hitFrequencyPercent: Number((hitFreq * 100).toFixed(2)),
    naturalBjPercent: Number(((naturalBj / n) * 100).toFixed(2)),
    sidePpRtpPercent: Number((ppRtp * 100).toFixed(2)),
    side213RtpPercent: Number((s213Rtp * 100).toFixed(2)),
    winBuckets: {
      lt1x: Number(((buckets.lt1x / n) * 100).toFixed(2)),
      x1to2: Number(((buckets.x1to2 / n) * 100).toFixed(2)),
      x2to5: Number(((buckets.x2to5 / n) * 100).toFixed(2)),
      gt5x: Number(((buckets.gt5x / n) * 100).toFixed(2)),
    },
    notes: `S17 BJ 3:2 · double ${BJ_CONFIG.allowDoubleDown ? `hard ${BJ_CONFIG.doubleHardMin}–${BJ_CONFIG.doubleHardMax}` : 'off'} · split ${BJ_CONFIG.splitRanks.join('/')} · maxHands ${BJ_CONFIG.maxHands} · shuffle/${BJ_CONFIG.handsPerShuffle} · ${BJ_CONFIG.decks}-deck`,
    warning,
  }
}

/** Basic-strategy double under hard-only rule (used if allowDoubleDown). */
function basicStrategyWouldDouble(player: BjCard[], dealerUp: BjCard): boolean {
  if (!canDoubleDown(player)) return false
  const hard = hardTotal(player)
  const up = upValue(dealerUp)
  if (hard === 11) return true
  if (hard === 10) return up <= 9
  if (hard === 9) return up >= 3 && up <= 6
  return false
}

export function runDevBlackjackCheck(n = 100_000) {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && !import.meta.env.DEV) return
  } catch {
    // ignore
  }
  // Default 100k; side-bet variance is high — prefer ≥250k when validating calibration.
  const r = simulateBlackjackHands(n)
  const line = `[blackjack] hands=${r.hands} RTP main=${r.rtpPercent}% PP=${r.sidePpRtpPercent}% 21+3=${r.side213RtpPercent}% hit=${r.hitFrequencyPercent}% BJ=${r.naturalBjPercent}% buckets=${JSON.stringify(r.winBuckets)} notes=${r.notes}`
  if (r.warning) console.warn(line, r.warning)
  else console.info(line)
  return r
}
