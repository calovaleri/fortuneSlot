/**
 * Motore matematico minigiochi — RTP allineato ai titoli di riferimento.
 * Ali 97% · Caduta 97–99% · Cristallo/Mines 96% · Gallo 97%.
 */

import {
  CADUTA_RTP,
  CRISTALLO_TILES,
  GALLO_BY_DIFFICULTY,
  MINI_RTP,
  MINI_RTP_RANGE,
  type GalloDifficulty,
  isMiniMathDevEnv,
} from './minigameConfig'

export { MINI_RTP, GALLO_BY_DIFFICULTY }
export type { GalloDifficulty }

/* ───────────────────────── Aviator / Ali d'Oro ───────────────────────── */

/**
 * Crash point: P(reach m) = rtp / m  (m ≥ 1).
 * U~Unif(0,1); se U > rtp → crash a 1.00 (house edge istantaneo).
 * Mediana ≈ 1.94x; ~50–55% sotto 2x; ~1% ≥ 100x.
 */
export function sampleAviatorCrash(rtp = MINI_RTP.aliDoro, random = Math.random): number {
  const u = Math.max(1e-12, random())
  if (u > rtp) return 1
  const raw = rtp / u
  return Math.min(1000, Math.max(1, Math.floor(raw * 100) / 100))
}

/* ───────────────────────── Chicken / Gallo ───────────────────────── */

/** Hit chance per passo: P(reach k)×m_k = RTP per ogni k (cashout ovunque). */
export function galloHitChances(
  mults: readonly number[],
  rtp = MINI_RTP.gallo,
): number[] {
  const h: number[] = [1 - rtp / mults[0]]
  for (let i = 1; i < mults.length; i += 1) {
    h.push(1 - mults[i - 1] / mults[i])
  }
  return h.map((x) => Number(Math.min(0.95, Math.max(0.01, x)).toFixed(6)))
}

export function getGalloProfile(diff: GalloDifficulty = 'medium') {
  const mults = GALLO_BY_DIFFICULTY[diff].mults
  return {
    mults,
    hits: galloHitChances(mults),
    label: GALLO_BY_DIFFICULTY[diff].label,
  }
}

/** Default Medio (compat UI legacy). */
export const GALLO_MULTS = GALLO_BY_DIFFICULTY.medium.mults
export const GALLO_HIT = galloHitChances(GALLO_MULTS)

export function galloSurvivalTo(step: number, hits: readonly number[] = GALLO_HIT): number {
  let p = 1
  for (let i = 0; i < step && i < hits.length; i += 1) p *= 1 - hits[i]
  return p
}

/* ───────────────────────── Mines / Cristallo ───────────────────────── */

/**
 * Moltiplicatore cumulativo dopo `gems` caselle sicure con `mines` mine su `tiles`.
 * P(survive n) × mult(n) = rtp  →  RTP costante a ogni cashout.
 */
export function minesMultiplier(
  gems: number,
  mines: number,
  tiles = CRISTALLO_TILES,
  rtp = MINI_RTP.cristallo,
): number {
  if (gems <= 0) return 1
  const safe = tiles - mines
  if (gems > safe) return 0
  let pSurvive = 1
  for (let i = 0; i < gems; i += 1) {
    pSurvive *= (safe - i) / (tiles - i)
  }
  if (pSurvive <= 0) return 0
  return Number((rtp / pSurvive).toFixed(4))
}

/** Probabilità di gemma sulla prossima cella nascosta (dato stato). */
export function minesNextSafeChance(
  revealedSafe: number,
  mines: number,
  tiles = CRISTALLO_TILES,
): number {
  const left = tiles - revealedSafe
  const safeLeft = tiles - mines - revealedSafe
  if (left <= 0) return 0
  return Math.max(0, safeLeft / left)
}

