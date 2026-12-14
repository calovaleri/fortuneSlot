import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { getMiniGame, type MiniHistoryItem } from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { sampleAviatorCrash } from '../../game/miniMath'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { MiniGameShell } from './MiniGameShell'
import { haptic, miniBet, miniCrash, playOutcome, screenShake } from './miniSounds'

function histId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function GoldenEagle({ flying, tiny }: { flying: boolean; tiny?: boolean }) {
  const w = tiny ? 28 : 88
  const h = tiny ? 21 : 66
  return (
    <svg
      className={`ali-eagle-svg ${flying ? 'is-flying' : ''} ${tiny ? 'is-tiny' : ''}`}
      viewBox="0 0 120 90"
      width={w}
      height={h}
      aria-hidden
    >
      <defs>
        <linearGradient id="eagleGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff1b8" />
          <stop offset="45%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#8a6914" />
        </linearGradient>
        <linearGradient id="eagleWing" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6e27a" />
          <stop offset="100%" stopColor="#b8860b" />
        </linearGradient>
      </defs>
      <path
        className="wing wing-l"
        d="M58 42 C38 34 18 28 6 38 C18 30 34 36 48 48 Z"
        fill="url(#eagleWing)"
      />
      <path
        className="wing wing-r"
        d="M62 42 C82 30 102 22 116 30 C100 28 84 36 70 48 Z"
        fill="url(#eagleWing)"
      />
      <ellipse cx="60" cy="48" rx="14" ry="18" fill="url(#eagleGold)" />
      <path d="M60 34 C58 26 62 18 70 16 C66 22 68 30 66 36 Z" fill="url(#eagleGold)" />
      <path d="M70 18 L82 20 L70 24 Z" fill="#f59e0b" />
      <circle cx="68" cy="20" r="1.6" fill="#1a1208" />
      <path d="M52 62 L46 78 L60 68 L74 78 L68 62 Z" fill="url(#eagleWing)" />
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
  const [bet, setBet] = useState(1)
  const [flying, setFlying] = useState(false)
  const [mult, setMult] = useState(1)
  const [points, setPoints] = useState<Array<{ x: number; y: number }>>([{ x: 0, y: 92 }])
  const [crashed, setCrashed] = useState(false)
  const [crashFlash, setCrashFlash] = useState(false)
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

  /** Altitudine visuale 0→1 in base al moltiplicatore */
  const altitude = useMemo(() => {
    const t = Math.log10(Math.max(1, mult)) / Math.log10(20)
    return Math.min(1, Math.max(0, t))
  }, [mult])

  const tinyEagle = mult >= 10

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
    const crash = sampleAviatorCrash()
    crashRef.current = crash
    cashedRef.current = false
    setMult(1)
    setPoints([{ x: 0, y: 92 }])
    setCrashed(false)
    setCrashFlash(false)
    setCrashLabel('')
    setFlying(true)
    startRef.current = performance.now()

    const tick = (now: number) => {
      if (cashedRef.current) return
      const t = (now - startRef.current) / 1000
      const current = Number((Math.exp(t * 0.42)).toFixed(2))
      const x = Math.min(96, t * 14)
      const y = Math.max(4, 92 - Math.log10(current) * 55)
      setMult(current)
      setPoints((pts) => {
        const next = [...pts, { x, y }]
        return next.length > 100 ? next.slice(next.length - 100) : next
      })

      if (autoRef.current.on && current >= autoRef.current.target) {
        cashAt(current)
        return
      }

      if (current >= crashRef.current) {
        setMult(crashRef.current)
        setFlying(false)
        setCrashed(true)
        setCrashFlash(true)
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
        window.setTimeout(() => setCrashFlash(false), 400)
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
  const trailPts = points.slice(-14)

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
      <div
        ref={stageRef}
        className={`ali-sky ali-v2 ${crashed ? 'is-crash' : ''} ${crashFlash ? 'is-flash' : ''} ${
          flying ? 'is-flying' : 'is-idle'
        }`}
        style={{ ['--ali-alt' as string]: String(altitude) }}
      >
        <div className="ali-crash-chips">
          {crashChips.map((c, i) => (
            <span key={`${c}-${i}`} className={c >= 2 ? 'hot' : 'cold'}>
              ×{c.toFixed(2)}
            </span>
          ))}
        </div>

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

        {!flying && !crashed ? (
          <div className="ali-ready-label">Pronto al decollo</div>
        ) : null}

        <svg className="ali-chart" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="aliStroke" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d4af37" />
            </linearGradient>
            <linearGradient id="aliFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(212,175,55,0.32)" />
              <stop offset="100%" stopColor="rgba(212,175,55,0)" />
            </linearGradient>
          </defs>
          {points.length > 1 ? (
            <path
              d={`${pathD} L${tip.x},100 L0,100 Z`}
              fill="url(#aliFill)"
              opacity={flying ? 0.9 : 0.4}
            />
          ) : null}
          <path d={pathD} fill="none" stroke="url(#aliStroke)" strokeWidth="1.8" />
        </svg>

        {/* Scia luminosa */}
        <svg className="ali-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {trailPts.length > 1
            ? trailPts.map((p, i) => {
                if (i === 0) return null
                const prev = trailPts[i - 1]
                return (
                  <line
                    key={i}
                    x1={prev.x}
                    y1={prev.y}
                    x2={p.x}
                    y2={p.y}
                    stroke={`rgba(253,230,138,${0.15 + (i / trailPts.length) * 0.7})`}
                    strokeWidth={0.6 + (i / trailPts.length) * 1.4}
                    strokeLinecap="round"
                  />
                )
              })
            : null}
        </svg>

        <motion.div
          className={`ali-eagle ${flying ? 'flying' : 'waiting'} ${tinyEagle ? 'far' : ''}`}
          animate={
            flying
              ? {
                  left: `${Math.min(90, tip.x)}%`,
                  top: `${Math.min(88, tip.y)}%`,
                  rotate: -14,
                  scale: tinyEagle ? 0.45 : 1,
                }
              : {
                  left: '8%',
                  top: '72%',
                  rotate: 0,
                  scale: 1,
                }
          }
          transition={{ type: 'tween', duration: flying ? 0.07 : 0.45 }}
        >
          <GoldenEagle flying={flying} tiny={tinyEagle} />
          {tinyEagle ? <span className="ali-eagle-dot" /> : null}
        </motion.div>

        {!crashed ? (
          <div className={`ali-mult-center ${flying ? 'live' : ''}`}>×{mult.toFixed(2)}</div>
        ) : null}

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
