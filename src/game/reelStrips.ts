import { getSlotMath } from './slotConfig'
import type { SlotSymbol, SlotTheme } from './types'
import { REEL_COUNT } from './types'

const payoutScaleByTheme = new Map<string, number>()
const stripCache = new Map<string, SlotSymbol[][]>()

export function getPayoutScale(themeId: string): number {
  if (payoutScaleByTheme.has(themeId)) return payoutScaleByTheme.get(themeId)!
  return getSlotMath(themeId).defaultPayoutScale
}

export function setPayoutScale(themeId: string, scale: number) {
  payoutScaleByTheme.set(themeId, Math.max(0.15, Math.min(40, scale)))
}

export function clearReelStripCache(themeId?: string) {
  if (themeId) stripCache.delete(themeId)
  else stripCache.clear()
}

function pickFrom(pool: SlotSymbol[], random: () => number): SlotSymbol {
  const total = pool.reduce((sum, s) => sum + Math.max(0.01, s.weight), 0)
  let ticket = random() * total
  for (const symbol of pool) {
    ticket -= Math.max(0.01, symbol.weight)
    if (ticket <= 0) return symbol
  }
  return pool[pool.length - 1]
}

function partition(theme: SlotTheme) {
  const low = theme.symbols.filter((s) => s.kind === 'letter')
  const wild = theme.symbols.filter((s) => s.id === 'wild')
  const scatter = theme.symbols.filter((s) => s.kind === 'book')
  const themeSymbols = theme.symbols.filter((s) => s.kind === 'theme' && s.id !== 'wild')
  const sorted = [...themeSymbols].sort((a, b) => b.payouts[2] - a.payouts[2])
  const premium = sorted.slice(0, Math.max(1, Math.ceil(sorted.length / 2)))
  const mid = sorted.length > 1 ? sorted.slice(Math.ceil(sorted.length / 2)) : sorted
  return { low, mid, premium, wild, scatter }
}

/**
 * Bias lettere per rullo: i rulli L/R preferiscono set diversi
 * → meno 3oak L→R, hit frequency ~25–27%.
 */
function biasedLowPool(low: SlotSymbol[], reelIndex: number): SlotSymbol[] {
  if (low.length < 3) return low
  const order = [...low]
  // Rotazione del set dominante per rullo
  const shift = reelIndex % order.length
  const rotated = [...order.slice(shift), ...order.slice(0, shift)]
  return rotated.map((s, i) => ({
    ...s,
    // Bias moderato: abbastanza per ~25–27% hit, non troppo aggressivo
    weight: i < 2 ? s.weight * 3.4 : s.weight * 0.45,
  }))
}

/**
 * Reel strip pesata 60–80 simboli.
 * Nessun Math.random per-cella in game: solo stop su strip.
 */
export function buildWeightedStrip(
  theme: SlotTheme,
  length?: number,
  random: () => number = Math.random,
  reelIndex = 0,
): SlotSymbol[] {
  const math = getSlotMath(theme.id)
  const size = length ?? math.reelStripLength
  const { low, mid, premium, wild, scatter } = partition(theme)
  const c = math.stripCounts
  const lowPool = biasedLowPool(low, reelIndex)

  // Rulli centrali: leggermente più premium/wild rari; esterni più low
  const lowN = reelIndex === 2 ? c.low - 2 : c.low
  const midN = reelIndex === 2 ? c.mid + 1 : c.mid
  const premN = reelIndex === 2 ? c.premium + 1 : c.premium
  const wildN = reelIndex === 0 || reelIndex === 4 ? Math.max(0, c.wild - 1) : c.wild

  const bag: SlotSymbol[] = []
  const fill = (pool: SlotSymbol[], n: number, fallback: SlotSymbol[]) => {
    const src = pool.length > 0 ? pool : fallback
    for (let i = 0; i < Math.max(0, n); i += 1) bag.push(pickFrom(src, random))
  }

  fill(lowPool, lowN, theme.symbols)
  fill(mid, midN, low.length ? low : theme.symbols)
  fill(premium, premN, mid.length ? mid : theme.symbols)
  // Se manca il Wild, NON sostituire con Scatter (gonfierebbe i libri): usa mid/low
  if (wild.length > 0) {
    fill(wild, wildN, mid.length ? mid : theme.symbols)
  } else {
    fill(mid.length ? mid : lowPool, wildN, theme.symbols)
  }
  fill(scatter, c.scatter, mid.length ? mid : theme.symbols)

  while (bag.length < size) bag.push(pickFrom(lowPool.length ? lowPool : theme.symbols, random))
  while (bag.length > size) bag.pop()

  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[bag[i], bag[j]] = [bag[j], bag[i]]
  }

  // Anti-cluster verticale (finestra 3 righe)
  const strip: SlotSymbol[] = []
  const remaining = [...bag]
  while (remaining.length > 0) {
    const blocked = new Set(
      [strip[strip.length - 1]?.id, strip[strip.length - 2]?.id].filter(Boolean) as string[],
    )
    let idx = remaining.findIndex((s) => !blocked.has(String(s.id)))
    if (idx < 0) idx = 0
    strip.push(remaining.splice(idx, 1)[0])
  }
  return strip
}

export function getReelStrips(theme: SlotTheme): SlotSymbol[][] {
  const cached = stripCache.get(theme.id)
  if (cached) return cached
  const strips = Array.from({ length: REEL_COUNT }, (_, reel) => {
    let s = (reel + 1) * 7919 + theme.id.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0) * 97
    const random = () => {
      s = (s * 1664525 + 1013904223) >>> 0
      return s / 0x100000000
    }
    return buildWeightedStrip(theme, getSlotMath(theme.id).reelStripLength, random, reel)
  })
  stripCache.set(theme.id, strips)
  return strips
}

export function stopFromStrip(strip: SlotSymbol[], random: () => number): SlotSymbol[] {
  const stop = Math.floor(random() * strip.length)
  return [0, 1, 2].map((row) => strip[(stop + row) % strip.length])
}
