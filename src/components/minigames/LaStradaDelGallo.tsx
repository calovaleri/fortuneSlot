import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  GALLO_BY_DIFFICULTY,
  getGalloProfile,
  getMiniGame,
  MINI_MAX_BET,
  MINI_MIN_BET,
  type GalloDifficulty,
  type MiniHistoryItem,
} from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { CountUp } from './CountUp'
import { screenShake } from './miniSounds'
import { Chicken, Manhole, Vehicle, type VehicleKind } from './strada-del-gallo'
import './strada-del-gallo/strada-assets.css'

const VEHICLE_COLORS = ['#ef4444', '#3b82f6', '#eab308', '#22c55e', '#f97316', '#ffffff', '#a855f7']
const DIFFS = Object.keys(GALLO_BY_DIFFICULTY) as GalloDifficulty[]
const DIFF_LABEL: Record<GalloDifficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  hardcore: 'Daredevil',
}
const VISIBLE_LANES = 6

type ModeTab = 'manual' | 'auto'
type Traffic = { lane: number; color: string; kind: VehicleKind; id: number }

function histId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function clampBet(n: number, balance: number) {
  if (!Number.isFinite(n)) return MINI_MIN_BET
  return Math.min(MINI_MAX_BET, Math.max(MINI_MIN_BET, Math.min(balance, Number(n.toFixed(2)))))
}

function DustBurst({ style }: { style: CSSProperties }) {
  return (
    <div className="cr-dust" style={style} aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} style={{ ['--i' as string]: i }} />
      ))}
    </div>
  )
}

