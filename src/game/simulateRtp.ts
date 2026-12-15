/**
 * Simulazione sessione completa (base + free spins + side event).
 * Solo development — calibra RTP 94–96.5% e hit 24–28%.
 */

import { chooseExpandingSymbol, resolveSpin } from './engine'
import { rollSideEvent } from './events'
import {
  clearReelStripCache,
  getPayoutScale,
  setPayoutScale,
} from './reelStrips'
import {
  DEFAULT_SLOT_MATH,
  THEME_MATH,
  getSlotMath,
  isMathDevEnv,
} from './slotConfig'
import { getTheme, SLOT_THEMES } from './themes'

export type SimulateSpinsReport = {
  themeId: string
  spins: number
  paidSpins: number
  bet: number
  rtpPercent: number
  hitFrequencyPercent: number
  volatilityStd: number
  winSharesPercent: {
    under2x: number
    from2to10x: number
    from10to50x: number
    over50x: number
  }
  payoutScale: number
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

type SessionSpin = {
  win: number
  paid: boolean
}

/**
 * Un ciclo di gioco realistico: puntata, side-event, free spins espandenti.
 */
function playSessionSpin(
  theme: ReturnType<typeof getTheme> & object,
  bet: number,
  random: () => number,
  state: {
    freeSpinsLeft: number
    expanding: ReturnType<typeof chooseExpandingSymbol> | null
    auroraLeft: number
  },
): SessionSpin {
  const t = theme!
  const inFree = state.freeSpinsLeft > 0
  const paid = !inFree
  const side = inFree ? null : rollSideEvent(t.id, bet, random)

  let outcome = resolveSpin(t, bet, {
    expandingSymbol: inFree ? state.expanding : null,
    mysteryMerge: side?.id === 'mystery_merge',
    stickyWilds: side?.id === 'sticky_wilds' ? side.count : 0,
    mirrorReels: side?.id === 'mirror_reels',
    random,
  })

  let win = outcome.totalWin

  if (side?.id === 'coin_rain') win += side.amount
  if (side?.id === 'multiplier_storm' && win > 0) win *= side.mult
  if (side?.id === 'tide_surge' && win > 0) win *= side.mult
  if (side?.id === 'duel_strike') win += side.amount
  if (side?.id === 'jackpot_tease') win += side.amount
  if (side?.id === 'ember_burst') win += side.amount
  if (side?.id === 'aurora_boost') state.auroraLeft = side.spins
  if (state.auroraLeft > 0 && win > 0 && !inFree) {
    win *= 1.25
    state.auroraLeft -= 1
  }

  if (side?.id === 'respins' && win <= 0) {
    const respin = resolveSpin(t, bet, { random })
    win += respin.totalWin
  }

  if (inFree) {
    state.freeSpinsLeft -= 1
    if (state.freeSpinsLeft <= 0) state.expanding = null
  }

  if (outcome.freeSpinsTriggered > 0 && !inFree) {
    state.freeSpinsLeft += outcome.freeSpinsTriggered
    state.expanding = chooseExpandingSymbol(t, random)
  }

  // Retrigger in free
  if (outcome.freeSpinsTriggered > 0 && inFree) {
    state.freeSpinsLeft += outcome.freeSpinsTriggered
  }

  return { win: Number(win.toFixed(4)), paid }
}

/**
 * Simulazione headless obbligatoria (sessione completa).
 * Logga RTP, hit frequency, volatilità e distribuzione vincite.
 */
export function simulateSpins(
  n = 100_000,
  options?: { themeId?: string; bet?: number; seed?: number; silent?: boolean },
): SimulateSpinsReport {
  if (!isMathDevEnv()) {
    throw new Error('simulateSpins è disponibile solo in development')
  }

  const themeId = options?.themeId ?? 'book-of-toro'
  const theme = getTheme(themeId) ?? SLOT_THEMES[0]
  const bet = options?.bet ?? 1
  const random = mulberry32(options?.seed ?? 42)
  const math = getSlotMath(theme.id)

  let totalWin = 0
  let totalWager = 0
  let paidHits = 0
  let paidSpins = 0
  const buckets = { under2x: 0, from2to10x: 0, from10to50x: 0, over50x: 0 }
  const winMults: number[] = []

  const state = {
    freeSpinsLeft: 0,
    expanding: null as ReturnType<typeof chooseExpandingSymbol> | null,
    auroraLeft: 0,
  }

  // n = spin a pagamento (le free spins sono annidate e contano nel RTP)
  while (paidSpins < n) {
    const spin = playSessionSpin(theme, bet, random, state)
    if (spin.paid) {
      totalWager += bet
      paidSpins += 1
      if (spin.win > 0) {
        paidHits += 1
        const mult = spin.win / bet
        winMults.push(mult)
        // Distribuzione solo su spin a pagamento (base game)
        if (mult < 2) buckets.under2x += 1
        else if (mult < 10) buckets.from2to10x += 1
        else if (mult <= 50) buckets.from10to50x += 1
        else buckets.over50x += 1
      }
    }
    // Free spins: solo RTP, non hit/distribuzione base
    totalWin += spin.win
  }

  const wager = Math.max(totalWager, bet)
  const rtp = totalWin / wager
  const hit = paidHits / paidSpins
  const winNorm = Math.max(1, buckets.under2x + buckets.from2to10x + buckets.from10to50x + buckets.over50x)

  // Deviazione standard dei moltiplicatori vincita (volatilità empirica)
  let volatilityStd = 0
  if (winMults.length > 1) {
    const mean = winMults.reduce((a, b) => a + b, 0) / winMults.length
    const varSum = winMults.reduce((a, m) => a + (m - mean) ** 2, 0) / (winMults.length - 1)
    volatilityStd = Math.sqrt(varSum)
  }

  let warning: string | undefined
  if (rtp > 0.98 || rtp < 0.94) {
    warning = `RTP ${(rtp * 100).toFixed(2)}% fuori range 94–98%. Ricalibrare i pesi/payoutScale.`
  }
  if (hit > math.hitFrequencyMax || hit < math.hitFrequencyMin) {
    const hitWarn = `Hit frequency ${(hit * 100).toFixed(2)}% (paid) fuori target ${Math.round(math.hitFrequencyMin * 100)}–${Math.round(math.hitFrequencyMax * 100)}%.`
    warning = warning ? `${warning} ${hitWarn}` : hitWarn
  }

  const underShare = (buckets.under2x / winNorm) * 100
  if (underShare < 50) {
    const distWarn = `Distribuzione under2x=${underShare.toFixed(1)}% (target ~70%).`
    warning = warning ? `${warning} ${distWarn}` : distWarn
  }

  const report: SimulateSpinsReport = {
    themeId: theme.id,
    spins: n,
    paidSpins,
    bet,
    rtpPercent: Number((rtp * 100).toFixed(2)),
    hitFrequencyPercent: Number((hit * 100).toFixed(2)),
    volatilityStd: Number(volatilityStd.toFixed(3)),
    winSharesPercent: {
      under2x: Number(((buckets.under2x / winNorm) * 100).toFixed(2)),
      from2to10x: Number(((buckets.from2to10x / winNorm) * 100).toFixed(2)),
      from10to50x: Number(((buckets.from10to50x / winNorm) * 100).toFixed(2)),
      over50x: Number(((buckets.over50x / winNorm) * 100).toFixed(2)),
    },
    payoutScale: getPayoutScale(theme.id),
    warning,
  }

  if (!options?.silent && typeof console !== 'undefined') {
    console.info(
      `[simulateSpins] ${theme.id} n=${n} paid=${paidSpins} RTP=${report.rtpPercent}% hit=${report.hitFrequencyPercent}% σ=${report.volatilityStd} scale=${report.payoutScale.toFixed(3)}`,
      report.winSharesPercent,
    )
    if (warning) console.warn(`[simulateSpins] ${warning}`)
  }

  return report
}

/** Alias legacy */
export const runRtpSimulation = (options?: {
  themeId?: string
  spins?: number
  bet?: number
  seed?: number
}) => {
  const r = simulateSpins(options?.spins ?? 100_000, {
    themeId: options?.themeId,
    bet: options?.bet,
    seed: options?.seed,
  })
  return {
    themeId: r.themeId,
    spins: r.spins,
    bet: r.bet,
    rtp: r.rtpPercent / 100,
    hitFrequency: r.hitFrequencyPercent / 100,
    warning: r.warning,
    payoutScale: r.payoutScale,
  }
}

/**
 * Calibra payoutScale finché RTP∈[94,96.5] (max 10 pass).
 * Hit frequency dipende dai strip — se fuori range, warning (non forza scale).
 */
export function calibrateSlotMath(themeId = 'book-of-toro', spins = 80_000): SimulateSpinsReport {
  if (!isMathDevEnv()) {
    throw new Error('calibrateSlotMath è disponibile solo in development')
  }

  clearReelStripCache(themeId)
  const math = getSlotMath(themeId)
  setPayoutScale(themeId, math.defaultPayoutScale)

  let report = simulateSpins(spins, { themeId, seed: 42, silent: true })

  for (let pass = 0; pass < 12; pass += 1) {
    const rtpOk = report.rtpPercent >= math.rtpMin * 100 && report.rtpPercent <= math.rtpMax * 100
    if (rtpOk) break

    const rtp = report.rtpPercent / 100
    if (rtp > 0.01) {
      // Fattore smorzato per evitare overshoot
      const factor = Math.pow(math.rtpTarget / rtp, 0.85)
      const next = getPayoutScale(themeId) * factor
      setPayoutScale(themeId, Math.max(0.2, Math.min(40, next)))
    }
    report = simulateSpins(spins, { themeId, seed: 42, silent: true })
  }

  // Verifica finale 100k + micro-nudge se fuori range
  report = simulateSpins(100_000, { themeId, seed: 42, silent: true })
  for (let nudge = 0; nudge < 4; nudge += 1) {
    const rtp = report.rtpPercent / 100
    const rtpOk = rtp >= math.rtpMin && rtp <= math.rtpMax
    if (rtpOk) break
    if (rtp > 0.01) {
      setPayoutScale(
        themeId,
        Math.max(0.2, Math.min(40, getPayoutScale(themeId) * (math.rtpTarget / rtp))),
      )
    }
    report = simulateSpins(100_000, { themeId, seed: 42, silent: true })
  }

  const baked = Number(getPayoutScale(themeId).toFixed(3))
  THEME_MATH[themeId] = { ...(THEME_MATH[themeId] ?? {}), defaultPayoutScale: baked }
  if (themeId === 'book-of-toro') {
    DEFAULT_SLOT_MATH.defaultPayoutScale = baked
  }
  setPayoutScale(themeId, baked)

  report = simulateSpins(100_000, { themeId, seed: 42 })
  return report
}

const startedThemes = new Set<string>()

/** Avvio slot in DEV: una simulazione per tema (no UI). */
export function runDevSlotMathCheck(themeId: string) {
  if (!isMathDevEnv()) return
  if (startedThemes.has(themeId)) return
  startedThemes.add(themeId)
  try {
    console.info(`[slot-math] Avvio check RTP/hit per ${themeId}…`)
    calibrateSlotMath(themeId, 50_000)
  } catch (err) {
    console.warn('[slot-math] check fallito', err)
  }
}

/** Calibra tutte le slot e stampa report. */
export function calibrateAllThemes(spins = 60_000): SimulateSpinsReport[] {
  const reports: SimulateSpinsReport[] = []
  for (const theme of SLOT_THEMES) {
    clearReelStripCache(theme.id)
    const report = calibrateSlotMath(theme.id, spins)
    reports.push(report)
  }
  return reports
}

const proc = (globalThis as {
  process?: { argv?: string[]; env?: Record<string, string | undefined> }
}).process

const isMain =
  Boolean(proc?.argv?.[1]) &&
  (proc!.argv![1].endsWith('simulateRtp.ts') || proc!.argv![1].endsWith('simulateRtp.js'))

if (isMain && proc) {
  proc.env = proc.env ?? {}
  proc.env.NODE_ENV = proc.env.NODE_ENV || 'development'
  const arg = proc.argv?.[2]
  if (arg === '--all') {
    const reports = calibrateAllThemes(50_000)
    let failed = 0
    for (const report of reports) {
      const okRtp = report.rtpPercent >= 94 && report.rtpPercent <= 96.5
      const okHit = report.hitFrequencyPercent >= 23 && report.hitFrequencyPercent <= 29.5
      const mark = okRtp && okHit ? '✅' : '❌'
      if (!okRtp || !okHit) failed += 1
      console.info(
        `${mark} ${report.themeId} RTP=${report.rtpPercent}% hit=${report.hitFrequencyPercent}% scale=${report.payoutScale} dist=${JSON.stringify(report.winSharesPercent)}`,
      )
    }
    if (failed) {
      console.error(`❌ ${failed}/${reports.length} fuori target`)
      proc.env.EXIT_CODE = '1'
    } else {
      console.info('✅ Tutte le slot nel range RTP/hit')
      console.info(
        'THEME scales:',
        Object.fromEntries(
          reports.map((r) => [r.themeId, r.payoutScale]),
        ),
      )
    }
  } else {
    const themeId = arg || 'book-of-toro'
    const report = calibrateSlotMath(themeId, 80_000)
    console.log(JSON.stringify(report, null, 2))
    const okRtp = report.rtpPercent >= 94 && report.rtpPercent <= 96.5
    const okHit = report.hitFrequencyPercent >= 23 && report.hitFrequencyPercent <= 29.5
    if (!okRtp || !okHit) {
      console.error('❌ Target non raggiunti (RTP 94–96.5, hit 23–29.5)')
      proc.env.EXIT_CODE = '1'
    } else {
      console.info('✅ Target raggiunti')
    }
  }
}
