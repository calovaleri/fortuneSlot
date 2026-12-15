import { useCallback, useMemo } from 'react'
import { resolveSpin, type SpinOutcome } from '../game/engine'
import { getSlotMath, MAX_BET, MIN_BET } from '../game/slotConfig'
import { getTheme } from '../game/themes'
import type { SlotSymbol, SlotTheme } from '../game/types'

/**
 * Hook sul motore matematico (nessuna UI/audio).
 * Espone resolve di uno spin e i limiti di puntata della config.
 */
export function useSlotLogic(themeId: string) {
  const theme = useMemo(() => getTheme(themeId), [themeId])
  const math = useMemo(() => getSlotMath(themeId), [themeId])

  const spin = useCallback(
    (
      bet: number,
      options?: {
        expandingSymbol?: SlotSymbol | null
        mysteryMerge?: boolean
        stickyWilds?: number
        mirrorReels?: boolean
        random?: () => number
      },
    ): SpinOutcome | null => {
      if (!theme) return null
      const capped = Math.max(MIN_BET, Math.min(MAX_BET, bet))
      return resolveSpin(theme, capped, options)
    },
    [theme],
  )

  return {
    theme: theme as SlotTheme | undefined,
    math,
    minBet: math.minBet,
    maxBet: math.maxBet,
    rtpTarget: math.rtpTarget,
    hitFrequencyTarget: math.hitFrequencyTarget,
    volatility: math.volatility,
    spin,
  }
}
