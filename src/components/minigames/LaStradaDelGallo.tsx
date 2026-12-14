import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, Volume2, VolumeX } from 'lucide-react'
import { useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  GALLO_HIT_CHANCE,
  GALLO_STEPS,
  getMiniGame,
  MINI_MAX_BET,
  MINI_MIN_BET,
  type MiniHistoryItem,
} from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { useGameAudio } from '../../hooks/useGameAudio'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { CountUp } from './CountUp'
import { haptic, screenShake } from './miniSounds'

const LANES = GALLO_STEPS.length
const VEHICLE_COLORS = ['#ef4444', '#3b82f6', '#eab308', '#a855f7', '#22c55e', '#f97316']

function histId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function clampBet(n: number, balance: number) {
  if (!Number.isFinite(n)) return MINI_MIN_BET
  return Math.min(MINI_MAX_BET, Math.max(MINI_MIN_BET, Math.min(balance, Number(n.toFixed(2)))))
}

function smartStep(value: number) {
  if (value < 1) return 0.1
  if (value <= 10) return 0.5
  return 1
}

function ChickenSvg({ hit, win }: { hit?: boolean; win?: boolean }) {
  return (
    <svg
      className={`cr-chicken-svg ${hit ? 'is-hit' : ''} ${win ? 'is-win' : ''}`}
      viewBox="0 0 72 84"
      width="56"
      height="66"
      aria-hidden
    >
      <ellipse cx="36" cy="78" rx="18" ry="5" fill="rgba(0,0,0,0.35)" />
      <ellipse cx="36" cy="48" rx="22" ry="26" fill="#f8fafc" />
      <ellipse cx="36" cy="50" rx="16" ry="18" fill="#fdba74" opacity="0.55" />
      <path d="M22 28 Q36 8 50 28 Q42 22 36 24 Q30 22 22 28Z" fill="#dc2626" />
      <circle cx="28" cy="40" r="5.5" fill="#fff" />
      <circle cx="44" cy="40" r="5.5" fill="#fff" />
      <circle cx="29.5" cy="40.5" r="2.4" fill="#111" />
      <circle cx="45.5" cy="40.5" r="2.4" fill="#111" />
      <path d="M33 48 L40 48 L36.5 56 Z" fill="#f59e0b" />
      <path d="M24 66 Q30 74 36 68 Q42 74 48 66" fill="none" stroke="#ea580c" strokeWidth="3" />
      <path d="M18 46 Q8 50 14 58" fill="#f8fafc" stroke="#fb923c" strokeWidth="1.5" />
      <path d="M54 46 Q64 50 58 58" fill="#f8fafc" stroke="#fb923c" strokeWidth="1.5" />
    </svg>
  )
}

function VehicleSvg({ color, kind }: { color: string; kind: 0 | 1 | 2 }) {
  if (kind === 1) {
    return (
      <svg viewBox="0 0 96 40" width="78" height="32" aria-hidden>
        <ellipse cx="48" cy="36" rx="34" ry="4" fill="rgba(0,0,0,0.35)" />
        <rect x="8" y="10" width="80" height="20" rx="4" fill={color} />
        <rect x="18" y="4" width="36" height="12" rx="3" fill={color} />
        <rect x="22" y="6" width="12" height="8" rx="1" fill="#93c5fd" opacity="0.85" />
        <rect x="38" y="6" width="12" height="8" rx="1" fill="#93c5fd" opacity="0.85" />
        <circle cx="24" cy="30" r="6" fill="#1f2937" />
        <circle cx="72" cy="30" r="6" fill="#1f2937" />
      </svg>
    )
  }
  if (kind === 2) {
    return (
      <svg viewBox="0 0 70 36" width="58" height="30" aria-hidden>
        <ellipse cx="34" cy="32" rx="22" ry="3.5" fill="rgba(0,0,0,0.35)" />
        <path d="M12 22 L28 10 H48 L60 22 Z" fill={color} />
        <circle cx="22" cy="26" r="5" fill="#1f2937" />
        <circle cx="50" cy="26" r="5" fill="#1f2937" />
        <rect x="34" y="12" width="10" height="8" rx="1" fill="#bae6fd" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 110 42" width="92" height="34" aria-hidden>
      <ellipse cx="55" cy="38" rx="42" ry="4" fill="rgba(0,0,0,0.35)" />
      <rect x="6" y="12" width="98" height="18" rx="3" fill={color} />
      <rect x="10" y="6" width="28" height="12" rx="2" fill={color} />
      <rect x="14" y="8" width="10" height="7" rx="1" fill="#bfdbfe" />
      <circle cx="28" cy="32" r="6" fill="#1f2937" />
      <circle cx="82" cy="32" r="6" fill="#1f2937" />
    </svg>
  )
}

function DustBurst({ x, y }: { x: string; y: string }) {
  return (
    <div className="cr-dust" style={{ left: x, bottom: y }} aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} style={{ ['--i' as string]: i }} />
      ))}
    </div>
  )
}

