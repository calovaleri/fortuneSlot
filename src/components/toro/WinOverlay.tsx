import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import Confetti from 'react-confetti'
import { formatEuro } from '../../game/money'
import { isLowSlotPerf, isMobileSlotViewport } from '../../game/slotPerf'
import { playBigWinFanfare, playFanfare } from '../../game/sounds'

export type ProgressiveWinTier = 'normal' | 'big' | 'mega'

export function getWinMultiplier(winAmount: number, betAmount: number): number {
  if (winAmount <= 0 || betAmount <= 0) return 0
  return winAmount / betAmount
}

export function getProgressiveWinTier(
  winAmount: number,
  betAmount: number,
  /** Soglia MEGA (default 50× per Toro; Smeraldo usa 20×) */
  megaAt = 50,
): ProgressiveWinTier | null {
  const multiplier = getWinMultiplier(winAmount, betAmount)
  if (multiplier <= 0) return null
  if (multiplier < 5) return 'normal'
  if (multiplier < megaAt) return 'big'
  return 'mega'
}

export function winFxDurationMs(tier: ProgressiveWinTier): number {
  if (tier === 'normal') return 1500
  if (tier === 'big') return 3000
  return 5000
}

export function winCountUpMs(tier: ProgressiveWinTier): number {
  if (tier === 'normal') return 700
  if (tier === 'big') return 2000
  return 2500
}

type WinOverlayProps = {
  winAmount: number
  betAmount: number
  active: boolean
  soundEnabled?: boolean
  onComplete?: () => void
  /** Soglia MEGA (default 50×). Cuore di Smeraldo: 20× */
  megaAt?: number
  confettiColors?: string[]
}

/**
 * Overlay vincite progressive (Toro / Smeraldo).
 * Calcola multiplier = winAmount / betAmount.
 * Non altera crediti/logica: solo FX. Il parent blocca GIRA fino a onComplete.
 */
export function WinOverlay({
  winAmount,
  betAmount,
  active,
  soundEnabled = true,
  onComplete,
  megaAt = 50,
  confettiColors,
}: WinOverlayProps) {
  const tier = useMemo(
    () => getProgressiveWinTier(winAmount, betAmount, megaAt),
    [winAmount, betAmount, megaAt],
  )
  const [size, setSize] = useState({ w: 360, h: 420 })
  const [visible, setVisible] = useState(false)
  const endTimerRef = useRef(0)
  const lite = isMobileSlotViewport() || isLowSlotPerf()

  useEffect(() => {
    if (!active || !tier) {
      setVisible(false)
      return
    }

    const duration = lite ? Math.min(winFxDurationMs(tier), 2200) : winFxDurationMs(tier)

    if (tier === 'normal') {
      const t = window.setTimeout(() => onComplete?.(), duration)
      return () => window.clearTimeout(t)
    }

    setVisible(true)
    if (tier === 'big') playBigWinFanfare(soundEnabled)
    if (tier === 'mega') playFanfare(soundEnabled)

    window.clearTimeout(endTimerRef.current)
    const t = window.setTimeout(() => {
      setVisible(false)
      endTimerRef.current = window.setTimeout(() => onComplete?.(), lite ? 180 : 320)
    }, duration)

    return () => {
      window.clearTimeout(t)
      window.clearTimeout(endTimerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one run per celebration
  }, [active, tier, winAmount, betAmount, soundEnabled, lite])

  useEffect(() => {
    const measure = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  if (!tier || tier === 'normal') return null

  const isMega = tier === 'mega'
  const multiplier = getWinMultiplier(winAmount, betAmount)
  const skipConfetti = isLowSlotPerf()
  const confettiCount = lite ? Math.min(30, isMega ? 28 : 18) : isMega ? 180 : 100

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className={`toro-win-overlay kind-${tier}`}
          aria-live="polite"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: lite ? 0.18 : 0.3, ease: 'easeOut' }}
        >
          <div className="toro-win-overlay-veil" aria-hidden="true" />
          {isMega && !lite ? (
            <motion.div
              className="toro-win-flash"
              aria-hidden="true"
              initial={{ opacity: 0.9 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
            />
          ) : null}
          {!skipConfetti ? (
            <div className="toro-win-confetti" aria-hidden="true">
              <Confetti
                width={size.w}
                height={size.h}
                numberOfPieces={confettiCount}
                recycle={false}
                gravity={isMega ? 0.28 : 0.36}
                tweenDuration={lite ? 1800 : isMega ? 4000 : 2800}
                colors={
                  confettiColors ??
                  ['#e2a43a', '#f6df9a', '#ffe29a', '#fff4d0', '#c9892d', '#ffffff']
                }
              />
            </div>
          ) : null}
          <motion.div
            className="toro-win-title-wrap"
            initial={{ opacity: 0, scale: lite ? 0.92 : 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: lite ? 0.22 : 0.45, ease: 'easeOut' }}
          >
            <p className="toro-win-kicker">{isMega ? 'ECCEZIONALE' : 'GRANDE VINCITA'}</p>
            <h3 className={`toro-win-title${isMega ? ' is-mega' : ''}`}>
              {isMega ? 'MEGA WIN' : 'BIG WIN'}
            </h3>
            <p className="toro-win-amount">+{formatEuro(winAmount)}</p>
            <p className="toro-win-mult">×{multiplier.toFixed(1)}</p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
