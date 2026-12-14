import { motion } from 'framer-motion'
import { formatEuro } from '../../game/money'

type ToroWinValueProps = {
  value: number
  counting: boolean
}

/** Contatore VINCITA con presence framer-motion durante il count-up */
export function ToroWinValue({ value, counting }: ToroWinValueProps) {
  return (
    <motion.p
      className={`hud-value win${counting && value > 0 ? ' is-counting' : ''}`}
      key={counting ? 'counting' : 'idle'}
      initial={counting ? { scale: 1.18, opacity: 0.55 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
    >
      {formatEuro(Math.max(0, value))}
    </motion.p>
  )
}
