import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import Confetti from 'react-confetti'
import { formatEuro } from '../../game/money'

type ToroWinBannerProps = {
  kind: 'big' | 'mega'
  amount: number
  durationMs: number
  onDone?: () => void
}

export function ToroWinBanner({ kind, amount, durationMs, onDone }: ToroWinBannerProps) {
  const [size, setSize] = useState({ w: 360, h: 420 })
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const measure = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    measure()
    window.addEventListener('resize', measure)
    const t = window.setTimeout(() => {
      setVisible(false)
      window.setTimeout(() => onDone?.(), 280)
    }, durationMs)
    return () => {
      window.removeEventListener('resize', measure)
      window.clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dismiss once per banner mount
  }, [durationMs, kind, amount])

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className={`toro-win-banner kind-${kind}`}
          aria-live="polite"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            className="toro-win-veil"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
          />
          <div className="toro-win-confetti" aria-hidden="true">
            <Confetti
              width={size.w}
              height={size.h}
              numberOfPieces={kind === 'mega' ? 220 : 140}
              recycle={false}
              gravity={kind === 'mega' ? 0.28 : 0.35}
              tweenDuration={kind === 'mega' ? 5000 : 3000}
              colors={['#e2a43a', '#f6df9a', '#ffe29a', '#fff4d0', '#c9892d']}
            />
          </div>
          <motion.div
            className="toro-win-title-wrap"
            initial={{ scale: 2.4, opacity: 0, filter: 'blur(8px)' }}
            animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
            transition={{
              type: 'spring',
              stiffness: kind === 'mega' ? 120 : 160,
              damping: kind === 'mega' ? 14 : 16,
              mass: 1.05,
            }}
          >
            <p className="toro-win-kicker">{kind === 'mega' ? 'ECCEZIONALE' : 'GRANDE VINCITA'}</p>
            <motion.h3
              className="toro-win-title"
              animate={
                kind === 'mega'
                  ? { filter: ['brightness(1)', 'brightness(1.25)', 'brightness(0.95)', 'brightness(1)'] }
                  : undefined
              }
              transition={kind === 'mega' ? { duration: 0.9, repeat: 3 } : undefined}
            >
              {kind === 'mega' ? 'MEGA WIN' : 'BIG WIN'}
            </motion.h3>
            <motion.p
              className="toro-win-amount"
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.18, duration: 0.35 }}
            >
              +{formatEuro(amount)}
            </motion.p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
