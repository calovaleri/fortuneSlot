/** Detection modalità prestazioni ridotte per animazioni slot. */

export function isLowSlotPerf(): boolean {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
  if (window.matchMedia('(update: slow)').matches) return true
  const cores = navigator.hardwareConcurrency ?? 8
  if (cores > 0 && cores < 4) return true
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  if (typeof mem === 'number' && mem > 0 && mem <= 2) return true
  return false
}

export function isMobileSlotViewport(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(max-width: 1023px)').matches
}
