import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { getMiniGame, MINI_MAX_BET, MINI_MIN_BET } from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { sampleAviatorCrash } from '../../game/miniMath'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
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

/** Curva Aviator: x lineare nel tempo, y convessa sul moltiplicatore. */
function chartPoint(tSec: number, mult: number): Pt {
  const x = Math.min(94, 3 + tSec * 3.8)
  const rise = Math.pow(Math.max(1, mult), 0.62) - 1
  const y = Math.max(5, 91 - Math.min(84, rise * 26))
  return { x, y }
}

function GoldenEagle({ flying }: { flying: boolean }) {
  return (
    <svg
      className={`ali-eagle-svg ${flying ? 'is-flying' : ''}`}
      viewBox="0 0 120 90"
      width="56"
      height="42"
      aria-hidden
    >
      <defs>
        <linearGradient id="aliEagleGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff1b8" />
          <stop offset="45%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#8a6914" />
        </linearGradient>
        <linearGradient id="aliEagleWing" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6e27a" />
          <stop offset="100%" stopColor="#b8860b" />
        </linearGradient>
      </defs>
      <path
        className="wing wing-l"
        d="M58 42 C38 34 18 28 6 38 C18 30 34 36 48 48 Z"
        fill="url(#aliEagleWing)"
      />
      <path
        className="wing wing-r"
        d="M62 42 C82 30 102 22 116 30 C100 28 84 36 70 48 Z"
        fill="url(#aliEagleWing)"
      />
      <ellipse cx="60" cy="48" rx="14" ry="18" fill="url(#aliEagleGold)" />
      <path d="M60 34 C58 26 62 18 70 16 C66 22 68 30 66 36 Z" fill="url(#aliEagleGold)" />
      <path d="M70 18 L82 20 L70 24 Z" fill="#f59e0b" />
      <circle cx="68" cy="20" r="1.6" fill="#1a1208" />
      <path d="M52 62 L46 78 L60 68 L74 78 L68 62 Z" fill="url(#aliEagleWing)" />
    </svg>
  )
}

function Trees() {
  return (
    <svg className="ali-trees" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden>
      {[
        [30, 90, 28],
        [70, 95, 22],
        [110, 88, 32],
        [160, 92, 24],
        [210, 96, 20],
        [260, 90, 30],
        [320, 94, 26],
        [370, 91, 22],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x={-3} y={-s * 0.35} width="6" height={s * 0.4} fill="#5b3a1a" />
          <ellipse cx="0" cy={-s * 0.55} rx={s * 0.45} ry={s * 0.55} fill="#166534" />
          <ellipse cx="0" cy={-s * 0.75} rx={s * 0.32} ry={s * 0.4} fill="#22c55e" />
        </g>
      ))}
    </svg>
  )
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

  const altitude = useMemo(() => {
    const t = Math.log10(Math.max(1, mult)) / Math.log10(12)
    return Math.min(1, Math.max(0, t))
  }, [mult])

  const tip = points[points.length - 1] ?? chartPoint(0, 1)
  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(' ')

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
      // Crescita esponenziale realistica (Aviator-like)
      const current = Number(Math.exp(t * 0.42).toFixed(2))
      const pt = chartPoint(t, current)
      setMult(current)
      setElapsed(t)
      setPoints((pts) => {
        const next = [...pts, pt]
        return next.length > 140 ? next.slice(next.length - 140) : next
      })

      if (t >= nextBubbleAt.current && current < crashRef.current * 0.92) {
        spawnFakeCashout(current, pt)
        nextBubbleAt.current = t + 0.7 + Math.random() * 1.4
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
      className="mg-play ali-play"
      style={
        {
          ['--mg-accent' as string]: meta.accent,
          ['--ali-alt' as string]: String(altitude),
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
            <div className="ali-parallax" aria-hidden>
              <div className="ali-sky-grad" />
              <div className="ali-clouds ali-clouds-a" />
              <div className="ali-clouds ali-clouds-b" />
              <div className="ali-mountains" />
              <div className="ali-meadow">
                <Trees />
                <div className="ali-grass-line" />
              </div>
            </div>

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
                      left: `${Math.min(92, tip.x)}%`,
                      top: `${Math.min(88, tip.y)}%`,
                      rotate: crashed ? -28 : -12,
                      scale: mult >= 8 ? 0.55 : 1,
                    }
                  : { left: '6%', top: '78%', rotate: 0, scale: 1 }
              }
              transition={{ type: 'tween', duration: flying ? 0.06 : 0.4 }}
            >
              <span className="ali-eagle-trail" aria-hidden />
              <GoldenEagle flying={flying} />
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
