import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { getMiniGame } from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { MiniGameShell } from './MiniGameShell'
import { miniClick, miniLose, miniWin } from './miniSounds'

function randomCrash(): number {
  // Soft house edge: crash often early, rare high flies
  const r = Math.random()
  if (r < 0.45) return Number((1 + Math.random() * 0.8).toFixed(2))
  if (r < 0.75) return Number((1.8 + Math.random() * 1.8).toFixed(2))
  if (r < 0.92) return Number((3.5 + Math.random() * 4).toFixed(2))
  return Number((8 + Math.random() * 22).toFixed(2))
}

export function AliDoro() {
  const meta = getMiniGame('ali-doro')!
  const { balance, takeBet, creditWin, refill, demoMode, setDemoMode } = useMiniGameBalance()
  const [bet, setBet] = useState(1)
  const [flying, setFlying] = useState(false)
  const [mult, setMult] = useState(1)
  const [crashAt, setCrashAt] = useState(0)
  const [history, setHistory] = useState<number[]>([])
  const [message, setMessage] = useState('L’aquila attende il decollo')
  const rafRef = useRef<number | null>(null)
  const startRef = useRef(0)
  const crashRef = useRef(0)
  const cashedRef = useRef(false)

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    },
    [],
  )

  function takeOff() {
    if (flying) return
    if (!takeBet(bet)) {
      setMessage('Saldo insufficiente')
      return
    }
    miniClick()
    const crash = randomCrash()
    crashRef.current = crash
    cashedRef.current = false
    setCrashAt(crash)
    setMult(1)
    setFlying(true)
    setMessage('In volo… incassa prima che voli via')
    startRef.current = performance.now()

    const tick = (now: number) => {
      if (cashedRef.current) return
      const t = (now - startRef.current) / 1000
      const current = Number((1 + t * 0.55 + t * t * 0.08).toFixed(2))
      if (current >= crashRef.current) {
        setMult(crashRef.current)
        setFlying(false)
        setHistory((h) => [crashRef.current, ...h].slice(0, 8))
        miniLose()
        setMessage(`Volata via a ×${crashRef.current.toFixed(2)}`)
        return
      }
      setMult(current)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  function cashOut() {
    if (!flying || cashedRef.current) return
    cashedRef.current = true
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    const win = Number((bet * mult).toFixed(2))
    creditWin(win)
    miniWin()
    setFlying(false)
    setHistory((h) => [mult, ...h].slice(0, 8))
    setMessage(`Incassato a ×${mult.toFixed(2)} → ${formatEuro(win)}`)
  }

  const heightPct = Math.min(88, ((mult - 1) / 10) * 100)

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
          <p className="ali-mult">×{mult.toFixed(2)}</p>
          <p className="mg-msg">{message}</p>
          {!flying ? (
            <button type="button" className="mg-btn primary" onClick={takeOff}>
              Decolla
            </button>
          ) : (
            <button type="button" className="mg-btn primary" onClick={cashOut}>
              Incassa
            </button>
          )}
          <div className="ali-history">
            <h3>Crash recenti</h3>
            <div className="ali-chips">
              {history.length === 0 ? <span>—</span> : null}
              {history.map((h, i) => (
                <span key={`${h}-${i}`} className={h >= 2 ? 'hot' : 'cold'}>
                  ×{h.toFixed(2)}
                </span>
              ))}
            </div>
          </div>
          {flying ? (
            <p className="mg-hint muted">Crash pre-generato nascosto fino all’atterraggio.</p>
          ) : crashAt > 0 ? (
            <p className="mg-hint muted">Ultimo crash: ×{crashAt.toFixed(2)}</p>
          ) : null}
        </div>
      }
    >
      <div className="ali-sky">
        <div className="ali-clouds" />
        <svg className="ali-chart" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path
            d={`M0,95 Q ${Math.min(90, heightPct)},${95 - heightPct * 0.7} ${Math.min(98, heightPct + 8)},${95 - heightPct}`}
            fill="none"
            stroke="#d4af37"
            strokeWidth="1.5"
          />
        </svg>
        <motion.div
          className={`ali-eagle ${flying ? 'flying' : ''}`}
          animate={{ bottom: `${8 + heightPct * 0.75}%`, left: `${6 + heightPct * 0.7}%` }}
          transition={{ type: 'tween', duration: 0.12 }}
        >
          🦅
        </motion.div>
        <div className="ali-glow" style={{ opacity: flying ? 0.7 : 0.25 }} />
      </div>
    </MiniGameShell>
  )
}
