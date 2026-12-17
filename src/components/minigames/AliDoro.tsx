import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { getMiniGame, MINI_MAX_BET, MINI_MIN_BET } from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { sampleAviatorCrash } from '../../game/miniMath'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { AliLandscape, GoldenEagle } from './ali-doro'
import './ali-doro/ali-assets.css'
import { CountUp } from './CountUp'
import { haptic, miniBet, miniCrash, playOutcome, screenShake } from './miniSounds'

type ModeTab = 'manual' | 'auto'
type Pt = { x: number; y: number }
type FakePlayer = { id: string; name: string; bet: number; avatar: string }
type CashBubble = { id: string; name: string; mult: number; amount: number; x: number; y: number }

const FAKE_PLAYERS: FakePlayer[] = [
  { id: 'p1', name: 'Luna_88', bet: 5, avatar: '#f59e0b' },
  { id: 'p2', name: 'MarcoX', bet: 12.5, avatar: '#22c55e' },
  { id: 'p3', name: 'GoldFox', bet: 2, avatar: '#38bdf8' },
  { id: 'p4', name: 'Nero_V', bet: 25, avatar: '#a855f7' },
]

const Y_TICKS = [1, 1.2, 1.5, 2, 3, 4, 6]
const X_TICKS = [2, 4, 6, 8, 12, 20]

function clampBet(n: number, balance: number) {
  if (!Number.isFinite(n)) return MINI_MIN_BET
  return Math.min(MINI_MAX_BET, Math.max(MINI_MIN_BET, Math.min(balance, Number(n.toFixed(2)))))
}

function chipClass(m: number) {
  if (m >= 10) return 'mega'
  if (m >= 2) return 'hot'
  return 'cold'
}

/** Crescita esponenziale del moltiplicatore (solo velocità visuale; crash point invariati). */
const ALI_GROWTH_RATE = 0.21 // era 0.42 → round ~2× più lunghi (−50% velocità)

/** Curva Aviator: x lineare nel tempo, y convessa sul moltiplicatore. */
function chartPoint(tSec: number, mult: number): Pt {
  // x dimezzato insieme al growth rate così la curva non satura a destra
  const x = Math.min(94, 3 + tSec * 1.9)
  const rise = Math.pow(Math.max(1, mult), 0.62) - 1
  const y = Math.max(5, 91 - Math.min(84, rise * 26))
  return { x, y }
}