export function LaStradaDelGallo() {
  const meta = getMiniGame('strada-del-gallo')!
  const { balance, takeBet, creditWin, refill, demoMode, setDemoMode } = useMiniGameBalance()
  const [bet, setBet] = useState(1)
  const [difficulty, setDifficulty] = useState<GalloDifficulty>('medium')
  const [tab, setTab] = useState<ModeTab>('manual')
  const [autoTarget, setAutoTarget] = useState(3)
  const profile = useMemo(() => getGalloProfile(difficulty), [difficulty])
  const steps = profile.mults
  const hitChances = profile.hits
  const lanes = steps.length

  const [active, setActive] = useState(false)
  const [step, setStep] = useState(0)
  const [bust, setBust] = useState(false)
  const [celebrate, setCelebrate] = useState(false)
  const [passing, setPassing] = useState(false)
  const [flash, setFlash] = useState(false)
  const [shake, setShake] = useState(false)
  const [dust, setDust] = useState(false)
  const [traffic, setTraffic] = useState<Traffic | null>(null)
  const [ambient, setAmbient] = useState<Traffic[]>([])
  const [history, setHistory] = useState<MiniHistoryItem[]>([])
  const stageRef = useRef<HTMLDivElement>(null)
  const trafficId = useRef(0)

  const mult = step === 0 ? 1 : steps[step - 1]!
  const potential = useMemo(
    () => (active ? Number((bet * mult).toFixed(2)) : 0),
    [active, bet, mult],
  )

  /** Scroll: tieni la corsia corrente circa al centro delle 6 visibili. */
  const scrollIndex = useMemo(() => {
    const focus = Math.min(step, lanes - 1)
    return Math.max(0, Math.min(lanes - VISIBLE_LANES, focus - 1))
  }, [step, lanes])

  function laneCenterX(stepIndex: number, scroll: number) {
    if (stepIndex <= 0) return 7.5
    const laneInView = stepIndex - 1 - scroll
    const roadLeft = 18
    const roadWidth = 78
    const laneW = roadWidth / VISIBLE_LANES
    return roadLeft + laneInView * laneW + laneW / 2
  }

  /** Posizione gallina: marciapiede (step 0) poi centro corsia step. */
  const chickenX = useMemo(() => laneCenterX(step, scrollIndex), [step, scrollIndex])
  const nextChickenX = useMemo(
    () => laneCenterX(Math.min(step + 1, lanes), scrollIndex),
    [step, scrollIndex, lanes],
  )

  function bumpBet(next: number) {
    setBet(clampBet(next, Math.max(balance, bet)))
  }

  function start() {
    if (active) return
    if (!takeBet(bet)) return
    setActive(true)
    setStep(0)
    setBust(false)
    setCelebrate(false)
    setFlash(false)
    setTraffic(null)
  }

  function finishHit() {
    setBust(true)
    setActive(false)
    setFlash(true)
    setShake(true)
    screenShake(stageRef.current, 520)
    setHistory((h) =>
      [{ id: histId(), label: `CRASH −${formatEuro(bet)}`, kind: 'lose' as const }, ...h].slice(0, 8),
    )
    window.setTimeout(() => {
      setFlash(false)
      setShake(false)
      setPassing(false)
      setTraffic(null)
      setStep(0)
    }, 700)
  }

  function advance() {
    if (!active || bust || step >= lanes || passing) return
    setPassing(true)
    window.setTimeout(() => setDust(true), 320)
    window.setTimeout(() => setDust(false), 700)

    const lane = step
    trafficId.current += 1
    setTraffic({
      lane,
      color: VEHICLE_COLORS[lane % VEHICLE_COLORS.length]!,
      kind: (lane % 4) as VehicleKind,
      id: trafficId.current,
    })

    const hitChance = hitChances[step] ?? 0.5
    const hit = Math.random() < hitChance

    window.setTimeout(() => {
      if (hit) {
        finishHit()
        return
      }
      setStep((s) => s + 1)
      setPassing(false)
      setTraffic(null)
    }, 520)
  }

  function cashOut() {
    if (!active || bust || step === 0) return
    const win = Number((bet * mult).toFixed(2))
    creditWin(win)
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
      ].slice(0, 8),
    )
    window.setTimeout(() => setCelebrate(false), 1600)
  }

  /** Auto: avanza fino al target o bust. */
  useEffect(() => {
    if (!active || tab !== 'auto' || passing || bust || step >= lanes) return
    if (step > 0 && mult >= autoTarget) {
      cashOut()
      return
    }
    const t = window.setTimeout(() => advance(), 650)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, tab, passing, bust, step, mult, autoTarget])

  /** Traffico ambientale continuo sulle corsie visibili. */
  useEffect(() => {
    let alive = true
    const spawn = () => {
      if (!alive) return
      trafficId.current += 1
      const lane = scrollIndex + Math.floor(Math.random() * Math.min(VISIBLE_LANES, lanes))
      const id = trafficId.current
      setAmbient((list) =>
        [
          ...list.slice(-4),
          {
            lane,
            color: VEHICLE_COLORS[Math.floor(Math.random() * VEHICLE_COLORS.length)]!,
            kind: Math.floor(Math.random() * 4) as VehicleKind,
            id,
          },
        ],
      )
      window.setTimeout(() => {
        setAmbient((list) => list.filter((v) => v.id !== id))
      }, 2200)
    }
    const id = window.setInterval(spawn, 900)
    spawn()
    return () => {
      alive = false
      window.clearInterval(id)
    }
  }, [scrollIndex, lanes])

  const primaryLabel = !active
    ? 'Start Game'
    : step === 0
      ? 'AVANZA'
      : step >= lanes
        ? 'FINE'
        : passing
          ? '…'
          : 'AVANZA'

  return (
    <div
      className="mg-play cr-play"
      style={{ ['--mg-accent' as string]: meta.accent } as CSSProperties}
    >
      <header className="mg-play-top cr-top">
        <Link to="/mini-giochi" className="mg-back">
          ← Mini-Giochi
        </Link>
        <div className="cr-top-balance">
          <span>{demoMode ? 'Demo' : 'Saldo'}</span>
          <strong>
            <CountUp value={balance} />
          </strong>
        </div>
      </header>

      <div className="cr-layout">
        {/* ── Stage top-down ── */}
        <section className="cr-stage-wrap">
          <div
            ref={stageRef}
            className={`cr-stage ${flash ? 'is-flash' : ''} ${shake ? 'is-shake' : ''}`}
          >
            <button type="button" className="cr-ui-chip" aria-label="Info">
              ↗
            </button>

            <div className="cr-world" aria-label="Strada del Gallo">
              {/* Aiuola — erba con ciuffi SVG + cespugli multilobo */}
              <div className="cr-garden" aria-hidden>
                <div className="cr-garden-light" />
                {Array.from({ length: 14 }, (_, i) => (
                  <span
                    key={`g${i}`}
                    className="cr-grass-tuft"
                    style={{
                      top: `${3 + i * 6.8}%`,
                      left: `${6 + ((i * 23) % 48)}%`,
                      width: `${78 + (i % 3) * 8}%`,
                      height: `${5.5 + (i % 2) * 1.2}%`,
                      zIndex: 2 + (i % 2),
                    }}
                  >
                    <svg viewBox="0 0 48 36" width="100%" height="100%" overflow="visible">
                      <defs>
                        <linearGradient id={`blade${i}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#86efac" />
                          <stop offset="40%" stopColor="#22c55e" />
                          <stop offset="100%" stopColor="#14532d" />
                        </linearGradient>
                      </defs>
                      <ellipse cx="24" cy="32" rx="14" ry="3" fill="#052e16" opacity="0.35" />
                      <path d="M24 34 C20 18 10 8 4 4 C12 12 16 24 20 34 Z" fill="#166534" />
                      <path d="M24 34 C22 16 18 6 14 2 C18 10 20 22 22 34 Z" fill={`url(#blade${i})`} />
                      <path d="M24 34 C24 14 26 4 32 1 C28 10 26 22 25 34 Z" fill="#4ade80" />
                      <path d="M24 34 C28 18 36 8 44 5 C36 12 30 24 28 34 Z" fill="#15803d" />
                      <path d="M24 34 C26 20 34 10 42 8 C34 14 30 24 27 34 Z" fill={`url(#blade${i})`} />
                      <path d="M22 8 C23 4 25 4 26 8" fill="#bbf7d0" opacity="0.55" />
                    </svg>
                  </span>
                ))}
                {Array.from({ length: 9 }, (_, i) => (
                  <span
                    key={`b${i}`}
                    className={`cr-bush cr-bush-${(i % 3) + 1}`}
                    style={{
                      top: `${7 + i * 10}%`,
                      left: `${2 + (i % 3) * 8}%`,
                      width: `${68 + (i % 3) * 12}%`,
                    }}
                  />
                ))}
              </div>

              {/* Marciapiede + cordolo */}
              <div className="cr-sidewalk" aria-hidden>
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} className="cr-slab" />
                ))}
                <div className="cr-curb" />
              </div>

              {/* Strada */}
              <div className="cr-road">
                <div
                  className="cr-lanes-track"
                  style={{
                    transform: `translateX(calc(${-scrollIndex} * (100% / ${VISIBLE_LANES})))`,
                  }}
                >
                  {steps.map((m, i) => {
                    const done = step > i
                    const current = active && step === i
                    const state = done ? 'done' : current ? 'current' : 'upcoming'
                    return (
                      <div
                        key={`${difficulty}-${m}-${i}`}
                        className={`cr-lane ${state}`}
                        style={{ flex: `0 0 calc(100% / ${VISIBLE_LANES})` }}
                      >
                        <div className="cr-lane-paint" />
                        <Manhole mult={m} state={state} />
                        <AnimatePresence>
                          {traffic && traffic.lane === i ? (
                            <motion.div
                              key={`hit-${traffic.id}`}
                              className="cr-vehicle is-threat"
                              initial={{ top: '-30%', opacity: 1, x: 0 }}
                              animate={{ top: '110%', x: [0, 2, -2, 1, 0] }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.5, ease: 'linear' }}
                            >
                              <span className="cr-vehicle-trail" aria-hidden />
                              <Vehicle color={traffic.color} kind={traffic.kind} />
                            </motion.div>
                          ) : null}
                        </AnimatePresence>
                        {ambient
                          .filter((v) => v.lane === i && (!traffic || traffic.lane !== i))
                          .map((v) => (
                            <motion.div
                              key={v.id}
                              className="cr-vehicle is-ambient"
                              initial={{ top: '-35%', opacity: 0.95, x: 0 }}
                              animate={{ top: '115%', x: [0, 1.5, -1.5, 0] }}
                              transition={{
                                duration: 1.6 + (v.kind % 3) * 0.35,
                                ease: 'linear',
                              }}
                            >
                              <span className="cr-vehicle-trail" aria-hidden />
                              <Vehicle color={v.color} kind={v.kind} />
                            </motion.div>
                          ))}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Gallina */}
            <motion.div
              className={`cr-chicken ${bust ? 'hit' : ''} ${celebrate ? 'win' : ''} ${
                passing && !bust ? 'is-jumping' : ''
              }`}
              animate={
                bust
                  ? {
                      left: `${chickenX}%`,
                      top: '58%',
                      rotate: 55,
                      scaleY: 0.28,
                      scaleX: 1.55,
                      y: 0,
                    }
                  : passing
                    ? {
                        left: [`${chickenX}%`, `${nextChickenX}%`],
                        top: '58%',
                        y: [0, -42, 0],
                        scaleY: [1, 0.86, 1.14, 0.9, 1],
                        scaleX: [1, 1.1, 0.88, 1.08, 1],
                        rotate: 0,
                      }
                    : {
                        left: `${chickenX}%`,
                        top: '58%',
                        y: 0,
                        scaleY: 1,
                        scaleX: 1,
                        rotate: 0,
                      }
              }
              transition={
                passing && !bust
                  ? {
                      left: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
                      y: { duration: 0.48, times: [0, 0.45, 1], ease: 'easeOut' },
                      scaleY: { duration: 0.48, times: [0, 0.2, 0.45, 0.78, 1] },
                      scaleX: { duration: 0.48, times: [0, 0.2, 0.45, 0.78, 1] },
                    }
                  : { type: 'spring', stiffness: 170, damping: 15 }
              }
            >
              <div className={!passing && !bust ? 'cr-chicken-bob' : undefined}>
                <Chicken hit={bust} win={celebrate} size={110} />
              </div>
              {dust ? <DustBurst style={{ left: '50%', bottom: '-6%', transform: 'translateX(-50%)' }} /> : null}
            </motion.div>

            <div className="cr-mult-hud">
              <strong>×{mult.toFixed(2)}</strong>
              <span>
                {bust ? 'Schiacciata!' : celebrate ? 'Incassato!' : active ? `Passo ${step}/${lanes}` : 'Pronta'}
              </span>
            </div>

            {celebrate ? (
              <div className="cr-sparks" aria-hidden>
                {Array.from({ length: 20 }, (_, i) => (
                  <span key={i} style={{ ['--i' as string]: i }} />
                ))}
              </div>
            ) : null}
          </div>
        </section>

        {/* ── Pannello controlli in basso ── */}
        <aside className="cr-panel" aria-label="Controlli">
          <div className="cr-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              className={tab === 'manual' ? 'active' : ''}
              aria-selected={tab === 'manual'}
              onClick={() => setTab('manual')}
            >
              Manual
            </button>
            <button
              type="button"
              role="tab"
              className={tab === 'auto' ? 'active' : ''}
              aria-selected={tab === 'auto'}
              disabled={active}
              onClick={() => setTab('auto')}
            >
              Auto
            </button>
          </div>

          {demoMode ? (
            <p className="cr-demo-banner">Betting less than €0.01 enters demo mode — saldo demo attivo</p>
          ) : null}

          <div className="cr-controls">
            <div className="cr-field">
              <label className="cr-label" htmlFor="cr-bet">
                Bet Amount
              </label>
              <div className="cr-bet-row">
                <span className="cr-euro">€</span>
                <input
                  id="cr-bet"
                  type="number"
                  min={MINI_MIN_BET}
                  max={MINI_MAX_BET}
                  step={0.1}
                  disabled={active}
                  value={bet}
                  onChange={(e) => setBet(clampBet(Number(e.target.value), Math.max(balance, bet)))}
                />
              </div>
              <div className="cr-quick">
                <button type="button" disabled={active} onClick={() => bumpBet(bet / 2)}>
                  1/2
                </button>
                <button type="button" disabled={active} onClick={() => bumpBet(bet * 2)}>
                  2X
                </button>
                <button
                  type="button"
                  disabled={active}
                  onClick={() => bumpBet(Math.min(MINI_MAX_BET, balance))}
                >
                  Max
                </button>
              </div>
            </div>

            <div className="cr-field">
              <span className="cr-label">Difficulty</span>
              <div className="cr-diff" role="group" aria-label="Difficulty">
                {DIFFS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={difficulty === d ? 'active' : ''}
                    disabled={active}
                    onClick={() => setDifficulty(d)}
                  >
                    {DIFF_LABEL[d]}
                  </button>
                ))}
              </div>
            </div>

            {tab === 'auto' ? (
              <div className="cr-field">
                <label className="cr-label" htmlFor="cr-auto">
                  Auto cashout
                </label>
                <div className="cr-bet-row">
                  <input
                    id="cr-auto"
                    type="number"
                    min={1.01}
                    step={0.1}
                    disabled={active}
                    value={autoTarget}
                    onChange={(e) => setAutoTarget(Math.max(1.01, Number(e.target.value) || 1.01))}
                  />
                  <span className="cr-euro">x</span>
                </div>
              </div>
            ) : null}

            <div className="cr-actions">
              {!active ? (
                <button type="button" className="cr-btn primary" onClick={start}>
                  {primaryLabel}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="cr-btn primary"
                    disabled={bust || step >= lanes || passing || tab === 'auto'}
                    onClick={advance}
                  >
                    {primaryLabel}
                  </button>
                  <button
                    type="button"
                    className="cr-btn cashout"
                    disabled={step === 0 || passing}
                    onClick={cashOut}
                  >
                    INCASSA {formatEuro(potential)}
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="cr-side-tools">
            <button type="button" className="mg-btn ghost compact" onClick={() => setDemoMode((v) => !v)}>
              {demoMode ? 'Demo ON' : 'Demo OFF'}
            </button>
            <button type="button" className="mg-btn ghost compact" onClick={refill}>
              Ricarica
            </button>
          </div>

          <div className="cr-history" aria-label="Storico">
            {history.length === 0 ? (
              <span className="muted">Nessun risultato</span>
            ) : (
              history.map((h) => (
                <span key={h.id} className={`hist-${h.kind}`}>
                  {h.label}
                </span>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
