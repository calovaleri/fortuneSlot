import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { CRISTALLO_CURSE_CHANCE, CRISTALLO_MULTS, getMiniGame } from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { MiniGameShell } from './MiniGameShell'
import { miniClick, miniLose, miniWin } from './miniSounds'

type Cell =
  | { state: 'hidden' }
  | { state: 'gem'; mult: number }
  | { state: 'curse' }

function freshGrid(): Cell[] {
  return Array.from({ length: 25 }, () => ({ state: 'hidden' as const }))
}

export function CristalloDelDestino() {
  const meta = getMiniGame('cristallo-del-destino')!
  const { balance, takeBet, creditWin, refill, demoMode, setDemoMode } = useMiniGameBalance()
  const [bet, setBet] = useState(1)
  const [grid, setGrid] = useState<Cell[]>(freshGrid)
  const [active, setActive] = useState(false)
  const [stake, setStake] = useState(0)
  const [mult, setMult] = useState(1)
  const [bust, setBust] = useState(false)
  const [message, setMessage] = useState('Scegli una gemma nascosta')

  const potential = useMemo(() => Number((stake * mult).toFixed(2)), [stake, mult])

  function startRound() {
    if (active) return
    if (!takeBet(bet)) {
      setMessage('Saldo insufficiente')
      return
    }
    miniClick()
    setStake(bet)
    setMult(1)
    setGrid(freshGrid())
    setActive(true)
    setBust(false)
    setMessage('Rivelazione in corso…')
  }

  function reveal(index: number) {
    if (!active || bust || grid[index].state !== 'hidden') return
    miniClick()
    const cursed = Math.random() < CRISTALLO_CURSE_CHANCE
    if (cursed) {
      setGrid((g) => g.map((c, i) => (i === index ? { state: 'curse' } : c)))
      setActive(false)
      setBust(true)
      setStake(0)
      setMult(1)
      miniLose()
      setMessage('Pietra maledetta! Hai perso la puntata.')
      return
    }
    const gem = CRISTALLO_MULTS[Math.floor(Math.random() * CRISTALLO_MULTS.length)]
    setGrid((g) => g.map((c, i) => (i === index ? { state: 'gem', mult: gem } : c)))
    setMult((m) => Number((m * gem).toFixed(2)))
    setMessage(`Cristallo ×${gem}! Continua o incassa.`)
  }

  function cashOut() {
    if (!active || bust || stake <= 0) return
    const win = Number((stake * mult).toFixed(2))
    creditWin(win)
    miniWin()
    setActive(false)
    setStake(0)
    setMult(1)
    setMessage(`Incassato ${formatEuro(win)}`)
  }

  function resetBoard() {
    setGrid(freshGrid())
    setActive(false)
    setBust(false)
    setStake(0)
    setMult(1)
    setMessage('Nuova partita pronta')
  }

  return (
    <MiniGameShell
      meta={meta}
      balance={balance}
      bet={bet}
      onBetChange={setBet}
      demoMode={demoMode}
      onToggleDemo={() => setDemoMode((v) => !v)}
      onRefill={refill}
      side={
        <div className="mg-stats">
          <p>
            Moltiplicatore <strong>×{mult.toFixed(2)}</strong>
          </p>
          <p>
            Potenziale <strong>{formatEuro(potential)}</strong>
          </p>
          <p className="mg-msg">{message}</p>
          <div className="mg-side-actions">
            {!active ? (
              <button type="button" className="mg-btn primary" onClick={startRound}>
                Inizia
              </button>
            ) : (
              <button type="button" className="mg-btn primary" onClick={cashOut}>
                Incassa
              </button>
            )}
            <button type="button" className="mg-btn ghost" onClick={resetBoard}>
              Nuova partita
            </button>
          </div>
        </div>
      }
    >
      <div className="cristallo-board" role="grid" aria-label="Griglia cristalli">
        {grid.map((cell, i) => (
          <button
            key={i}
            type="button"
            className={`cristallo-cell state-${cell.state}`}
            disabled={!active || cell.state !== 'hidden'}
            onClick={() => reveal(i)}
          >
            <AnimatePresence mode="wait">
              {cell.state === 'hidden' ? (
                <motion.span
                  key="h"
                  className="cristallo-face back"
                  initial={{ rotateY: 0 }}
                  exit={{ rotateY: 90 }}
                />
              ) : cell.state === 'curse' ? (
                <motion.span
                  key="c"
                  className="cristallo-face curse"
                  initial={{ rotateY: -90 }}
                  animate={{ rotateY: 0 }}
                >
                  ✖
                </motion.span>
              ) : (
                <motion.span
                  key="g"
                  className="cristallo-face gem"
                  initial={{ rotateY: -90, scale: 0.8 }}
                  animate={{ rotateY: 0, scale: 1 }}
                >
                  ×{cell.mult}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        ))}
      </div>
    </MiniGameShell>
  )
}