export function LaStradaDelGallo() {
  const meta = getMiniGame('strada-del-gallo')!
  const { balance, takeBet, creditWin, refill, demoMode, setDemoMode } = useMiniGameBalance()
  const audio = useGameAudio('minigames/strada-del-gallo')
  const [bet, setBet] = useState(1)
  const [active, setActive] = useState(false)
  const [step, setStep] = useState(0)
  const [bust, setBust] = useState(false)
  const [celebrate, setCelebrate] = useState(false)
  const [passing, setPassing] = useState(false)
  const [flash, setFlash] = useState(false)
  const [shake, setShake] = useState(false)
  const [dust, setDust] = useState(false)
  const [traffic, setTraffic] = useState<{
    lane: number
    dir: 1 | -1
    color: string
    kind: 0 | 1 | 2
  } | null>(null)
  const [history, setHistory] = useState<MiniHistoryItem[]>([])
  const stageRef = useRef<HTMLDivElement>(null)

  const mult = step === 0 ? 1 : GALLO_STEPS[step - 1]
  const potential = useMemo(
    () => (active ? Number((bet * mult).toFixed(2)) : 0),
    [active, bet, mult],
  )
  const nextRisk =
    step >= GALLO_STEPS.length ? 0 : GALLO_HIT_CHANCE[Math.min(step, GALLO_HIT_CHANCE.length - 1)]

  const chickenPos = useMemo(() => {
    // Bottom-left start → top-right finish across lanes 0..LANES
    const t = step / LANES
    return {
      left: `${8 + t * 72}%`,
      bottom: `${10 + t * 62}%`,
    }
  }, [step])

  function bumpBet(next: number) {
    audio.playClick()
    setBet(clampBet(next, Math.max(balance, bet)))
  }

  function start() {
    if (active) return
    if (!takeBet(bet)) return
    audio.playClick()
    audio.playSpin()
    setActive(true)
    setStep(0)
    setBust(false)
    setCelebrate(false)
    setFlash(false)
    setTraffic(null)
  }

  function advance() {
    if (!active || bust || step >= GALLO_STEPS.length || passing) return
    audio.playClick()
    audio.playSpin()
    setPassing(true)
    setDust(true)
    window.setTimeout(() => setDust(false), 520)

    const lane = step
    const dir: 1 | -1 = lane % 2 === 0 ? 1 : -1
    setTraffic({
      lane,
      dir,
      color: VEHICLE_COLORS[lane % VEHICLE_COLORS.length],
      kind: (lane % 3) as 0 | 1 | 2,
    })

    const hitChance = GALLO_HIT_CHANCE[step] ?? 0.5
    const hit = Math.random() < hitChance

    window.setTimeout(() => {
      audio.stopSpin()
      if (hit) {
        setBust(true)
        setActive(false)
        setFlash(true)
        setShake(true)
        audio.playGameOver()
        haptic([40, 50, 60])
        screenShake(stageRef.current, 520)
        setHistory((h) =>
          [
            { id: histId(), label: `CRASH −${formatEuro(bet)}`, kind: 'lose' as const },
            ...h,
          ].slice(0, 5),
        )
        window.setTimeout(() => {
          setFlash(false)
          setShake(false)
          setPassing(false)
          setTraffic(null)
          setStep(0)
        }, 700)
        return
      }
      setStep((s) => s + 1)
      setPassing(false)
      setTraffic(null)
      audio.playReelStop()
    }, 520)
  }

  function cashOut() {
    if (!active || bust || step === 0) return
    const win = Number((bet * mult).toFixed(2))
    creditWin(win)
    audio.playClick()
    if (mult >= 5) audio.playWinMega()
    else if (mult >= 2) audio.playWinBig()
    else audio.playWinSmall()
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
      ].slice(0, 5),
    )
    window.setTimeout(() => setCelebrate(false), 1600)
  }

  const riskClass =
    nextRisk >= 0.4 ? 'hot' : nextRisk >= 0.22 ? 'warm' : nextRisk > 0 ? 'cool' : 'done'

  return (
    <div
      className="mg-play cr-play"
      style={
        {
          ['--mg-accent' as string]: meta.accent,
          ['--mg-theme-bg' as string]: `url(${meta.themeBg})`,
        } as CSSProperties
      }
    >
      <header className="mg-play-top cr-top">
        <Link to="/mini-giochi" className="mg-back">
          ← Mini-Giochi
        </Link>
        <div className="slot-audio-bar cr-audio">
          <button
            type="button"
            className="slot-audio-mute"
            aria-label={audio.muted ? 'Attiva audio' : 'Disattiva audio'}
            onClick={() => audio.toggleMute()}
          >
            {audio.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input
            className="slot-audio-vol"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={audio.volume}
            aria-label="Volume"
            onChange={(e) => audio.setVolume(Number(e.target.value))}
          />
        </div>
      </header>

      <div className="cr-layout">
        <aside className="cr-panel">
          <p className="cr-eyebrow">Mini-gioco</p>
          <h1>{meta.title}</h1>
          <p className="mg-play-blurb">{meta.blurb}</p>

          <div className="cr-balance">
            <span>{demoMode ? 'Saldo demo' : 'Saldo'}</span>
            <strong>
              <CountUp value={balance} />
            </strong>
          </div>

          <div className="cr-bet">
            <span className="cr-label">Puntata</span>
            <div className="cr-bet-row">
              <button
                type="button"
                className="cr-bet-btn"
                disabled={active || bet <= MINI_MIN_BET}
                onClick={() => bumpBet(bet - smartStep(Math.max(MINI_MIN_BET, bet - 0.01)))}
                aria-label="Diminuisci"
              >
                <Minus size={18} />
              </button>
              <input
                type="number"
                min={MINI_MIN_BET}
                max={MINI_MAX_BET}
                step={0.1}
                disabled={active}
                value={bet}
                onChange={(e) => setBet(clampBet(Number(e.target.value), Math.max(balance, bet)))}
              />
              <button
                type="button"
                className="cr-bet-btn"
                disabled={active || bet >= Math.min(MINI_MAX_BET, Math.max(balance, bet))}
                onClick={() => bumpBet(bet + smartStep(bet))}
                aria-label="Aumenta"
              >
                <Plus size={18} />
              </button>
            </div>
            <div className="cr-quick">
              <button type="button" disabled={active} onClick={() => bumpBet(MINI_MIN_BET)}>
                MIN
              </button>
              <button type="button" disabled={active} onClick={() => bumpBet(bet / 2)}>
                ½
              </button>
              <button type="button" disabled={active} onClick={() => bumpBet(bet * 2)}>
                ×2
              </button>
              <button
                type="button"
                disabled={active}
                onClick={() => bumpBet(Math.min(balance, MINI_MAX_BET))}
              >
                MAX
              </button>
            </div>
          </div>

          <div className="cr-mult-card">
            <span>Moltiplicatore</span>
            <strong className={active ? 'is-live' : ''}>×{mult.toFixed(2)}</strong>
          </div>

          <div className={`cr-risk ${riskClass}`}>
            <div className="cr-risk-head">
              <span>Rischio prossimo passo</span>
              <strong>{Math.round(nextRisk * 100)}%</strong>
            </div>
            <div className="cr-risk-bar">
              <i style={{ width: `${Math.min(100, nextRisk * 100)}%` }} />
            </div>
          </div>

          <div className="cr-progress">
            <span>
              Passo {step}/{LANES}
            </span>
            <div className="cr-progress-track" aria-hidden>
              {GALLO_STEPS.map((m, i) => (
                <span
                  key={m}
                  className={`${i < step ? 'done' : ''} ${i === step - 1 ? 'current' : ''}`}
                />
              ))}
            </div>
          </div>

          <div className="cr-actions">
            {!active ? (
              <button type="button" className="cr-btn primary" onClick={start}>
                Parti
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="cr-btn primary"
                  disabled={bust || step >= LANES || passing}
                  onClick={advance}
                >
                  Avanza
                </button>
                <button
                  type="button"
                  className="cr-btn cashout"
                  disabled={step === 0 || passing}
                  onClick={cashOut}
                >
                  Incassa {formatEuro(potential)}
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

          <div className="cr-history">
            <h3>Storico</h3>
            <ul>
              {history.length === 0 ? <li className="muted">Nessun risultato ancora</li> : null}
              {history.map((h) => (
                <li key={h.id} className={`hist-${h.kind}`}>
                  {h.label}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section className="cr-stage-wrap">
          <div
            ref={stageRef}
            className={`cr-stage ${flash ? 'is-flash' : ''} ${shake ? 'is-shake' : ''}`}
          >
            <div className="cr-sky" />
            <div className="cr-grass cr-grass-left" />
            <div className="cr-grass cr-grass-right" />
            <div className="cr-finish">ARRIVO</div>
            <div className="cr-start">PARTENZA</div>

            <div className="cr-road-iso" aria-label="Strada a corsie">
              {GALLO_STEPS.map((m, i) => {
                const current = step === i + 1
                const next = step === i && active
                const done = step > i
                return (
                  <div
                    key={m}
                    className={`cr-lane ${done ? 'done' : ''} ${current ? 'current' : ''} ${
                      next ? 'next' : ''
                    }`}
                    style={{ ['--lane' as string]: i }}
                  >
                    <div className="cr-lane-asphalt">
                      <span className="cr-dash" />
                    </div>
                    <div className={`cr-sign ${current || next ? 'glow' : ''}`}>×{m}</div>
                    <AnimatePresence>
                      {traffic && traffic.lane === i ? (
                        <motion.div
                          className={`cr-vehicle dir-${traffic.dir > 0 ? 'ltr' : 'rtl'}`}
                          initial={{
                            left: traffic.dir > 0 ? '-28%' : '108%',
                            opacity: 1,
                          }}
                          animate={{ left: traffic.dir > 0 ? '108%' : '-28%' }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.55, ease: 'linear' }}
                        >
                          <VehicleSvg color={traffic.color} kind={traffic.kind} />
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>

            <motion.div
              className={`cr-chicken ${bust ? 'hit' : ''} ${celebrate ? 'win' : ''}`}
              animate={{
                left: chickenPos.left,
                bottom: chickenPos.bottom,
                y: passing && !bust ? [0, -28, 0] : 0,
                rotate: bust ? 65 : 0,
                scaleY: bust ? 0.35 : 1,
                scaleX: bust ? 1.4 : 1,
              }}
              transition={{ type: 'spring', stiffness: 160, damping: 16 }}
            >
              <div className={!passing && !bust ? 'cr-chicken-bob' : undefined}>
                <ChickenSvg hit={bust} win={celebrate} />
              </div>
            </motion.div>

            {dust ? <DustBurst x={chickenPos.left} y={chickenPos.bottom} /> : null}

            {celebrate ? (
              <div className="cr-sparks" aria-hidden>
                {Array.from({ length: 24 }, (_, i) => (
                  <span key={i} style={{ ['--i' as string]: i }} />
                ))}
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  )
}
