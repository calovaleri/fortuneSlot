/**
 * Motore matematico minigiochi — RTP target (demo/portfolio).
 * Ali d'Oro 97%, Gallo 97%, Cristallo ~96.5%, Caduta ~96–99%.
 *
 * Nota: per casinò reale l'RTP va certificato (GLI/BMM/iTech/eCOGRA).
 */

export const MINI_RTP = {
  aliDoro: 0.97,
  gallo: 0.97,
  cristallo: 0.965,
  caduta: 0.96,
} as const

/** 10 tappe Chicken Road */
export const GALLO_MULTS = [1.1, 1.2, 1.4, 1.7, 2.0, 2.5, 3.2, 4.0, 5.5, 8.0] as const

/**
 * Hit chance per passo tale che P(reach k) * m_k ≈ RTP per ogni k
 * (cashout a qualsiasi tappa → RTP ~97%).
 * h0 = 1 - RTP/m0; hi = 1 - m_{i-1}/m_i
 * P(max) = RTP/8 ≈ 12.1% — coerente con odds eque (1–2% richiederebbe RTP≪97% a x8).
 */
export const GALLO_HIT: readonly number[] = (() => {
  const rtp = MINI_RTP.gallo
  const m = GALLO_MULTS
  const h: number[] = [1 - rtp / m[0]]
  for (let i = 1; i < m.length; i += 1) {
    h.push(1 - m[i - 1] / m[i])
  }
  return h.map((x) => Number(x.toFixed(4)))
})()

/** Gemme Cristallo — E[gem]≈1.4875 con curse 0.35 → EV 1-gem ≈ 96.7% */
export const CRISTALLO_GEM_MULTS = [1.2, 1.35, 1.55, 2.1] as const
export const CRISTALLO_CURSE_P = 0.38

/**
 * Crash point Aviator: P(reach m) = RTP / m  (m ≥ 1).
 * M = max(1.00, floor(100 * RTP / U) / 100), U~Unif(0,1).
 */
export function sampleAviatorCrash(rtp = MINI_RTP.aliDoro, random = Math.random): number {
  const u = Math.max(1e-12, random())
  const raw = rtp / u
  const crash = Math.max(1, Math.floor(raw * 100) / 100)
  return Math.min(crash, 1000)
}

export function galloSurvivalTo(step: number): number {
  let p = 1
  for (let i = 0; i < step && i < GALLO_HIT.length; i += 1) {
    p *= 1 - GALLO_HIT[i]
  }
  return p
}

export type SimReport = {
  game: string
  n: number
  rtpPercent: number
  hitOrReachPercent?: number
  notes: string
  warning?: string
}

function warnMini(rtp: number, lo = 0.955, hi = 0.985): string | undefined {
  if (rtp > hi || rtp < lo) return `RTP ${(rtp * 100).toFixed(2)}% fuori ${lo * 100}–${hi * 100}%`
  return undefined
}

/** Gallo: cashout a step casuale (uniforme tra 1..raggiunti) → RTP≈97%. */
export function simulateGallo(n = 100_000, random = Math.random): SimReport {
  let totalReturn = 0
  let reachedMax = 0
  let wins = 0
  for (let i = 0; i < n; i += 1) {
    let step = 0
    while (step < GALLO_MULTS.length) {
      if (random() < GALLO_HIT[step]) break
      step += 1
      // cash subito con 40%, altrimenti continua (misto realistico)
      if (step === GALLO_MULTS.length || random() < 0.4) {
        totalReturn += GALLO_MULTS[step - 1]
        wins += 1
        if (step === GALLO_MULTS.length) reachedMax += 1
        break
      }
    }
  }
  const rtp = totalReturn / n
  return {
    game: 'strada-del-gallo',
    n,
    rtpPercent: Number((rtp * 100).toFixed(2)),
    hitOrReachPercent: Number(((reachedMax / n) * 100).toFixed(2)),
    notes: `P(max) teorico≈${((MINI_RTP.gallo / GALLO_MULTS[GALLO_MULTS.length - 1]) * 100).toFixed(1)}% wins=${((wins / n) * 100).toFixed(1)}%`,
    warning: warnMini(rtp),
  }
}

/** Aviator: auto-cash a target → EV teorico = RTP. */
export function simulateAliDoro(
  n = 100_000,
  cashTarget = 2,
  rtp = MINI_RTP.aliDoro,
  random = Math.random,
): SimReport {
  let total = 0
  let hits = 0
  for (let i = 0; i < n; i += 1) {
    const crash = sampleAviatorCrash(rtp, random)
    if (crash >= cashTarget) {
      total += cashTarget
      hits += 1
    }
  }
  const rtpEff = total / n
  return {
    game: 'ali-doro',
    n,
    rtpPercent: Number((rtpEff * 100).toFixed(2)),
    hitOrReachPercent: Number(((hits / n) * 100).toFixed(2)),
    notes: `auto-cash@${cashTarget}x teorico≈${(rtp * 100).toFixed(1)}%`,
    warning: warnMini(rtpEff),
  }
}

/** Cristallo: cash dopo 1ª gemma (baseline RTP). */
export function simulateCristallo(n = 100_000, random = Math.random): SimReport {
  const gems = CRISTALLO_GEM_MULTS
  let total = 0
  let wins = 0
  for (let i = 0; i < n; i += 1) {
    if (random() < CRISTALLO_CURSE_P) continue
    const gem = gems[Math.floor(random() * gems.length)]
    total += gem
    wins += 1
  }
  const rtp = total / n
  return {
    game: 'cristallo-del-destino',
    n,
    rtpPercent: Number((rtp * 100).toFixed(2)),
    hitOrReachPercent: Number(((wins / n) * 100).toFixed(2)),
    notes: `curseP=${CRISTALLO_CURSE_P} cash@1gem`,
    warning: warnMini(rtp),
  }
}

/** Plinko 12 medium — range accettato 95–99%. */
export function simulateCaduta(n = 100_000, random = Math.random): SimReport {
  const buckets = [32, 10.8, 3.9, 1.95, 1.08, 0.58, 0.32, 0.58, 1.08, 1.95, 3.9, 10.8, 32]
  const rows = 12
  let total = 0
  for (let i = 0; i < n; i += 1) {
    let idx = 0
    for (let r = 0; r < rows; r += 1) if (random() < 0.5) idx += 1
    total += buckets[idx] ?? 0
  }
  const rtp = total / n
  let warning: string | undefined
  if (rtp > 0.99 || rtp < 0.95) warning = `Caduta RTP ${(rtp * 100).toFixed(2)}% fuori 95–99%`
  return {
    game: 'caduta-doro',
    n,
    rtpPercent: Number((rtp * 100).toFixed(2)),
    notes: '12 rows medium binomial',
    warning,
  }
}

export function simulateAllMinigames(n = 100_000): SimReport[] {
  const reports = [
    simulateAliDoro(n),
    simulateGallo(n),
    simulateCristallo(n),
    simulateCaduta(n),
  ]
  if (typeof console !== 'undefined') {
    for (const r of reports) {
      const line = `[mini-math] ${r.game} n=${r.n} RTP=${r.rtpPercent}% ${r.notes}`
      if (r.warning) console.warn(line, r.warning)
      else console.info(line)
    }
  }
  return reports
}