export function AliDoro() {
  const meta = getMiniGame('ali-doro')!
  const { balance, takeBet, creditWin, refill, demoMode, setDemoMode } = useMiniGameBalance()
  const [tab, setTab] = useState<ModeTab>('manual')
  const [bet, setBet] = useState(1)
  const [autoTarget, setAutoTarget] = useState(2)
  const [autoEnabled, setAutoEnabled] = useState(false)
  const [flying, setFlying] = useState(false)
  const [mult, setMult] = useState(1)
  const [elapsed, setElapsed] = useState(0)
  const [points, setPoints] = useState<Pt[]>([chartPoint(0, 1)])
  const [crashed, setCrashed] = useState(false)
  const [crashFlash, setCrashFlash] = useState(false)
  const [crashLabel, setCrashLabel] = useState('')
  const [crashChips, setCrashChips] = useState<number[]>([2.31, 1.18, 3.36, 1.52, 5.1, 1.05])
  const [bubbles, setBubbles] = useState<CashBubble[]>([])
  const [playerCash, setPlayerCash] = useState<Record<string, number | null>>({})

  const stageRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef(0)
  const crashRef = useRef(0)
  const cashedRef = useRef(false)
  const betRef = useRef(bet)
  const autoRef = useRef({ on: false, target: 2 })
  const bubbleTimers = useRef<number[]>([])
  const nextBubbleAt = useRef(0)

  useEffect(() => {
    betRef.current = bet
  }, [bet])
  useEffect(() => {
    autoRef.current = {
      on: !demoMode && (tab === 'auto' || autoEnabled) && autoTarget >= 1.01,
      target: Math.max(1.01, autoTarget),
    }
  }, [tab, autoEnabled, autoTarget, demoMode])

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      bubbleTimers.current.forEach((id) => window.clearTimeout(id))
    },
    [],
  )

  /** Quota 0→1 mappata sui band atmosfera (2x / 5x / 10x / 50x). */
  const altitude = useMemo(() => {
    const m = Math.max(1, mult)
    if (m < 2) return ((m - 1) / 1) * 0.18
    if (m < 5) return 0.18 + ((m - 2) / 3) * 0.22
    if (m < 10) return 0.4 + ((m - 5) / 5) * 0.2
    if (m < 50) return 0.6 + ((m - 10) / 40) * 0.25
    return Math.min(1, 0.85 + Math.log10(m / 50) * 0.12)
  }, [mult])

  const tip = points[points.length - 1] ?? chartPoint(0, 1)
  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(' ')

  /** Inclinazione aquila coerente con la salita (più dolce, non clampata a -32). */
  const eagleTilt = useMemo(() => {
    if (crashed) return -26
    if (!flying || points.length < 2) return 0
    const a = points[Math.max(0, points.length - 4)]!
    const b = points[points.length - 1]!
    const dx = Math.max(0.2, b.x - a.x)
    const dy = a.y - b.y
    const deg = (-Math.atan2(dy, dx) * 180) / Math.PI
    /* Mix con quota: salita ripida → più nose-up, alta quota → più livellato. */
    const climb = Math.max(-28, Math.min(-6, deg * 0.85 - 4))
    const leveled = climb + altitude * 14
    return Math.max(-28, Math.min(-5, leveled))
  }, [altitude, crashed, flying, points])

  function bumpBet(next: number) {
    setBet(clampBet(next, Math.max(balance, bet)))
  }

  function clearBubblesSoon() {
    bubbleTimers.current.forEach((id) => window.clearTimeout(id))
    bubbleTimers.current = []
  }

  function spawnFakeCashout(current: number, pt: Pt) {
    const pool = FAKE_PLAYERS.filter((p) => playerCash[p.id] == null)
    if (!pool.length) return
    const p = pool[Math.floor(Math.random() * pool.length)]
    const amount = Number((p.bet * current).toFixed(2))
    const id = `${p.id}-${Date.now()}`
    setPlayerCash((m) => ({ ...m, [p.id]: current }))
    setBubbles((b) => [
      ...b.slice(-4),
      { id, name: p.name, mult: current, amount, x: pt.x, y: pt.y },
    ])
    const tid = window.setTimeout(() => {
      setBubbles((b) => b.filter((x) => x.id !== id))
    }, 2200)
    bubbleTimers.current.push(tid)
  }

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
  }

  function takeOff() {
    if (flying) return
    if (!takeBet(bet)) return
    miniBet()
    const crash = sampleAviatorCrash()
    crashRef.current = crash
    cashedRef.current = false
    clearBubblesSoon()
    setBubbles([])
    setPlayerCash({})
    setMult(1)
    setElapsed(0)
    setPoints([chartPoint(0, 1)])
    setCrashed(false)
    setCrashFlash(false)
    setCrashLabel('')
    setFlying(true)
    startRef.current = performance.now()
    nextBubbleAt.current = 0.8 + Math.random() * 0.9

    const tick = (now: number) => {
      if (cashedRef.current) return
      const t = (now - startRef.current) / 1000
      // Crescita esponenziale (−50% vs prima): stesso crash point, più tempo per cashout
      const current = Number(Math.exp(t * ALI_GROWTH_RATE).toFixed(2))
      const pt = chartPoint(t, current)
      setMult(current)
      setElapsed(t)
      setPoints((pts) => {
        const next = [...pts, pt]
        return next.length > 220 ? next.slice(next.length - 220) : next
      })

      if (t >= nextBubbleAt.current && current < crashRef.current * 0.92) {
        spawnFakeCashout(current, pt)
        nextBubbleAt.current = t + 1.2 + Math.random() * 2.2
      }

      if (autoRef.current.on && current >= autoRef.current.target) {
        cashAt(Math.min(current, autoRef.current.target))
        return
      }

      if (current >= crashRef.current) {
        const crashAt = crashRef.current
        setMult(crashAt)
        setFlying(false)
        setCrashed(true)
        setCrashFlash(true)
        setCrashLabel(`VOLATO VIA! ×${crashAt.toFixed(2)}`)
        setCrashChips((h) => [crashAt, ...h].slice(0, 24))
        miniCrash()
        haptic([45, 40, 55])
        screenShake(stageRef.current, 520)
        window.setTimeout(() => setCrashFlash(false), 380)
        window.setTimeout(() => setCrashed(false), 2400)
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

  const potential = Number((bet * mult).toFixed(2))
  const autoActive = tab === 'auto' || autoEnabled

  return (
    <div
      className={`mg-play ali-play game-root${tab === 'auto' || autoEnabled ? ' is-tab-auto' : ''}`}
      style={
        {
          ['--mg-accent' as string]: meta.accent,
          ['--ali-alt' as string]: altitude.toFixed(4),
        } as CSSProperties
      }
    >
      <header className="mg-play-top ali-top">
        <Link to="/mini-giochi" className="mg-back">
          ← Mini-Giochi
        </Link>
        <div className="mg-play-balance mg-balance-pill">
          <span>{demoMode ? 'Saldo demo' : 'Saldo mini'}</span>
          <strong>
            <CountUp value={balance} />
          </strong>
        </div>
      </header>

      <div className="ali-layout">
        {/* ── Pannello controllo ── */}
        <aside className="ali-panel" aria-label="Controlli Ali d’Oro">
          <div className="ali-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'manual'}
              className={tab === 'manual' ? 'is-active' : ''}
              onClick={() => setTab('manual')}
              disabled={flying}
            >
              Manuale
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'auto'}
              className={tab === 'auto' ? 'is-active' : ''}
              onClick={() => {
                setTab('auto')
                setAutoEnabled(true)
              }}
              disabled={flying}
            >
              Auto
            </button>
          </div>

          <label className="ali-field">
            <span>Puntata</span>
            <div className="ali-bet-row">
              <span className="ali-euro">€</span>
              <input
                type="number"
                min={MINI_MIN_BET}
                max={MINI_MAX_BET}
                step={0.1}
                disabled={flying}
                value={bet}
                onChange={(e) => bumpBet(Number(e.target.value))}
                aria-label="Importo puntata"
              />
            </div>
            <div className="ali-quick">
              <button type="button" disabled={flying} onClick={() => bumpBet(bet / 2)}>
                1/2
              </button>
              <button type="button" disabled={flying} onClick={() => bumpBet(bet * 2)}>
                2×
              </button>
              <button
                type="button"
                disabled={flying}
                onClick={() => bumpBet(Math.min(balance, MINI_MAX_BET))}
              >
                MAX
              </button>
            </div>
          </label>

          <label className="ali-field">
            <span>Auto Cashout</span>
            <div className="ali-bet-row">
              <input
                type="number"
                min={1.01}
                max={1000}
                step={0.01}
                disabled={flying || demoMode}
                value={autoTarget}
                onChange={(e) => setAutoTarget(Math.max(1.01, Number(e.target.value) || 1.01))}
                aria-label="Moltiplicatore auto cashout"
              />
              <button
                type="button"
                className="ali-clear"
                disabled={flying || demoMode}
                onClick={() => {
                  setAutoTarget(2)
                  setAutoEnabled(false)
                  if (tab === 'auto') setTab('manual')
                }}
                aria-label="Disattiva auto cashout"
              >
                ×
              </button>
            </div>
            {demoMode ? (
              <p className="ali-hint">Auto Cashout disabilitato in Demo Mode</p>
            ) : (
              <label className="ali-check">
                <input
                  type="checkbox"
                  checked={autoActive && !demoMode}
                  disabled={flying}
                  onChange={(e) => {
                    setAutoEnabled(e.target.checked)
                    if (e.target.checked) setTab('auto')
                    else setTab('manual')
                  }}
                />
                Abilita auto cashout
              </label>
            )}
          </label>

          {!flying ? (
            <button type="button" className="ali-cta" onClick={takeOff}>
              {demoMode ? 'GIOCA DEMO' : 'DECOLLA'}
            </button>
          ) : (
            <button type="button" className="ali-cta is-cashout" onClick={cashOut}>
              INCASSA {formatEuro(potential)}
            </button>
          )}

          <div className="ali-tools">
            <button type="button" className="ali-ghost" onClick={() => setDemoMode((v) => !v)}>
              {demoMode ? 'Demo ON' : 'Demo OFF'}
            </button>
            <button type="button" className="ali-ghost" onClick={refill}>
              Ricarica
            </button>
          </div>

          <div className="ali-players" aria-label="Giocatori in volo">
            <h3>Giocatori</h3>
            <ul>
              {FAKE_PLAYERS.map((p) => {
                const cashed = playerCash[p.id]
                return (
                  <li key={p.id}>
                    <span className="ali-av" style={{ background: p.avatar }} />
                    <span className="ali-pname">{p.name}</span>
                    <span className="ali-pbet">{formatEuro(p.bet)}</span>
                    <span className={`ali-pmult ${cashed != null ? 'won' : flying ? 'live' : ''}`}>
                      {cashed != null ? `×${cashed.toFixed(2)}` : flying ? `×${mult.toFixed(2)}` : '—'}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </aside>

        {/* ── Area di gioco ── */}
        <section className="ali-stage-wrap">
          <div
            ref={stageRef}
            className={`ali-sky ${crashed ? 'is-crash' : ''} ${crashFlash ? 'is-flash' : ''} ${
              flying ? 'is-flying' : 'is-idle'
            }`}
          >
            <AliLandscape />

            {/* Asse Y moltiplicatori */}
            <div className="ali-axis-y" aria-hidden>
              {Y_TICKS.map((m) => {
                const y = chartPoint(0, m).y
                return (
                  <span key={m} style={{ top: `${y}%` }}>
                    {m.toFixed(2)}x
                  </span>
                )
              })}
            </div>

            {/* Asse X tempo */}
            <div className="ali-axis-x" aria-hidden>
              {X_TICKS.map((s) => {
                const x = Math.min(94, 4 + s * 4.2)
                return (
                  <span key={s} style={{ left: `${x}%` }}>
                    {s}s
                  </span>
                )
              })}
            </div>

            <svg className="ali-chart" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id="aliStrokeV3" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#fde68a" />
                </linearGradient>
                <linearGradient id="aliFillV3" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(212,175,55,0.38)" />
                  <stop offset="100%" stopColor="rgba(212,175,55,0)" />
                </linearGradient>
                <filter id="aliGlow">
                  <feGaussianBlur stdDeviation="0.6" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {points.length > 1 ? (
                <path
                  d={`${pathD} L${tip.x},100 L0,100 Z`}
                  fill="url(#aliFillV3)"
                  opacity={flying || crashed ? 0.95 : 0.35}
                />
              ) : null}
              <path
                d={pathD}
                fill="none"
                stroke="url(#aliStrokeV3)"
                strokeWidth="1.6"
                filter="url(#aliGlow)"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <AnimatePresence>
              {bubbles.map((b) => (
                <motion.div
                  key={b.id}
                  className="ali-bubble"
                  style={{ left: `${b.x}%`, top: `${b.y}%` }}
                  initial={{ opacity: 0, scale: 0.6, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                >
                  <strong>×{b.mult.toFixed(2)}</strong>
                  <span>
                    {b.name} +{formatEuro(b.amount)}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>

            <motion.div
              className={`ali-eagle ${flying ? 'flying' : 'waiting'}`}
              animate={
                flying || crashed
                  ? {
                      /* Camera: aquila resta in zona comoda mentre il mondo scorre con --ali-alt */
                      left: `${Math.min(78, Math.max(28, tip.x * 0.72 + 18))}%`,
                      top: `${Math.min(58, Math.max(26, 52 - altitude * 22))}%`,
                      rotate: eagleTilt,
                      scale: mult >= 50 ? 0.78 : mult >= 10 ? 0.88 : mult >= 5 ? 0.94 : 1,
                    }
                  : { left: '12%', top: '66%', rotate: 0, scale: 1 }
              }
              transition={{ type: 'tween', duration: flying ? 0.08 : 0.4 }}
            >
              <GoldenEagle flying={flying} altitude={altitude} />
            </motion.div>

            {!crashed ? (
              <div className={`ali-mult-center ${flying ? 'live' : ''}`}>
                <strong>×{mult.toFixed(2)}</strong>
                <span>{flying ? 'Current Payout' : 'Pronto al decollo'}</span>
                {flying ? <em>{elapsed.toFixed(1)}s</em> : null}
              </div>
            ) : null}

            <AnimatePresence>
              {crashed ? (
                <motion.div
                  className="ali-crash-banner"
                  initial={{ scale: 0.75, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <span className="ali-boom" aria-hidden>
                    ✦
                  </span>
                  {crashLabel}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <div className="ali-history" aria-label="Storico crash">
            <div className="ali-history-track">
              {crashChips.map((c, i) => (
                <span key={`${c}-${i}`} className={chipClass(c)}>
                  ×{c.toFixed(2)}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
