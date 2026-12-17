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
import { Chicken, Manhole, SafetyFence, Vehicle, type VehicleKind } from './strada-del-gallo'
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
/** % dello stage dove la gallina resta una volta che la strada inizia a scorrere. */
const CHICKEN_ANCHOR = 62
const ROAD_LEFT = 20
const ROAD_WIDTH = 80
const CHICKEN_Y = 58

type ModeTab = 'manual' | 'auto'
type Traffic = { lane: number; color: string; kind: VehicleKind; id: number }
type HitCar = { color: string; kind: VehicleKind; id: number; x: number }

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

function FeatherBurst({ xPercent }: { xPercent: number }) {
  return (
    <div className="cr-feathers" aria-hidden>
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          className="cr-feather"
          style={{ left: `${xPercent}%`, ['--i' as string]: i }}
        />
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
  const laneW = ROAD_WIDTH / VISIBLE_LANES

  const [active, setActive] = useState(false)
  const [step, setStep] = useState(0)
  const [bust, setBust] = useState(false)
  const [celebrate, setCelebrate] = useState(false)
  const [passing, setPassing] = useState(false)
  const [flash, setFlash] = useState(false)
  const [shake, setShake] = useState(false)
  const [dust, setDust] = useState(false)
  const [feathers, setFeathers] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [hitMult, setHitMult] = useState(1)
  const [impactX, setImpactX] = useState<number | null>(null)
  const [hitCar, setHitCar] = useState<HitCar | null>(null)
  const [traffic, setTraffic] = useState<Traffic | null>(null)
  const [ambient, setAmbient] = useState<Traffic[]>([])
  const [history, setHistory] = useState<MiniHistoryItem[]>([])
  const stageRef = useRef<HTMLDivElement>(null)
  const trafficId = useRef(0)
  const timers = useRef<number[]>([])

  const mult = step === 0 ? 1 : steps[step - 1]!
  const potential = useMemo(
    () => (active ? Number((bet * mult).toFixed(2)) : 0),
    [active, bet, mult],
  )

  /**
   * Scroll: la gallina avanza a destra fino a CHICKEN_ANCHOR;
   * oltre, la pista scorre e il marciapiede resta indietro.
   */
  function scrollForStep(s: number) {
    if (s <= 0) return 0
    const laneIdx = Math.min(s - 1, lanes - 1)
    const desired = ROAD_LEFT + laneIdx * laneW + laneW / 2
    if (desired <= CHICKEN_ANCHOR) return 0
    return Math.max(0, Math.min(lanes - VISIBLE_LANES, Math.round((desired - CHICKEN_ANCHOR) / laneW)))
  }

  function laneCenterX(stepIndex: number, scroll: number) {
    if (stepIndex <= 0) return 8
    const laneIdx = stepIndex - 1
    return ROAD_LEFT + (laneIdx - scroll) * laneW + laneW / 2
  }

  const scrollIndex = scrollForStep(step)
  const [jumpFromX, setJumpFromX] = useState(8)
  const [jumpToX, setJumpToX] = useState(8)
  const [trackScroll, setTrackScroll] = useState(0)

  const chickenX = useMemo(() => {
    if (impactX != null && (bust || gameOver)) return impactX
    if (passing) return jumpToX
    return laneCenterX(step, scrollIndex)
  }, [step, scrollIndex, impactX, bust, gameOver, passing, jumpToX])

  function clearTimers() {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
  }

  function later(ms: number, fn: () => void) {
    const id = window.setTimeout(fn, ms)
    timers.current.push(id)
    return id
  }

  function bumpBet(next: number) {
    setBet(clampBet(next, Math.max(balance, bet)))
  }

  function resetBoard() {
    setBust(false)
    setPassing(false)
    setFlash(false)
    setShake(false)
    setDust(false)
    setFeathers(false)
    setGameOver(false)
    setHitCar(null)
    setTraffic(null)
    setImpactX(null)
    setStep(0)
  }

  function start() {
    if (active || passing || gameOver) return
    if (!takeBet(bet)) return
    clearTimers()
    resetBoard()
    setTrackScroll(0)
    setJumpFromX(8)
    setJumpToX(8)
    setActive(true)
    setCelebrate(false)
  }

  function advance() {
    if (!active || bust || step >= lanes || passing || gameOver) return
    stageRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    const fromScroll = scrollForStep(step)
    const toScroll = scrollForStep(step + 1)
    const fromX = laneCenterX(step, fromScroll)
    const toX = laneCenterX(Math.min(step + 1, lanes), toScroll)

    setJumpFromX(fromX)
    setJumpToX(toX)
    setTrackScroll(fromScroll)
    setPassing(true)
    later(320, () => setDust(true))
    later(700, () => setDust(false))

    const targetLane = step
    trafficId.current += 1
    const id = trafficId.current
    const color = VEHICLE_COLORS[targetLane % VEHICLE_COLORS.length]!
    const kind = (targetLane % 4) as VehicleKind

    const hitChance = hitChances[step] ?? 0.5
    const hit = Math.random() < hitChance

    if (hit) {
      // Impatto sulla X di atterraggio; scroll resta fermo (niente avanzamento)
      const impact = laneCenterX(Math.min(step + 1, lanes), fromScroll)
      setJumpToX(impact)
      setHitCar({ color, kind, id, x: impact })
      setImpactX(impact)
      setHitMult(mult)

      // Impatto quando il veicolo è sulla gallina (~45% di 1.35s)
      later(480, () => {
        setBust(true)
        setFlash(true)
        setShake(true)
        setFeathers(true)
        screenShake(stageRef.current, 620)
      })
      later(950, () => {
        setFlash(false)
        setShake(false)
      })
      // Tieni squash + veicolo uscito, poi GAME OVER
      later(1600, () => {
        setHitCar(null)
        setActive(false)
        setGameOver(true)
        setHistory((h) =>
          [{ id: histId(), label: `CRASH −${formatEuro(bet)}`, kind: 'lose' as const }, ...h].slice(0, 8),
        )
      })
      later(3600, () => {
        setFeathers(false)
        setGameOver(false)
        setPassing(false)
        setBust(false)
        setImpactX(null)
        setStep(0)
        setTrackScroll(0)
      })
      return
    }

    // Passaggio riuscito: veicolo in corsia + avanzamento; sync scroll a fine salto
    setTraffic({ lane: targetLane, color, kind, id })
    later(480, () => setTrackScroll(toScroll))
    later(520, () => {
      setStep((s) => s + 1)
      setPassing(false)
      setTraffic(null)
    })
  }

  function cashOut() {
    if (!active || bust || step === 0 || passing || gameOver) return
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
    later(1600, () => setCelebrate(false))
  }

  useEffect(() => () => clearTimers(), [])

  /** Auto: avanza fino al target o bust. */
  useEffect(() => {
    if (!active || tab !== 'auto' || passing || bust || gameOver || step >= lanes) return
    if (step > 0 && mult >= autoTarget) {
      cashOut()
      return
    }
    const t = window.setTimeout(() => advance(), 650)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, tab, passing, bust, gameOver, step, mult, autoTarget])

  /** Traffico ambientale solo sulle corsie DAVANTI alla gallina (non sulle superate). */
  useEffect(() => {
    let alive = true
    const spawn = () => {
      if (!alive || bust || gameOver) return
      // Corsie bloccate: 0 .. step-2 (dietro la staccionata). Spawn solo da step in poi.
      const firstOpen = Math.max(step, scrollIndex)
      const lastOpen = Math.min(lanes - 1, scrollIndex + VISIBLE_LANES - 1)
      if (firstOpen > lastOpen) return
      trafficId.current += 1
      const lane = firstOpen + Math.floor(Math.random() * (lastOpen - firstOpen + 1))
      const id = trafficId.current
      setAmbient((list) =>
        [
          ...list.filter((v) => v.lane >= step).slice(-4),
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
    // Pulisci subito i veicoli già presenti sulle corsie appena bloccate
    setAmbient((list) => list.filter((v) => v.lane >= step))
    const id = window.setInterval(spawn, 900)
    spawn()
    return () => {
      alive = false
      window.clearInterval(id)
    }
  }, [scrollIndex, lanes, bust, gameOver, step])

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
      className={`mg-play cr-play game-root${active ? ' is-live' : ''}`}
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
            <div className="cr-world" aria-label="Strada del Gallo">
              {/* Aiuola */}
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
                    // 1 step di scroll = 1 corsia (track larga lanes/VISIBLE_LANES della strada)
                    transform: `translateX(calc(${-(passing ? trackScroll : scrollIndex)} * (100% / ${lanes})))`,
                  }}
                >
                  {steps.map((m, i) => {
                    // Gallina su lane index step-1.
                    // Staccionata sulla corsia lasciata (dietro): i < step-1; a fine percorso tutte e 10.
                    const behind = step >= lanes ? i < lanes : i < Math.max(0, step - 1)
                    const standing = active && step > 0 && i === step - 1 && !bust
                    const cleared = behind || (step > i && !standing)
                    const showFence = behind
                    const laneBlocked = behind // nessun veicolo dietro la staccionata
                    const state = standing ? 'current' : behind ? 'done' : 'upcoming'
                    return (
                      <div
                        key={`${difficulty}-${m}-${i}`}
                        className={`cr-lane ${state}${laneBlocked ? ' is-blocked' : ''}`}
                        style={{ flex: `0 0 calc(100% / ${lanes})` }}
                      >
                        <div className="cr-lane-paint" />
                        <Manhole mult={m} state={cleared && !standing ? 'done' : state} />
                        <AnimatePresence>
                          {showFence ? (
                            <motion.div
                              key={`fence-${difficulty}-${i}`}
                              className="cr-fence-slot"
                              initial={{ opacity: 0, y: 22, scaleY: 0.3 }}
                              animate={{ opacity: 1, y: 0, scaleY: 1 }}
                              exit={{ opacity: 0, scaleY: 0.35 }}
                              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                            >
                              <SafetyFence tone={i} />
                            </motion.div>
                          ) : null}
                        </AnimatePresence>
                        <AnimatePresence>
                          {!laneBlocked && traffic && traffic.lane === i ? (
                            <motion.div
                              key={`pass-${traffic.id}`}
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
                        {!laneBlocked
                          ? ambient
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
                              ))
                          : null}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Veicolo investimento — stage-level, passa ESATTAMENTE sopra la gallina */}
            <AnimatePresence>
              {hitCar ? (
                <motion.div
                  key={`hitcar-${hitCar.id}`}
                  className="cr-hit-vehicle"
                  initial={{ top: '-45%', opacity: 1 }}
                  animate={{ top: '135%' }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.35, ease: 'linear' }}
                  style={{ left: `${hitCar.x}%`, x: '-50%', scale: 1.55 }}
                >
                  <span className="cr-vehicle-trail" aria-hidden />
                  <Vehicle color={hitCar.color} kind={hitCar.kind} />
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Gallina: outer = posizione centrata; inner = hop/squash */}
            <motion.div
              className={`cr-chicken ${bust ? 'hit' : ''} ${celebrate ? 'win' : ''} ${
                passing && !bust ? 'is-jumping' : ''
              }`}
              style={{
                top: `${CHICKEN_Y}%`,
                x: '-50%',
                y: '-50%',
                zIndex: hitCar && bust ? 4 : 5,
              }}
              animate={
                passing && !bust
                  ? { left: [`${jumpFromX}%`, `${jumpToX}%`] }
                  : { left: `${chickenX}%` }
              }
              transition={
                passing && !bust
                  ? { left: { duration: 0.48, ease: [0.22, 1, 0.36, 1] } }
                  : { type: 'spring', stiffness: 170, damping: 15 }
              }
            >
              <motion.div
                className="cr-chicken-motion"
                animate={
                  bust
                    ? {
                        rotate: [0, -12, 18, 8],
                        scaleY: [1, 0.35, 0.22],
                        scaleX: [1, 1.45, 1.7],
                        y: 14,
                      }
                    : passing
                      ? {
                          y: [0, -42, 0],
                          scaleY: [1, 0.86, 1.14, 0.9, 1],
                          scaleX: [1, 1.1, 0.88, 1.08, 1],
                          rotate: 0,
                        }
                      : { y: 0, scaleY: 1, scaleX: 1, rotate: 0 }
                }
                transition={
                  bust
                    ? { duration: 0.35, ease: 'easeOut' }
                    : passing
                      ? {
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
                {dust && !bust ? (
                  <DustBurst style={{ left: '50%', bottom: '-6%', transform: 'translateX(-50%)' }} />
                ) : null}
              </motion.div>
            </motion.div>

            {flash ? <div className="cr-flash-veil" aria-hidden /> : null}
            {feathers ? <FeatherBurst xPercent={impactX ?? chickenX} /> : null}

            <div className="cr-mult-hud">
              <strong>×{(gameOver || bust ? hitMult : mult).toFixed(2)}</strong>
              <span>
                {gameOver
                  ? 'INVESTITO!'
                  : bust
                    ? 'Schiacciata!'
                    : celebrate
                      ? 'Incassato!'
                      : active
                        ? `Passo ${step}/${lanes}`
                        : 'Pronta'}
              </span>
            </div>

            <AnimatePresence>
              {gameOver ? (
                <motion.div
                  className="cr-gameover"
                  style={{ x: '-50%', y: '-50%' }}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                >
                  <p className="cr-gameover-title">INVESTITO!</p>
                  <p className="cr-gameover-sub">GAME OVER · ×{hitMult.toFixed(2)}</p>
                </motion.div>
              ) : null}
            </AnimatePresence>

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
          <div className="cr-panel-body">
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
                    disabled={active || passing || gameOver}
                    value={bet}
                    onChange={(e) => setBet(clampBet(Number(e.target.value), Math.max(balance, bet)))}
                  />
                </div>
                <div className="cr-quick">
                  <button type="button" disabled={active || passing} onClick={() => bumpBet(bet / 2)}>
                    1/2
                  </button>
                  <button type="button" disabled={active || passing} onClick={() => bumpBet(bet * 2)}>
                    2X
                  </button>
                  <button
                    type="button"
                    disabled={active || passing}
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
                      disabled={active || passing}
                      onClick={() => setDifficulty(d)}
                    >
                      {DIFF_LABEL[d]}
                    </button>
                  ))}
                </div>
              </div>

              {tab === 'auto' ? (
                <div className="cr-field cr-auto-field">
                  <label className="cr-label" htmlFor="cr-auto">
                    Auto cashout
                  </label>
                  <div className="cr-bet-row">
                    <input
                      id="cr-auto"
                      type="number"
                      min={1.01}
                      step={0.1}
                      disabled={active || passing}
                      value={autoTarget}
                      onChange={(e) => setAutoTarget(Math.max(1.01, Number(e.target.value) || 1.01))}
                    />
                    <span className="cr-euro">x</span>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="cr-panel-foot">
            <div className="cr-actions">
              {gameOver || (bust && !active) ? (
                <button type="button" className="cr-btn primary" disabled>
                  {gameOver ? 'INVESTITO!' : '…'}
                </button>
              ) : !active ? (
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
                    disabled={step === 0 || passing || bust}
                    onClick={cashOut}
                  >
                    INCASSA {formatEuro(potential)}
                  </button>
                </>
              )}
            </div>

            <div className="cr-side-tools">
              <button type="button" className="mg-btn ghost compact" onClick={() => setDemoMode((v) => !v)}>
                {demoMode ? 'Demo ON' : 'Demo OFF'}
              </button>
              <button type="button" className="mg-btn ghost compact" onClick={refill}>
                Ricarica
              </button>
            </div>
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
