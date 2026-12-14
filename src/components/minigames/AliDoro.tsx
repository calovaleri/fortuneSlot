import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { getMiniGame, type MiniHistoryItem } from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { MiniGameShell } from './MiniGameShell'
import {
  haptic,
  miniBet,
  miniCrash,
  playOutcome,
  screenShake,
} from './miniSounds'

function randomCrash(): number {
  const r = Math.random()
  if (r < 0.42) return Number((1 + Math.random() * 0.7).toFixed(2))
  if (r < 0.72) return Number((1.7 + Math.random() * 1.8).toFixed(2))
  if (r < 0.9) return Number((3.5 + Math.random() * 4).toFixed(2))
  return Number((8 + Math.random() * 28).toFixed(2))
}

function histId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function AliDoro() {
  const meta = getMiniGame('ali-doro')!
  const { balance, takeBet, creditWin, refill, demoMode, setDemoMode } = useMiniGameBalance()
  const [bet, setBet] = useState(1)
  const [flying, setFlying] = useState(false)
  const [mult, setMult] = useState(1)
  const [points, setPoints] = useState<Array<{ x: number; y: number }>>([{ x: 0, y: 95 }])
  const [crashed, setCrashed] = useState(false)
  const [crashLabel, setCrashLabel] = useState('')
  const [autoCash, setAutoCash] = useState(false)
  const [autoTarget, setAutoTarget] = useState(1.5)
  const [history, setHistory] = useState<MiniHistoryItem[]>([])
  const [crashChips, setCrashChips] = useState<number[]>([])
  const stageRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef(0)
  const crashRef = useRef(0)
  const cashedRef = useRef(false)
  const betRef = useRef(bet)
  const autoRef = useRef({ on: false, target: 1.5 })

  useEffect(() => {
    betRef.current = bet
  }, [bet])
  useEffect(() => {
    autoRef.current = { on: autoCash, target: autoTarget }
  }, [autoCash, autoTarget])

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    },
    [],
  )

  function cashAt(current: number) {
    if (cashedRef.current) return
    cashedRef.current = true
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    const win = Number((betRef.current * current).toFixed(2))
    creditWin(win)
    playOutcome(current, true)
    if (current >= 5) screenShake(stageRef.current, 380)
    setFlying(false)
    setCrashed(false)
    setHistory((h) =>
      [
        {
          id: histId(),
          label: `×${current.toFixed(2)} +${formatEuro(win)}`,
          kind: 'win' as const,
        },
        ...h,
      ].slice(0, 10),
    )
  }

  function takeOff() {
    if (flying) return
    if (!takeBet(bet)) return
    miniBet()
    const crash = randomCrash()
    crashRef.current = crash
    cashedRef.current = false
    setMult(1)
    setPoints([{ x: 0, y: 95 }])
    setCrashed(false)
    setCrashLabel('')
    setFlying(true)
    startRef.current = performance.now()

    const tick = (now: number) => {
      if (cashedRef.current) return
      const t = (now - startRef.current) / 1000
      const current = Number((1 + t * 0.55 + t * t * 0.085).toFixed(2))
      const x = Math.min(98, t * 18)
      const y = Math.max(8, 95 - (current - 1) * 12)
      setMult(current)
      setPoints((pts) => {
        const next = [...pts, { x, y }]
        return next.length > 80 ? next.slice(next.length - 80) : next
      })

      if (autoRef.current.on && current >= autoRef.current.target) {
        cashAt(current)
        return
      }

      if (current >= crashRef.current) {
        setMult(crashRef.current)
        setFlying(false)
        setCrashed(true)
        setCrashLabel(`VOLATO VIA! ×${crashRef.current.toFixed(2)}`)
        setCrashChips((h) => [crashRef.current, ...h].slice(0, 12))
        setHistory((h) =>
          [
            {
              id: histId(),
              label: `Crash ×${crashRef.current.toFixed(2)} −${formatEuro(betRef.current)}`,
              kind: 'lose' as const,
            },
            ...h,
          ].slice(0, 10),
        )
        miniCrash()
        haptic([45, 40, 55])
        screenShake(stageRef.current, 520)
        window.setTimeout(() => setCrashed(false), 2200)
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  function cashOut() {
    if (!flying) return
    cashAt(mult)
  }

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(' ')
  const tip = points[points.length - 1]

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
      betDisabled={flying}
      controls={
        <div className="ali-auto">
          <label className="mg-check">
            <input
              type="checkbox"
              checked={autoCash}
              disabled={flying}
              onChange={(e) => setAutoCash(e.target.checked)}
            />
            Auto-incassa a
          </label>
          <input
            type="number"
            min={1.1}
            max={50}
            step={0.1}
            disabled={flying || !autoCash}
            value={autoTarget}
            onChange={(e) => setAutoTarget(Math.max(1.1, Number(e.target.value) || 1.5))}
          />
        </div>
      }
      actions={
        !flying ? (
          <button type="button" className="mg-btn primary xl" onClick={takeOff}>
            Decolla
          </button>
        ) : (
          <button type="button" className="mg-btn cashout-fire xl" onClick={cashOut}>
            Incassa {formatEuro(Number((bet * mult).toFixed(2)))}
          </button>
        )
      }
    >
      <div ref={stageRef} className={`ali-sky ${crashed ? 'is-crash' : ''}`}>
        <div className="ali-crash-chips">
          {crashChips.map((c, i) => (
            <span key={`${c}-${i}`} className={c >= 2 ? 'hot' : 'cold'}>
              ×{c.toFixed(2)}
            </span>
          ))}
        </div>

        <div className="ali-clouds" />
        <svg className="ali-chart" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="aliStroke" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d4af37" />
            </linearGradient>
          </defs>
          <path d={pathD} fill="none" stroke="url(#aliStroke)" strokeWidth="1.8" />
        </svg>

        <motion.div
          className={`ali-eagle ${flying ? 'flying' : ''}`}
          animate={{
            left: `${Math.min(88, tip.x)}%`,
            bottom: `${Math.min(82, 100 - tip.y)}%`,
          }}
          transition={{ type: 'tween', duration: 0.08 }}
        >
          🦅
          <span className="ali-trail" />
        </motion.div>

        <div className={`ali-mult-center ${flying ? 'live' : ''}`}>×{mult.toFixed(2)}</div>

        <AnimatePresence>
          {crashed ? (
            <motion.div
              className="ali-crash-banner"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {crashLabel}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </MiniGameShell>
  )
}
