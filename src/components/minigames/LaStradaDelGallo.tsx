import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useRef, useState } from 'react'
import {
  GALLO_HIT_CHANCE,
  GALLO_STEPS,
  getMiniGame,
  type MiniHistoryItem,
} from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { MiniGameShell } from './MiniGameShell'
import {
  haptic,
  miniBet,
  miniClick,
  miniCrash,
  playOutcome,
  screenShake,
} from './miniSounds'

function histId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: Math.random() * 0.25,
        color: ['#d4af37', '#f59e0b', '#22c55e', '#fb923c', '#fde68a'][i % 5],
      })),
    [],
  )
  return (
    <div className="gallo-confetti" aria-hidden>
      {bits.map((b) => (
        <span
          key={b.id}
          style={{ left: b.left, animationDelay: `${b.delay}s`, background: b.color }}
        />
      ))}
    </div>
  )
}

export function LaStradaDelGallo() {
  const meta = getMiniGame('strada-del-gallo')!
  const { balance, takeBet, creditWin, refill, demoMode, setDemoMode } = useMiniGameBalance()
  const [bet, setBet] = useState(1)
  const [active, setActive] = useState(false)
  const [step, setStep] = useState(0)
  const [bust, setBust] = useState(false)
  const [celebrate, setCelebrate] = useState(false)
  const [passing, setPassing] = useState(false)
  const [flash, setFlash] = useState(false)
  const [history, setHistory] = useState<MiniHistoryItem[]>([])
  const stageRef = useRef<HTMLDivElement>(null)

  const mult = step === 0 ? 1 : GALLO_STEPS[step - 1]
  const potential = useMemo(
    () => (active ? Number((bet * mult).toFixed(2)) : 0),
    [active, bet, mult],
  )
  const nextRisk =
    step >= GALLO_STEPS.length ? 0 : GALLO_HIT_CHANCE[Math.min(step, GALLO_HIT_CHANCE.length - 1)]

  function start() {
    if (active) return
    if (!takeBet(bet)) return
    miniBet()
    setActive(true)
    setStep(0)
    setBust(false)
    setCelebrate(false)
    setFlash(false)
  }

  function advance() {
    if (!active || bust || step >= GALLO_STEPS.length) return
    miniClick()
    setPassing(true)
    window.setTimeout(() => setPassing(false), 480)

    const hitChance = GALLO_HIT_CHANCE[step] ?? 0.5
    if (Math.random() < hitChance) {
      setBust(true)
      setActive(false)
      setFlash(true)
      miniCrash()
      haptic([40, 50, 60])
      screenShake(stageRef.current, 520)
      setHistory((h) =>
        [{ id: histId(), label: `Investito −${formatEuro(bet)}`, kind: 'lose' as const }, ...h].slice(
          0,
          10,
        ),
      )
      window.setTimeout(() => setFlash(false), 500)
      return
    }
    setStep((s) => s + 1)
  }

  function cashOut() {
    if (!active || bust || step === 0) return
    const win = Number((bet * mult).toFixed(2))
    creditWin(win)
    playOutcome(mult, true)
    if (mult >= 5) screenShake(stageRef.current, 360)
    setCelebrate(true)
    setActive(false)
    setHistory((h) =>
      [
        {
          id: histId(),
          label: `×${mult.toFixed(2)} +${formatEuro(win)}`,
          kind: 'win' as const,
        },
        ...h,
      ].slice(0, 10),
    )
    window.setTimeout(() => setCelebrate(false), 1600)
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
      controls={
        <div className="mg-stats compact">
          <p>
            Passo <strong>{step}/{GALLO_STEPS.length}</strong>
          </p>
          <p>
            Moltiplicatore <strong>×{mult.toFixed(2)}</strong>
          </p>
          <p className={`mg-risk ${nextRisk > 0.35 ? 'hot' : ''}`}>
            Rischio prossimo passo: <strong>{Math.round(nextRisk * 100)}%</strong>
          </p>
        </div>
      }
      actions={
        !active ? (
          <button type="button" className="mg-btn primary xl" onClick={start}>
            Parti
          </button>
        ) : (
          <>
            <button
              type="button"
              className="mg-btn primary xl"
              disabled={bust || step >= GALLO_STEPS.length}
              onClick={advance}
            >
              Avanza
            </button>
            <button
              type="button"
              className="mg-btn cashout-pulse xl"
              disabled={step === 0}
              onClick={cashOut}
            >
              Incassa {formatEuro(potential)}
            </button>
          </>
        )
      }
    >
      <div ref={stageRef} className={`gallo-stage ${flash ? 'is-flash' : ''}`}>
        <div className="gallo-sky" />
        <div className="gallo-road">
          <div className="gallo-track">
            {GALLO_STEPS.map((m, i) => (
              <div
                key={m}
                className={`gallo-node ${i < step ? 'done' : ''} ${i === step - 1 ? 'current' : ''} ${
                  i === step ? 'next' : ''
                }`}
              >
                ×{m}
              </div>
            ))}
          </div>

          <motion.div
            className={`gallo-bird ${bust ? 'hit' : ''} ${celebrate ? 'win' : ''}`}
            animate={{
              x: `${(step / GALLO_STEPS.length) * 86}%`,
              y: passing && !bust ? [0, -18, 0] : 0,
              scaleY: bust ? 0.35 : 1,
              scaleX: bust ? 1.35 : 1,
            }}
            transition={{ type: 'spring', stiffness: 140, damping: 14 }}
          >
            🐓
          </motion.div>

          <AnimatePresence>
            {passing && !bust ? (
              <motion.div
                className="gallo-cart"
                initial={{ left: '-18%' }}
                animate={{ left: '112%' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.48, ease: 'easeInOut' }}
                aria-hidden
              />
            ) : null}
          </AnimatePresence>

          {celebrate ? <Confetti /> : null}
        </div>
      </div>
    </MiniGameShell>
  )
}
