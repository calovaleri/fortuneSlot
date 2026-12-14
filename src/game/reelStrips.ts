import { getSlotMath } from './slotConfig'
import type { SlotSymbol, SlotTheme } from './types'

export type SymbolBand = 'low' | 'mid' | 'premium' | 'special'

/** Scala special/premium sulla strip (ricalibrazione fine) */
const rarityScaleByTheme = new Map<string, number>()
/** Scala moltiplicatori di linea (calibrazione RTP primaria) */
const payoutScaleByTheme = new Map<string, number>()

export function getRarityScale(themeId: string): number {
  if (rarityScaleByTheme.has(themeId)) return rarityScaleByTheme.get(themeId)!
  return getSlotMath(themeId).defaultRarityScale
}

export function setRarityScale(themeId: string, scale: number) {
  rarityScaleByTheme.set(themeId, Math.max(0.55, Math.min(1.6, scale)))
  stripCache.delete(themeId)
}

export function getPayoutScale(themeId: string): number {
  if (payoutScaleByTheme.has(themeId)) return payoutScaleByTheme.get(themeId)!
  return getSlotMath(themeId).defaultPayoutScale
}

export function setPayoutScale(themeId: string, scale: number) {
  payoutScaleByTheme.set(themeId, Math.max(0.5, Math.min(2.5, scale)))
}

export function classifySymbol(symbol: SlotSymbol): SymbolBand {
  if (symbol.kind === 'book' || symbol.id === 'wild') return 'special'
  if (symbol.kind === 'letter') return 'low'
  const top = symbol.payouts[2]
  if (top >= 200) return 'premium'
  return 'mid'
}

function weightedPick(pool: SlotSymbol[], random: () => number): SlotSymbol {
  const total = pool.reduce((sum, s) => sum + Math.max(0.01, s.weight), 0)
  let ticket = random() * total
  for (const symbol of pool) {
    ticket -= Math.max(0.01, symbol.weight)
    if (ticket <= 0) return symbol
  }
  return pool[pool.length - 1]
}

/**
 * Costruisce una reel strip pesata (40–80 simboli) con mix realistico:
 * bassi ~60%, medi ~25%, premium ~10%, wild/scatter ~5%.
 */
export function buildWeightedStrip(
  theme: SlotTheme,
  length?: number,
  random: () => number = Math.random,
): SlotSymbol[] {
  const math = getSlotMath(theme.id)
  const size = length ?? math.reelStripLength
  const rarity = getRarityScale(theme.id)

  const bands: Record<SymbolBand, SlotSymbol[]> = {
    low: [],
    mid: [],
    premium: [],
    special: [],
  }
  for (const symbol of theme.symbols) {
    bands[classifySymbol(symbol)].push(symbol)
  }

  // Fallback se una banda è vuota
  const safe = (band: SymbolBand): SlotSymbol[] => {
    if (bands[band].length > 0) return bands[band]
    if (bands.low.length > 0) return bands.low
    return theme.symbols
  }

  const counts = {
    low: Math.round(size * math.stripMix.low),
    mid: Math.round(size * math.stripMix.mid),
    premium: Math.max(1, Math.round(size * math.stripMix.premium * rarity)),
    special: Math.max(1, Math.round(size * math.stripMix.special * rarity)),
  }

  let assigned = counts.low + counts.mid + counts.premium + counts.special
  while (assigned < size) {
    counts.low += 1
    assigned += 1
  }
  while (assigned > size && counts.low > 8) {
    counts.low -= 1
    assigned -= 1
  }

  const bag: SlotSymbol[] = []
  const pushBand = (band: SymbolBand, n: number) => {
    const pool = safe(band)
    for (let i = 0; i < n; i += 1) bag.push(weightedPick(pool, random))
  }
  pushBand('low', counts.low)
  pushBand('mid', counts.mid)
  pushBand('premium', counts.premium)
  pushBand('special', counts.special)

  // Shuffle Fisher–Yates
  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[bag[i], bag[j]] = [bag[j], bag[i]]
  }

  // Anti-cluster: evita 3+ simboli uguali consecutivi (abbassa hit frequency artificiale)
  const strip: SlotSymbol[] = []
  const remaining = [...bag]
  while (remaining.length > 0) {
    let idx = 0
    if (strip.length >= 2) {
      const a = strip[strip.length - 1]?.id
      const b = strip[strip.length - 2]?.id
      if (a && a === b) {
        const alt = remaining.findIndex((s) => s.id !== a)
        if (alt >= 0) idx = alt
      }
    }
    strip.push(remaining.splice(idx, 1)[0])
  }
  return strip
}

const stripCache = new Map<string, SlotSymbol[][]>()

/** 5 reel strips per tema (cache; invalidata da setRarityScale) */
export function getReelStrips(theme: SlotTheme): SlotSymbol[][] {
  const cached = stripCache.get(theme.id)
  if (cached) return cached
  const strips = Array.from({ length: 5 }, (_, reel) => {
    // Seed deterministico leggero per varietà tra rulli senza Math.random puro a ogni cella
    let s = (reel + 1) * 9973 + theme.id.length * 131
    const random = () => {
      s = (s * 1664525 + 1013904223) >>> 0
      return s / 0x100000000
    }
    return buildWeightedStrip(theme, getSlotMath(theme.id).reelStripLength, random)
  })
  stripCache.set(theme.id, strips)
  return strips
}

export function clearReelStripCache(themeId?: string) {
  if (themeId) stripCache.delete(themeId)
  else stripCache.clear()
}

/** Estrae 3 simboli contigui da uno stop casuale sulla strip */
export function stopFromStrip(strip: SlotSymbol[], random = Math.random): SlotSymbol[] {
  const stop = Math.floor(random() * strip.length)
  return [0, 1, 2].map((row) => strip[(stop + row) % strip.length])
}