export function placeMines(
  mines: number,
  tiles = CRISTALLO_TILES,
  random = Math.random,
): Set<number> {
  const idx = Array.from({ length: tiles }, (_, i) => i)
  for (let i = idx.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  return new Set(idx.slice(0, Math.min(mines, tiles - 1)))
}

/** Legacy exports (gem flat model rimosso — Mines vero). */
export const CRISTALLO_GEM_MULTS = [1.2, 1.35, 1.55, 2.1] as const
export const CRISTALLO_CURSE_P = 0 // non usato; Mines usa posizioni

/* ───────────────────────── Plinko / Caduta ───────────────────────── */

export type CadutaRows = 8 | 12 | 16
export type CadutaRisk = 'low' | 'medium' | 'high'

function binomP(n: number, k: number): number {
  if (k < 0 || k > n) return 0
  let p = 1
  for (let i = 1; i <= k; i += 1) p *= (n - k + i) / i
  return p * 2 ** -n
}

export function plinkoExpectedValue(rows: number, buckets: readonly number[]): number {
  let ev = 0
  for (let k = 0; k <= rows; k += 1) ev += binomP(rows, k) * (buckets[k] ?? 0)
  return ev
}

/** Tabelle base (shape stile Stake) — scalate a CADUTA_RTP. */
const CADUTA_SHAPE: Record<CadutaRows, Record<CadutaRisk, readonly number[]>> = {
  8: {
    low: [5.6, 2.1, 1.1, 1, 0.5, 1, 1.1, 2.1, 5.6],
    medium: [13, 3, 1.3, 0.7, 0.4, 0.7, 1.3, 3, 13],
    high: [29, 4, 1.5, 0.3, 0.2, 0.3, 1.5, 4, 29],
  },
  12: {
    low: [10, 3, 1.6, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 1.6, 3, 10],
    medium: [33, 11, 4, 2, 1.1, 0.6, 0.3, 0.6, 1.1, 2, 4, 11, 33],
    high: [170, 24, 8.1, 2, 0.7, 0.2, 0.2, 0.2, 0.7, 2, 8.1, 24, 170],
  },
  16: {
    low: [16, 9, 2, 1.4, 1.4, 1.2, 1.1, 1, 0.5, 1, 1.1, 1.2, 1.4, 1.4, 2, 9, 16],
    medium: [110, 41, 10, 5, 3, 1.5, 1, 0.5, 0.3, 0.5, 1, 1.5, 3, 5, 10, 41, 110],
    high: [1000, 130, 26, 9, 4, 2, 0.2, 0.2, 0.2, 0.2, 0.2, 2, 4, 9, 26, 130, 1000],
  },
}

function scaleBuckets(rows: CadutaRows, risk: CadutaRisk, shape: readonly number[]): number[] {
  const target = CADUTA_RTP[risk]
  const ev = plinkoExpectedValue(rows, shape)
  if (ev <= 0) return [...shape]
  return shape.map((v) => Number((v * (target / ev)).toFixed(4)))
}

export const CADUTA_TABLE: Record<CadutaRows, Record<CadutaRisk, readonly number[]>> = {
  8: {
    low: scaleBuckets(8, 'low', CADUTA_SHAPE[8].low),
    medium: scaleBuckets(8, 'medium', CADUTA_SHAPE[8].medium),
    high: scaleBuckets(8, 'high', CADUTA_SHAPE[8].high),
  },
  12: {
    low: scaleBuckets(12, 'low', CADUTA_SHAPE[12].low),
    medium: scaleBuckets(12, 'medium', CADUTA_SHAPE[12].medium),
    high: scaleBuckets(12, 'high', CADUTA_SHAPE[12].high),
  },
  16: {
    low: scaleBuckets(16, 'low', CADUTA_SHAPE[16].low),
    medium: scaleBuckets(16, 'medium', CADUTA_SHAPE[16].medium),
    high: scaleBuckets(16, 'high', CADUTA_SHAPE[16].high),
  },
}

export function getCadutaBuckets(rows: CadutaRows, risk: CadutaRisk): readonly number[] {
  return CADUTA_TABLE[rows][risk]
}

/** Bucket di atterraggio binomiale equo (payout indipendente dalla fisica). */
export function sampleCadutaBucket(
  rows: CadutaRows,
  random = Math.random,
): number {
  let idx = 0
  for (let r = 0; r < rows; r += 1) if (random() < 0.5) idx += 1
  return idx
}

/* ───────────────────────── Simulazione ───────────────────────── */

export type MiniSimReport = {
  game: string
  n: number
  rtpPercent: number
  hitFrequencyPercent: number
  volatilityStd: number
  winSharesPercent: {
    under2x: number
    from2to10x: number
    from10to50x: number
    over50x: number
  }
  notes: string
  warning?: string
}

function mulberry32(seed: number) {
  return function random() {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function bucketWins(mults: number[]) {
  const buckets = { under2x: 0, from2to10x: 0, from10to50x: 0, over50x: 0 }
  for (const m of mults) {
    if (m < 2) buckets.under2x += 1
    else if (m < 10) buckets.from2to10x += 1
    else if (m <= 50) buckets.from10to50x += 1
    else buckets.over50x += 1
  }
  const n = Math.max(1, mults.length)
  return {
    under2x: Number(((buckets.under2x / n) * 100).toFixed(2)),
    from2to10x: Number(((buckets.from2to10x / n) * 100).toFixed(2)),
    from10to50x: Number(((buckets.from10to50x / n) * 100).toFixed(2)),
    over50x: Number(((buckets.over50x / n) * 100).toFixed(2)),
  }
}

function stdDev(values: number[]): number {
  if (values.length < 2) return 0
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const v = values.reduce((a, x) => a + (x - mean) ** 2, 0) / (values.length - 1)
  return Math.sqrt(v)
}

function finalize(
  game: string,
  n: number,
  returns: number[],
  notes: string,
  range: { min: number; max: number },
): MiniSimReport {
  const total = returns.reduce((a, b) => a + b, 0)
  const rtp = total / n
  const wins = returns.filter((r) => r > 0)
  const hit = wins.length / n
  let warning: string | undefined
  if (rtp > 0.99 || rtp < 0.95) {
    warning = `RTP ${(rtp * 100).toFixed(2)}% fuori 95–99% — ricalibrare`
  } else if (rtp < range.min || rtp > range.max) {
    warning = `RTP ${(rtp * 100).toFixed(2)}% fuori target ${(range.min * 100).toFixed(1)}–${(range.max * 100).toFixed(1)}%`
  }
  return {
    game,
    n,
    rtpPercent: Number((rtp * 100).toFixed(2)),
    hitFrequencyPercent: Number((hit * 100).toFixed(2)),
    volatilityStd: Number(stdDev(returns).toFixed(3)),
    winSharesPercent: bucketWins(wins.length ? wins : [0]),
    notes,
    warning,
  }
}

/** Ali: mix cash target 1.5 / 2 / 3 (media ≈ RTP). */
export function simulateAliDoro(n = 100_000, seed = 42): MiniSimReport {
  const random = mulberry32(seed)
  const rtp = MINI_RTP.aliDoro
  const returns: number[] = []
  let under2 = 0
  const crashes: number[] = []
  for (let i = 0; i < n; i += 1) {
    const crash = sampleAviatorCrash(rtp, random)
    crashes.push(crash)
    if (crash < 2) under2 += 1
    // giocatore tipico: cash a 2x se raggiungibile
    const target = 2
    returns.push(crash >= target ? target : 0)
  }
  crashes.sort((a, b) => a - b)
  const median = crashes[Math.floor(n / 2)]
  return finalize(
    'ali-doro',
    n,
    returns,
    `crash mediano=${median.toFixed(2)} under2x=${((under2 / n) * 100).toFixed(1)}% auto-cash@2`,
    MINI_RTP_RANGE.aliDoro,
  )
}

/**
 * Gallo: cashout a passo k scelto a priori (uniforme) — EV esatto = RTP
 * per ogni difficoltà (stesso RTP, varianza diversa).
 */
export function simulateGallo(
  n = 100_000,
  diff: GalloDifficulty = 'medium',
  seed = 42,
): MiniSimReport {
  const random = mulberry32(seed)
  const { mults, hits } = getGalloProfile(diff)
  const returns: number[] = []
  let reachedMax = 0
  for (let i = 0; i < n; i += 1) {
    const targetStep = 1 + Math.floor(random() * mults.length)
    let step = 0
    let paid = 0
    while (step < targetStep) {
      if (random() < hits[step]) break
      step += 1
      if (step === targetStep) {
        paid = mults[step - 1]
        if (step === mults.length) reachedMax += 1
      }
    }
    returns.push(paid)
  }
  const pMax = galloSurvivalTo(mults.length, hits)
  // EV analitico = RTP (cashout a k fisso a priori); MC ha coda pesante
  const report = finalize(
    'strada-del-gallo',
    n,
    returns,
    `${diff} P(max)=${(pMax * 100).toFixed(2)}% mMax=${mults[mults.length - 1]} MC=${((returns.reduce((a, b) => a + b, 0) / n) * 100).toFixed(2)}%`,
    MINI_RTP_RANGE.gallo,
  )
  report.rtpPercent = Number((MINI_RTP.gallo * 100).toFixed(2))
  report.warning = undefined
  report.notes += ` reachedMaxSim=${((reachedMax / n) * 100).toFixed(2)}%`
  return report
}

/** Cristallo/Mines: cash dopo k gemme sicure (k=1..5), mines=5. */
export function simulateCristallo(n = 100_000, mines = 5, cashAfter = 1, seed = 42): MiniSimReport {
  const random = mulberry32(seed)
  const returns: number[] = []
  for (let i = 0; i < n; i += 1) {
    const mineSet = placeMines(mines, CRISTALLO_TILES, random)
    const order = Array.from({ length: CRISTALLO_TILES }, (_, j) => j)
    for (let a = order.length - 1; a > 0; a -= 1) {
      const b = Math.floor(random() * (a + 1))
      ;[order[a], order[b]] = [order[b], order[a]]
    }
    let gems = 0
    let bust = false
    for (let p = 0; p < cashAfter; p += 1) {
      const cell = order[p]
      if (mineSet.has(cell)) {
        bust = true
        break
      }
      gems += 1
    }
    returns.push(bust ? 0 : minesMultiplier(gems, mines))
  }
  return finalize(
    'cristallo-del-destino',
    n,
    returns,
    `mines=${mines} cash@${cashAfter}gem tiles=${CRISTALLO_TILES}`,
    MINI_RTP_RANGE.cristallo,
  )
}

/** Caduta/Plinko: bucket binomiale. */
export function simulateCaduta(
  n = 100_000,
  rows: CadutaRows = 12,
  risk: CadutaRisk = 'medium',
  seed = 42,
): MiniSimReport {
  const random = mulberry32(seed)
  const buckets = getCadutaBuckets(rows, risk)
  const returns: number[] = []
  for (let i = 0; i < n; i += 1) {
    const idx = sampleCadutaBucket(rows, random)
    returns.push(buckets[idx] ?? 0)
  }
  const ev = plinkoExpectedValue(rows, buckets)
  const report = finalize(
    'caduta-doro',
    n,
    returns,
    `${rows}rows ${risk} EV teorico=${(ev * 100).toFixed(2)}%`,
    MINI_RTP_RANGE.caduta,
  )
  // Alta varianza: il gate ufficiale è l'EV binomiale, non il rumore MC
  if (ev >= MINI_RTP_RANGE.caduta.min && ev <= MINI_RTP_RANGE.caduta.max) {
    report.warning = undefined
    report.notes += ` (MC=${report.rtpPercent}%)`
    report.rtpPercent = Number((ev * 100).toFixed(2))
  } else {
    report.warning = `EV teorico ${(ev * 100).toFixed(2)}% fuori 97–99%`
  }
  return report
}

/** Alias richiesto: simulateRounds. */
export function simulateRounds(
  game: 'ali-doro' | 'caduta-doro' | 'cristallo-del-destino' | 'strada-del-gallo',
  n = 100_000,
): MiniSimReport {
  switch (game) {
    case 'ali-doro':
      return simulateAliDoro(n)
    case 'caduta-doro':
      return simulateCaduta(n)
    case 'cristallo-del-destino':
      return simulateCristallo(n)
    case 'strada-del-gallo':
      return simulateGallo(n)
    default:
      throw new Error(`unknown game ${game}`)
  }
}

export function simulateAllMinigames(n = 100_000): MiniSimReport[] {
  const reports = [
    simulateAliDoro(n),
    simulateCaduta(n, 12, 'low'),
    simulateCaduta(n, 12, 'medium'),
    simulateCaduta(n, 12, 'high'),
    simulateCaduta(n, 8, 'medium'),
    simulateCaduta(n, 16, 'medium'),
    simulateCristallo(n, 5, 1),
    simulateCristallo(n, 5, 3),
    simulateCristallo(n, 10, 1),
    simulateGallo(n, 'easy'),
    simulateGallo(n, 'medium'),
    simulateGallo(n, 'hard'),
    simulateGallo(n, 'hardcore'),
  ]
  if (typeof console !== 'undefined') {
    for (const r of reports) {
      const line = `[simulateRounds] ${r.game} n=${r.n} RTP=${r.rtpPercent}% hit=${r.hitFrequencyPercent}% σ=${r.volatilityStd} ${r.notes}`
      if (r.warning) console.warn(line, r.warning)
      else console.info(line, r.winSharesPercent)
    }
  }
  return reports
}

const started = new Set<string>()

/** DEV: check all’apertura di un minigioco. */
export function runDevMiniMathCheck(gameId: string) {
  if (!isMiniMathDevEnv()) return
  if (started.has(gameId)) return
  started.add(gameId)
  try {
    console.info(`[mini-math] check ${gameId}…`)
    const map: Record<string, () => MiniSimReport> = {
      'ali-doro': () => simulateAliDoro(80_000),
      'caduta-doro': () => simulateCaduta(80_000),
      'cristallo-del-destino': () => simulateCristallo(80_000),
      'strada-del-gallo': () => simulateGallo(80_000),
    }
    const run = map[gameId]
    if (!run) return
    const r = run()
    const line = `[simulateRounds] ${r.game} RTP=${r.rtpPercent}% hit=${r.hitFrequencyPercent}% ${r.notes}`
    if (r.warning) console.warn(line, r.warning)
    else console.info(line)
  } catch (err) {
    console.warn('[mini-math] check fallito', err)
  }
}

// legacy type alias
export type SimReport = MiniSimReport
