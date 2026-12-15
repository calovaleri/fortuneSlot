import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useRef, useState } from 'react'
import {
  CRISTALLO_DEFAULT_MINES,
  CRISTALLO_GEM,
  CRISTALLO_MINE_OPTIONS,
  CRISTALLO_TILES,
  getMiniGame,
  minesMultiplier,
  placeMines,
  type MiniHistoryItem,
} from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { MiniGameShell } from './MiniGameShell'
import { haptic, miniBet, miniClick, miniCrash, playOutcome, screenShake } from './miniSounds'

type Cell =
  | { state: 'hidden' }
  | { state: 'gem'; mult: number }
  | { state: 'curse' }

function freshGrid(): Cell[] {
  return Array.from({ length: CRISTALLO_TILES }, () => ({ state: 'hidden' as const }))
}

function histId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function CristalloDelDestino() {
  const meta = getMiniGame('cristallo-del-destino')!
  const { balance, takeBet, creditWin, refill, demoMode, setDemoMode } = useMiniGameBalance()
  const [bet, setBet] = useState(1)
  const [mines, setMines] = useState<number>(CRISTALLO_DEFAULT_MINES)
  const [grid, setGrid] = useState<Cell[]>(freshGrid)
  const [mineSet, setMineSet] = useState<Set<number>>(() => new Set())
  const [gems, setGems] = useState(0)
  const [active, setActive] = useState(false)
  const [stake, setStake] = useState(0)
  const [bust, setBust] = useState(false)
  const [flash, setFlash] = useState(false)
  const [history, setHistory] = useState<MiniHistoryItem[]>([])
  const stageRef = useRef<HTMLDivElement>(null)

  const mult = useMemo(() => minesMultiplier(gems, mines), [gems, mines])
  const potential = useMemo(() => Number((stake * mult).toFixed(2)), [stake, mult])
  const nextMult = useMemo(() => minesMultiplier(gems + 1, mines), [gems, mines])

  function pushHist(item: Omit<MiniHistoryItem, 'id'>) {
    setHistory((h) => [{ ...item, id: histId() }, ...h].slice(0, 10))
  }

  function startRound() {
    if (active) return
    if (!takeBet(bet)) return
    miniBet()
    setStake(bet)
    setGems(0)
    setGrid(freshGrid())
    setMineSet(placeMines(mines))
    setActive(true)
    setBust(false)
    setFlash(false)
  }

  function reveal(index: number) {
    if (!active || bust || grid[index].state !== 'hidden') return
    miniClick()
    if (mineSet.has(index)) {
      setGrid((g) =>
        g.map((c, i) => {
          if (i === index) return { state: 'curse' }
          if (mineSet.has(i) && c.state === 'hidden') return { state: 'curse' }
          return c
        }),
      )
      setActive(false)
      setBust(true)
      setFlash(true)
      miniCrash()
      haptic([40, 50, 40])
      screenShake(stageRef.current, 520)
      pushHist({ label: `Mina −${formatEuro(stake)}`, kind: 'lose' })
      setStake(0)
      setGems(0)
      window.setTimeout(() => setFlash(false), 480)
      return
    }
    const nextGems = gems + 1
    const m = minesMultiplier(nextGems, mines)
    setGems(nextGems)
    setGrid((g) => g.map((c, i) => (i === index ? { state: 'gem', mult: m } : c)))
  }

  function cashOut() {
    if (!active || bust || stake <= 0 || gems <= 0) return
    const win = Number((stake * mult).toFixed(2))
    creditWin(win)
    playOutcome(mult, true)
    if (mult >= 5) screenShake(stageRef.current, 380)
    const profit = Number((win - stake).toFixed(2))
    pushHist({
      label: `×${mult.toFixed(2)} ${profit >= 0 ? '+' : ''}${formatEuro(profit)}`,
      kind: 'win',
    })
    setActive(false)
    setStake(0)
    setGems(0)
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
      history={history}
      betDisabled={active}
      actions={
        !active ? (
          <>
            <div className="cristallo-mines" role="group" aria-label="Numero mine">
              {CRISTALLO_MINE_OPTIONS.map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`mg-chip ${mines === n ? 'active' : ''}`}
                  onClick={() => setMines(n)}
                >
                  {n} mine
                </button>
              ))}
            </div>
            <button type="button" className="mg-btn primary xl" onClick={startRound}>
              Inizia
            </button>
          </>
        ) : (
          <button
            type="button"
            className="mg-btn primary xl cashout-pulse"
            onClick={cashOut}
            disabled={gems <= 0}
          >
            Incassa {formatEuro(potential)}
            {gems > 0 ? ` (prox ×${nextMult.toFixed(2)})` : ''}
          </button>
        )
      }
    >
      <div ref={stageRef} className={`cristallo-stage ${flash ? 'is-flash' : ''}`}>
        <AnimatePresence>
          {active && gems > 0 ? (
            <motion.div
              key={mult}
              className="cristallo-mult-banner"
              initial={{ scale: 0.6, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              ×{mult.toFixed(2)}
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="cristallo-board" role="grid" aria-label="Griglia mine">
          {grid.map((cell, i) => (
            <button
              key={i}
              type="button"
              className={`cristallo-cell state-${cell.state} ${
                active && cell.state === 'hidden' ? 'pulse' : ''
              }`}
              disabled={!active || cell.state !== 'hidden'}
              onClick={() => reveal(i)}
            >
              <AnimatePresence mode="wait">
                {cell.state === 'hidden' ? (
                  <motion.span
                    key="h"
                    className="cristallo-face back"
                    initial={{ rotateY: 0 }}
                    exit={{ rotateY: 90, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  />
                ) : cell.state === 'curse' ? (
                  <motion.span
                    key="c"
                    className="cristallo-face curse"
                    initial={{ scale: 0.2, rotate: -20 }}
                    animate={{ scale: [1.2, 1], rotate: 0 }}
                    transition={{ duration: 0.35 }}
                  >
                    💣
                  </motion.span>
                ) : (
                  <motion.span
                    key="g"
                    className="cristallo-face gem"
                    initial={{ scale: 0.2, rotateY: -90 }}
                    animate={{ scale: [1.25, 1], rotateY: 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 16 }}
                  >
                    <span className="gem-ico">{CRISTALLO_GEM}</span>
                    <span className="gem-mult">×{cell.mult.toFixed(2)}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          ))}
        </div>

        {bust ? <p className="cristallo-bust">Mina trovata!</p> : null}
      </div>
    </MiniGameShell>
  )
}
