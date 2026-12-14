import { resolveSpin } from './engine'
import {
  clearReelStripCache,
  getPayoutScale,
  getRarityScale,
  setPayoutScale,
  setRarityScale,
} from './reelStrips'
import { getSlotMath, isMathDevEnv } from './slotConfig'
import { getTheme, SLOT_THEMES } from './themes'
import type { SlotTheme } from './types'

export type RtpSimulationReport = {
  themeId: string
  spins: number
  bet: number
  totalBet: number
  totalWin: number
  rtp: number
  hitFrequency: number
  volatilityStdDev: number
  winShares: {
    small: number
    medium: number
    large: number
    mega: number
  }
  rarityScale: number
  payoutScale: number
  recalibrated: boolean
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

function classifyWin(mult: number): 'small' | 'medium' | 'large' | 'mega' | 'none' {
  if (mult <= 0) return 'none'
  if (mult < 2) return 'small'
  if (mult < 10) return 'medium'
  if (mult <= 50) return 'large'
  return 'mega'
}

/**
 * Simulazione headless (100k spin di default).
 * Accessibile solo in development.
 */
export function runRtpSimulation(options?: {
  themeId?: string
  spins?: number
  bet?: number
  seed?: number
  autoRecalibrate?: boolean
}): RtpSimulationReport {
  if (!isMathDevEnv()) {
    throw new Error('runRtpSimulation è disponibile solo in ambiente di sviluppo')
  }

  const themeId = options?.themeId ?? 'book-of-toro'
  const theme = getTheme(themeId) ?? SLOT_THEMES[0]
  const spins = options?.spins ?? 100_000
  const bet = options?.bet ?? 1
  const math = getSlotMath(theme.id)
  const autoRecalibrate = options?.autoRecalibrate !== false

  const runOnce = (label: string, seed: number): Omit<RtpSimulationReport, 'recalibrated' | 'warning'> => {
    const random = mulberry32(seed)
    let totalWin = 0
    let hits = 0
    const multiples: number[] = []
    const shares = { small: 0, medium: 0, large: 0, mega: 0 }
    let winCount = 0

    for (let i = 0; i < spins; i += 1) {
      const outcome = resolveSpin(theme, bet, { random })
      totalWin += outcome.totalWin
      const mult = outcome.totalWin / bet
      multiples.push(mult)
      if (outcome.totalWin > 0) {
        hits += 1
        winCount += 1
        const bucket = classifyWin(mult)
        if (bucket !== 'none') shares[bucket] += 1
      }
    }

    const mean = multiples.reduce((a, b) => a + b, 0) / multiples.length
    const variance =
      multiples.reduce((sum, m) => sum + (m - mean) * (m - mean), 0) /
      Math.max(1, multiples.length - 1)
    const rtp = totalWin / (spins * bet)
    const norm = winCount > 0 ? winCount : 1

    if (typeof console !== 'undefined') {
      console.info(
        `[RTP sim ${label}] ${theme.id}: rtp=${(rtp * 100).toFixed(2)}% hit=${(
          (hits / spins) *
          100
        ).toFixed(2)}% payoutScale=${getPayoutScale(theme.id).toFixed(3)} rarity=${getRarityScale(
          theme.id,
        ).toFixed(3)}`,
      )
    }

    return {
      themeId: theme.id,
      spins,
      bet,
      totalBet: spins * bet,
      totalWin: Number(totalWin.toFixed(2)),
      rtp,
      hitFrequency: hits / spins,
      volatilityStdDev: Math.sqrt(variance),
      winShares: {
        small: shares.small / norm,
        medium: shares.medium / norm,
        large: shares.large / norm,
        mega: shares.mega / norm,
      },
      rarityScale: getRarityScale(theme.id),
      payoutScale: getPayoutScale(theme.id),
    }
  }

  clearReelStripCache(theme.id)
  const seed = options?.seed ?? 42
  let report = runOnce('pass-1', seed)
  let recalibrated = false
  let warning: string | undefined

  const drift = Math.abs(report.rtp - math.rtpTarget)
  if (drift > math.rtpTolerance) {
    warning = `RTP effettivo ${(report.rtp * 100).toFixed(2)}% fuori target ${(
      math.rtpTarget * 100
    ).toFixed(1)}% ±${(math.rtpTolerance * 100).toFixed(0)}%`

    if (autoRecalibrate) {
      const ratio = math.rtpTarget / Math.max(0.01, report.rtp)
      setPayoutScale(theme.id, getPayoutScale(theme.id) * ratio)
      // Piccolo ritocco rarità se hit frequency lontana dal target
      if (report.hitFrequency > math.hitFrequencyTarget + 0.05) {
        setRarityScale(theme.id, getRarityScale(theme.id) * 0.92)
      } else if (report.hitFrequency < math.hitFrequencyTarget - 0.05) {
        setRarityScale(theme.id, getRarityScale(theme.id) * 1.06)
      }
      recalibrated = true
      report = runOnce('pass-2', seed + 1)
      const drift2 = Math.abs(report.rtp - math.rtpTarget)
      if (drift2 > math.rtpTolerance) {
        const ratio2 = math.rtpTarget / Math.max(0.01, report.rtp)
        setPayoutScale(theme.id, getPayoutScale(theme.id) * ratio2)
        report = runOnce('pass-3', seed + 2)
        warning = `${warning} — ricalibrato a ${(report.rtp * 100).toFixed(2)}%`
      } else {
        warning = `${warning} — ricalibrato a ${(report.rtp * 100).toFixed(2)}%`
      }
      if (typeof console !== 'undefined') console.warn(warning)
    } else if (typeof console !== 'undefined') {
      console.warn(warning)
    }
  }

  return { ...report, recalibrated, warning }
}

export function simulateAllThemes(spins = 20_000): RtpSimulationReport[] {
  if (!isMathDevEnv()) {
    throw new Error('simulateAllThemes è disponibile solo in ambiente di sviluppo')
  }
  return SLOT_THEMES.map((theme: SlotTheme) =>
    runRtpSimulation({ themeId: theme.id, spins, autoRecalibrate: true }),
  )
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
  const spins = Number(proc.argv?.[3] || 100_000)
  const report = runRtpSimulation({ themeId, spins, autoRecalibrate: true })
  console.log(JSON.stringify(report, null, 2))
}
