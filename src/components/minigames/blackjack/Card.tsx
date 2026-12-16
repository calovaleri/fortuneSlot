import { motion } from 'framer-motion'
import type { BjCard, Rank } from './types'

const SUIT_GLYPH: Record<BjCard['suit'], string> = {
  S: '♠',
  H: '♥',
  D: '♦',
  C: '♣',
}

/** Layout pips per carte 2–10 (coordinate % relative al fronte). */
const PIP_LAYOUT: Partial<Record<Rank, Array<[number, number, boolean?]>>> = {
  '2': [
    [50, 22],
    [50, 78, true],
  ],
  '3': [
    [50, 20],
    [50, 50],
    [50, 80, true],
  ],
  '4': [
    [32, 22],
    [68, 22],
    [32, 78, true],
    [68, 78, true],
  ],
  '5': [
    [32, 22],
    [68, 22],
    [50, 50],
    [32, 78, true],
    [68, 78, true],
  ],
  '6': [
    [32, 22],
    [68, 22],
    [32, 50],
    [68, 50],
    [32, 78, true],
    [68, 78, true],
  ],
  '7': [
    [32, 20],
    [68, 20],
    [50, 36],
    [32, 52],
    [68, 52],
    [32, 80, true],
    [68, 80, true],
  ],
  '8': [
    [32, 18],
    [68, 18],
    [50, 34],
    [32, 50],
    [68, 50],
    [50, 66, true],
    [32, 82, true],
    [68, 82, true],
  ],
  '9': [
    [32, 16],
    [68, 16],
    [32, 36],
    [68, 36],
    [50, 50],
    [32, 64, true],
    [68, 64, true],
    [32, 84, true],
    [68, 84, true],
  ],
  '10': [
    [32, 14],
    [68, 14],
    [50, 28],
    [32, 40],
    [68, 40],
    [32, 60, true],
    [68, 60, true],
    [50, 72, true],
    [32, 86, true],
    [68, 86, true],
  ],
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
  const glyph = card ? SUIT_GLYPH[card.suit] : ''
  const pips = card ? PIP_LAYOUT[card.rank] : undefined
  const face = card && (card.rank === 'J' || card.rank === 'Q' || card.rank === 'K' || card.rank === 'A')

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
        transition={
          animate
            ? { duration: 0.42, ease: [0.22, 1, 0.36, 1], delay: dealDelay * 0.15 }
            : { duration: 0 }
        }
      >
        <div className="bj-card-face bj-card-front">
          {card ? (
            <>
              <div className="bj-card-sheen" aria-hidden />
              <div className="bj-corner tl">
                <span className="bj-rank">{card.rank === '10' ? '10' : card.rank}</span>
                <span className="bj-suit">{glyph}</span>
              </div>
              <div className="bj-corner br" aria-hidden>
                <span className="bj-rank">{card.rank === '10' ? '10' : card.rank}</span>
                <span className="bj-suit">{glyph}</span>
              </div>

              {face ? (
                <div className={`bj-face-center is-${card.rank.toLowerCase()}`}>
                  <span className="bj-face-glyph">{glyph}</span>
                  <span className="bj-face-letter">{card.rank}</span>
                  <span className="bj-face-ornament" aria-hidden>
                    ❦
                  </span>
                </div>
              ) : (
                <div className="bj-pips">
                  {(pips ?? [[50, 50] as [number, number]]).map(([x, y, flip], i) => (
                    <span
                      key={i}
                      className={`bj-pip-item ${flip ? 'is-flip' : ''}`}
                      style={{ left: `${x}%`, top: `${y}%` }}
                    >
                      {glyph}
                    </span>
                  ))}
                </div>
              )}
            </>
          ) : null}
        </div>

        <div className="bj-card-face bj-card-back" aria-hidden>
          <div className="bj-back-border">
            <div className="bj-back-pattern">
              <span className="bj-back-diamond" />
              <span className="bj-back-diamond alt" />
              <span className="bj-back-logo">FH</span>
              <span className="bj-back-word">Fortune Hall</span>
              <span className="bj-back-suits">♠ ♥ ♦ ♣</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
