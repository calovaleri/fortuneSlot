import { resolveSpin } from './engine'
import { clearReelStripCache, getPayoutScale, setPayoutScale } from './reelStrips'
import { DEFAULT_SLOT_MATH, getSlotMath, isMathDevEnv } from './slotConfig'
import { getTheme, SLOT_THEMES } from './themes'

export type SimulateSpinsReport = {
  themeId: string
  spins: number
  bet: number
  rtpPercent: number
  hitFrequencyPercent: number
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

/**
 * Simulazione headless obbligatoria.
 * Logga RTP, hit frequency e distribuzione vincite.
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
  let hits = 0
  const buckets = { under2x: 0, from2to10x: 0, from10to50x: 0, over50x: 0 }

  for (let i = 0; i < n; i += 1) {
    const outcome = resolveSpin(theme, bet, { random })
    totalWin += outcome.totalWin
    if (outcome.totalWin > 0) {
      hits += 1
      const mult = outcome.totalWin / bet
      if (mult < 2) buckets.under2x += 1
      else if (mult < 10) buckets.from2to10x += 1
      else if (mult <= 50) buckets.from10to50x += 1
      else buckets.over50x += 1
    }
  }

  const rtp = totalWin / (n * bet)
  const hit = hits / n
  const winNorm = hits > 0 ? hits : 1
  let warning: string | undefined
  if (rtp > 0.98 || rtp < 0.94) {
    warning = `RTP ${(rtp * 100).toFixed(2)}% fuori range 94–98%. Ricalibrare i pesi/payoutScale.`
  }
  if (hit > math.hitFrequencyMax || hit < math.hitFrequencyMin) {
    const hitWarn = `Hit frequency ${(hit * 100).toFixed(2)}% fuori target 24–30%.`
    warning = warning ? `${warning} ${hitWarn}` : hitWarn
  }

  const report: SimulateSpinsReport = {
    themeId: theme.id,
    spins: n,
    bet,
    rtpPercent: Number((rtp * 100).toFixed(2)),
    hitFrequencyPercent: Number((hit * 100).toFixed(2)),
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
      `[simulateSpins] ${theme.id} n=${n} RTP=${report.rtpPercent}% hit=${report.hitFrequencyPercent}% scale=${report.payoutScale.toFixed(3)}`,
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
 * Calibra payoutScale finché RTP∈[94,97] e hit∈[24,30] (max 8 pass).
 */
export function calibrateSlotMath(themeId = 'book-of-toro', spins = 80_000): SimulateSpinsReport {
  if (!isMathDevEnv()) {
    throw new Error('calibrateSlotMath è disponibile solo in development')
  }

  clearReelStripCache(themeId)
  setPayoutScale(themeId, getSlotMath(themeId).defaultPayoutScale)

  let report = simulateSpins(spins, { themeId, seed: 7, silent: true })
  const math = getSlotMath(themeId)

  for (let pass = 0; pass < 8; pass += 1) {
    const rtpOk = report.rtpPercent >= math.rtpMin * 100 && report.rtpPercent <= math.rtpMax * 100
    const hitOk =
      report.hitFrequencyPercent >= math.hitFrequencyMin * 100 &&
      report.hitFrequencyPercent <= math.hitFrequencyMax * 100
    if (rtpOk && hitOk) break

    // Hit troppo alta → non si sistema col payoutScale; richiede minMatch (già 4).
    // RTP: scala lineare verso target.
    const rtp = report.rtpPercent / 100
    if (rtp > 0.01) {
      setPayoutScale(themeId, getPayoutScale(themeId) * (math.rtpTarget / rtp))
    }
    report = simulateSpins(spins, { themeId, seed: 11 + pass, silent: true })
  }

  // Bake scale trovata come default runtime
  DEFAULT_SLOT_MATH.defaultPayoutScale = getPayoutScale(themeId)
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
    calibrateSlotMath(themeId, 60_000)
  } catch (err) {
    console.warn('[slot-math] check fallito', err)
  }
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
  const themeId = proc.argv?.[2] || 'book-of-toro'
  const report = calibrateSlotMath(themeId, 80_000)
  console.log(JSON.stringify(report, null, 2))
  const okRtp = report.rtpPercent >= 94 && report.rtpPercent <= 97
  const okHit = report.hitFrequencyPercent >= 24 && report.hitFrequencyPercent <= 30
  if (!okRtp || !okHit) {
    console.error('❌ Target non raggiunti (RTP 94–97, hit 24–30)')
    proc.env.EXIT_CODE = '1'
  } else {
    console.info('✅ Target raggiunti')
  }
}
