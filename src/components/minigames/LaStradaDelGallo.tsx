import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { GALLO_HIT_CHANCE, GALLO_STEPS, getMiniGame } from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { MiniGameShell } from './MiniGameShell'
import { miniClick, miniLose, miniWin } from './miniSounds'

export function LaStradaDelGallo() {
  const meta = getMiniGame('strada-del-gallo')!
  const { balance, takeBet, creditWin, refill, demoMode, setDemoMode } = useMiniGameBalance()
  const [bet, setBet] = useState(1)
  const [active, setActive] = useState(false)
  const [step, setStep] = useState(0)
  const [bust, setBust] = useState(false)
  const [message, setMessage] = useState('Il gallo attende al bordo della strada')
  const [passing, setPassing] = useState(false)

  const mult = step === 0 ? 1 : GALLO_STEPS[step - 1]
  const potential = useMemo(
    () => (active ? Number((bet * mult).toFixed(2)) : 0),
    [active, bet, mult],
  )
  const risk = step === 0 ? 0 : GALLO_HIT_CHANCE[Math.min(step - 1, GALLO_HIT_CHANCE.length - 1)]

  function start() {
    if (active) return
    if (!takeBet(bet)) {
      setMessage('Saldo insufficiente')
      return
    }
    miniClick()
    setActive(true)
    setStep(0)
    setBust(false)
    setMessage('Attraversa la strada… o incassa in tempo')
  }

  function advance() {
    if (!active || bust || step >= GALLO_STEPS.length) return
    miniClick()
    setPassing(true)
    window.setTimeout(() => setPassing(false), 420)

    const hitChance = GALLO_HIT_CHANCE[step] ?? 0.5
    if (Math.random() < hitChance) {
      setBust(true)
      setActive(false)
      miniLose()
      setMessage('Un carro ha investito il gallo! Partita finita.')
      return
    }
    const next = step + 1
    setStep(next)
    setMessage(`Passo ${next}: ×${GALLO_STEPS[next - 1]}`)
  }

  function cashOut() {
    if (!active || bust || step === 0) return
    const win = Number((bet * mult).toFixed(2))
    creditWin(win)
    miniWin()
    setActive(false)
    setMessage(`Incassato ${formatEuro(win)}`)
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
            Passo <strong>{step}/{GALLO_STEPS.length}</strong>
          </p>
          <p>
            Moltiplicatore <strong>×{mult.toFixed(2)}</strong>
          </p>
          <p>
            Potenziale <strong>{formatEuro(potential)}</strong>
          </p>
          <p className="mg-risk">
            Rischio passo: <strong>{Math.round(risk * 100)}%</strong>
          </p>
          <p className="mg-msg">{message}</p>
          <div className="mg-side-actions">
            {!active ? (
              <button type="button" className="mg-btn primary" onClick={start}>
                Parti
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="mg-btn primary"
                  disabled={bust || step >= GALLO_STEPS.length}
                  onClick={advance}
                >
                  Avanza
                </button>
                <button
                  type="button"
                  className="mg-btn ghost"
                  disabled={step === 0}
                  onClick={cashOut}
                >
                  Incassa
                </button>
              </>
            )}
          </div>
        </div>
      }
    >
      <div className="gallo-stage">
        <div className="gallo-sky" />
        <div className="gallo-road">
          <div className="gallo-track">
            {GALLO_STEPS.map((m, i) => (
              <div
                key={m}
                className={`gallo-node ${i < step ? 'done' : ''} ${i === step - 1 ? 'current' : ''}`}
              >
                ×{m}
              </div>
            ))}
          </div>
          <motion.div
            className={`gallo-bird ${bust ? 'hit' : ''}`}
            animate={{ x: `${(step / GALLO_STEPS.length) * 86}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 16 }}
          >
            🐓
          </motion.div>
          {passing ? <div className="gallo-cart" aria-hidden /> : null}
        </div>
      </div>
    </MiniGameShell>
  )
}
