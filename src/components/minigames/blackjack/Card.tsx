import { motion } from 'framer-motion'
import type { BjCard } from './types'

const SUIT_GLYPH: Record<BjCard['suit'], string> = {
  S: '♠',
  H: '♥',
  D: '♦',
  C: '♣',
}

type CardProps = {
  card?: BjCard | null
  faceDown?: boolean
  dealDelay?: number
  animate?: boolean
  small?: boolean
}

export function PlayingCard({
  card,
  faceDown = false,
  dealDelay = 0,
  animate = true,
  small = false,
}: CardProps) {
  const red = card ? card.suit === 'H' || card.suit === 'D' : false
  const showFace = Boolean(card) && !faceDown

  return (
    <motion.div
      className={`bj-card ${small ? 'is-small' : ''} ${red ? 'is-red' : 'is-black'}`}
      initial={animate ? { y: -80, x: 120, opacity: 0, rotate: -12, scale: 0.85 } : false}
      animate={{ y: 0, x: 0, opacity: 1, rotate: 0, scale: 1 }}
      transition={
        animate
          ? { delay: dealDelay, type: 'spring', stiffness: 280, damping: 22 }
          : { duration: 0 }
      }
      style={{ perspective: 900 }}
    >
      <motion.div
        className="bj-card-inner"
        initial={false}
        animate={{ rotateY: showFace ? 0 : 180 }}
        transition={animate ? { duration: 0.42, ease: [0.22, 1, 0.36, 1], delay: dealDelay * 0.15 } : { duration: 0 }}
      >
        <div className="bj-card-face bj-card-front">
          {card ? (
            <>
              <div className="bj-corner tl">
                <span className="bj-rank">{card.rank}</span>
                <span className="bj-suit">{SUIT_GLYPH[card.suit]}</span>
              </div>
              <div className="bj-pip">{SUIT_GLYPH[card.suit]}</div>
              <div className="bj-corner br">
                <span className="bj-rank">{card.rank}</span>
                <span className="bj-suit">{SUIT_GLYPH[card.suit]}</span>
              </div>
            </>
          ) : null}
        </div>
        <div className="bj-card-face bj-card-back" aria-hidden>
          <div className="bj-back-pattern">
            <span className="bj-back-logo">FH</span>
            <span className="bj-back-mark">♠</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
