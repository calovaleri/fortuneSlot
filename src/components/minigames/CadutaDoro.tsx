import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  CADUTA_BALL_OPTIONS,
  CADUTA_ROW_OPTIONS,
  getCadutaBuckets,
  getMiniGame,
  sampleCadutaBucket,
  type CadutaRisk,
  type CadutaRows,
  type MiniHistoryItem,
} from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { MiniGameShell } from './MiniGameShell'
import { haptic, miniBet, miniPeg, playOutcome, screenShake } from './miniSounds'

type Peg = { x: number; y: number }
type SimBall = {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  stake: number
  trail: Array<{ x: number; y: number }>
  done: boolean
  landedIdx: number | null
  /** Bucket binomiale pre-campionato (RTP indipendente dalla fisica). */
  targetIdx: number
}
type Particle = { x: number; y: number; vx: number; vy: number; life: number }
type PendingDrop = { stake: number }

const W = 440
const H = 620
const GRAVITY = 0.28
const FRICTION = 0.988
const PEG_R = 3.6
const BALL_R = 6.4
const MAX_CONCURRENT = 8

function buildPegs(rows: number): Peg[] {
  const pegs: Peg[] = []
  const top = 42
  const bottom = H - 78
  const gapY = (bottom - top) / (rows - 1)
  const marginX = 28

  for (let r = 0; r < rows; r += 1) {
    const count = r + 3
    const y = top + r * gapY
    const span = W - marginX * 2
    for (let c = 0; c < count; c += 1) {
      const x = marginX + (span / (count - 1 || 1)) * c
      pegs.push({ x, y })
    }
  }
  return pegs
}

function bucketColor(_i: number, _n: number, mult: number): string {
  if (mult >= 20) return '#a855f7'
  if (mult >= 5) return '#3b82f6'
  if (mult >= 2) return '#22c55e'
  if (mult >= 1) return '#eab308'
  if (mult >= 0.5) return '#f97316'
  return '#ef4444'
}

function formatMult(m: number) {
  if (m >= 100) return m.toFixed(0)
  if (Number.isInteger(m)) return String(m)
  return m.toFixed(1).replace(/\.0$/, '')
}

function histId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

export function CadutaDoro() {
  const meta = getMiniGame('caduta-doro')!
  const { balance, takeBet, creditWin, refill, demoMode, setDemoMode } = useMiniGameBalance()
  const [bet, setBet] = useState(1)
  const [risk, setRisk] = useState<CadutaRisk>('medium')
  const [rows, setRows] = useState<CadutaRows>(12)
  const [ballCount, setBallCount] = useState(10)
  const [dropping, setDropping] = useState(false)
  const [queueLeft, setQueueLeft] = useState(0)
  const [hitBucket, setHitBucket] = useState<number | null>(null)
  const [history, setHistory] = useState<MiniHistoryItem[]>([])
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const animRef = useRef<number | null>(null)
  const runningRef = useRef(false)
  const ballsRef = useRef<SimBall[]>([])
  const particlesRef = useRef<Particle[]>([])
  const pendingRef = useRef<PendingDrop[]>([])
  const nextIdRef = useRef(1)
  const lastPegSound = useRef(0)
  const pegs = useMemo(() => buildPegs(rows), [rows])
  const buckets = useMemo(() => getCadutaBuckets(rows, risk), [rows, risk])
  const pegsRef = useRef(pegs)
  const bucketsRef = useRef(buckets)
  pegsRef.current = pegs
  bucketsRef.current = buckets

  const drawFrame = useCallback((highlight: number | null) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) return
    const pegList = pegsRef.current
    const bucketList = bucketsRef.current
    const balls = ballsRef.current
    const particles = particlesRef.current

    ctx.clearRect(0, 0, W, H)
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#0d1f1a')
    bg.addColorStop(0.55, '#0a1612')
    bg.addColorStop(1, '#070c0a')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    ctx.strokeStyle = 'rgba(212,175,55,0.18)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(18, 30)
    ctx.lineTo(18, H - 70)
    ctx.moveTo(W - 18, 30)
    ctx.lineTo(W - 18, H - 70)
    ctx.stroke()

    pegList.forEach((p) => {
      ctx.beginPath()
      ctx.arc(p.x, p.y, PEG_R, 0, Math.PI * 2)
      ctx.fillStyle = '#e8c872'
      ctx.shadowColor = 'rgba(212,175,55,0.55)'
      ctx.shadowBlur = 6
      ctx.fill()
      ctx.shadowBlur = 0
    })

    const bw = W / bucketList.length
    bucketList.forEach((m, i) => {
      const hot = highlight === i
      const col = bucketColor(i, bucketList.length, m)
      ctx.fillStyle = hot ? col : `${col}cc`
      const lift = hot ? 6 : 0
      const x = i * bw + 1.5
      const y = H - 52 - lift
      roundRect(ctx, x, y, bw - 3, 44 + lift, 6)
      ctx.fill()
      ctx.fillStyle = m >= 5 ? '#fff' : '#0a120e'
      ctx.font = hot ? 'bold 11px sans-serif' : '10px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(formatMult(m), x + (bw - 3) / 2, y + 26 + lift / 2)
    })

    balls.forEach((ball) => {
      ball.trail.forEach((t, i) => {
        ctx.beginPath()
        ctx.arc(t.x, t.y, 1.8 + i * 0.08, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,220,140,${0.06 + i / 30})`
        ctx.fill()
      })
      if (!ball.done) {
        const rg = ctx.createRadialGradient(ball.x - 2, ball.y - 2, 1, ball.x, ball.y, BALL_R)
        rg.addColorStop(0, '#fff6cf')
        rg.addColorStop(0.55, '#f0d060')
        rg.addColorStop(1, '#b8860b')
        ctx.beginPath()
        ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2)
        ctx.fillStyle = rg
        ctx.shadowColor = '#d4af37'
        ctx.shadowBlur = 14
        ctx.fill()
        ctx.shadowBlur = 0
      }
    })

    particles.forEach((p) => {
      ctx.beginPath()
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255,214,120,${Math.max(0, p.life)})`
      ctx.fill()
    })
  }, [])

  useEffect(() => {
    drawFrame(null)
  }, [drawFrame, rows, risk])

  useEffect(
    () => () => {
      if (animRef.current) cancelAnimationFrame(animRef.current)
    },
    [],
  )

  const settleBall = useCallback(
    (ball: SimBall) => {
      const bucketList = bucketsRef.current
      const idx = Math.min(bucketList.length - 1, Math.max(0, ball.targetIdx))
      // Snap visuale sul bucket matematico
      ball.x = ((idx + 0.5) / bucketList.length) * W
      ball.landedIdx = idx
      ball.done = true
      const mult = bucketList[idx]
      const win = Number((ball.stake * mult).toFixed(2))
      if (win > 0) creditWin(win)
      const profit = win - ball.stake
      const won = win >= ball.stake
      playOutcome(mult, won)
      if (mult >= 5) screenShake(stageRef.current, 320)
      if (!won) haptic(20)
      setHitBucket(idx)
      setHistory((h) =>
        [
          {
            id: histId(),
            label: `×${formatMult(mult)} ${profit >= 0 ? '+' : ''}${formatEuro(profit)}`,
            kind: won ? ('win' as const) : ('lose' as const),
          },
          ...h,
        ].slice(0, 10),
      )
      const burst =
        typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches ? 7 : 14
      for (let i = 0; i < burst; i += 1) {
        const a = (Math.PI * 2 * i) / burst
        particlesRef.current.push({
          x: ball.x,
          y: ball.y,
          vx: Math.cos(a) * (1.2 + Math.random() * 2),
          vy: Math.sin(a) * (1.2 + Math.random() * 2) - 0.8,
          life: 1,
        })
      }
    },
    [creditWin],
  )

  const spawnBall = useCallback(
    (stake: number) => {
      ballsRef.current.push({
        id: nextIdRef.current++,
        x: W / 2 + (Math.random() - 0.5) * 10,
        y: 18,
        vx: (Math.random() - 0.5) * 0.9,
        vy: 0.2,
        stake,
        trail: [],
        done: false,
        landedIdx: null,
        targetIdx: sampleCadutaBucket(rows),
      })
    },
    [rows],
  )

  const tick = useCallback(() => {
    const pegList = pegsRef.current
    const balls = ballsRef.current
    const particles = particlesRef.current

    while (
      pendingRef.current.length > 0 &&
      balls.filter((b) => !b.done).length < MAX_CONCURRENT
    ) {
      const next = pendingRef.current.shift()!
      spawnBall(next.stake)
      setQueueLeft(pendingRef.current.length)
    }

    for (const ball of balls) {
      if (ball.done) continue
      ball.vy += GRAVITY
      ball.vx *= FRICTION
      ball.vy *= Math.min(1, FRICTION + 0.004)
      ball.x += ball.vx
      ball.y += ball.vy

      if (ball.x < BALL_R + 16) {
        ball.x = BALL_R + 16
        ball.vx = Math.abs(ball.vx) * 0.65 + 0.15
      }
      if (ball.x > W - BALL_R - 16) {
        ball.x = W - BALL_R - 16
        ball.vx = -Math.abs(ball.vx) * 0.65 - 0.15
      }

      for (const p of pegList) {
        const dx = ball.x - p.x
        const dy = ball.y - p.y
        const dist = Math.hypot(dx, dy)
        const min = PEG_R + BALL_R
        if (dist < min && dist > 0.001) {
          const nx = dx / dist
          const ny = dy / dist
          const overlap = min - dist
          ball.x += nx * overlap
          ball.y += ny * overlap
          const side = Math.random() < 0.5 ? -1 : 1
          const kick = 1.15 + Math.random() * 0.85
          ball.vx = side * kick * (0.55 + Math.random() * 0.55) + nx * 0.35
          ball.vy = Math.max(0.45, Math.abs(ball.vy) * 0.28 + 0.4)
          const now = performance.now()
          if (now - lastPegSound.current > 28) {
            miniPeg()
            lastPegSound.current = now
          }
        }
      }

      ball.trail.push({ x: ball.x, y: ball.y })
      if (ball.trail.length > 16) ball.trail.shift()

      if (ball.y >= H - 58) settleBall(ball)
    }

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i]
      p.x += p.vx
      p.y += p.vy
      p.vy += 0.1
      p.life -= 0.045
      if (p.life <= 0) particles.splice(i, 1)
    }

    ballsRef.current = balls.filter((b) => !b.done || b.trail.length > 0)
    ballsRef.current.forEach((b) => {
      if (b.done) b.trail.shift()
    })

    const active =
      ballsRef.current.some((b) => !b.done) ||
      pendingRef.current.length > 0 ||
      particlesRef.current.length > 0
    const hi =
      [...ballsRef.current].reverse().find((b) => b.landedIdx != null)?.landedIdx ?? null
    drawFrame(hi)

    if (active) {
      animRef.current = requestAnimationFrame(tick)
    } else {
      runningRef.current = false
      setDropping(false)
      setQueueLeft(0)
      animRef.current = null
    }
  }, [drawFrame, settleBall, spawnBall])

  function ensureLoop() {
    if (runningRef.current) return
    runningRef.current = true
    setDropping(true)
    animRef.current = requestAnimationFrame(tick)
  }

  function enqueueDrops(count: number) {
    let launched = 0
    for (let i = 0; i < count; i += 1) {
      if (!takeBet(bet)) break
      pendingRef.current.push({ stake: bet })
      launched += 1
    }
    if (launched === 0) return
    miniBet()
    setQueueLeft(pendingRef.current.length)
    ensureLoop()
  }

  function stopQueue() {
    pendingRef.current = []
    setQueueLeft(0)
  }

  const riskLabel = risk === 'low' ? 'Basso' : risk === 'medium' ? 'Medio' : 'Alto'

  return (
    <div className="caduta-play game-root-host">
      <MiniGameShell
        meta={meta}
        balance={balance}
        bet={bet}
        onBetChange={setBet}
        demoMode={demoMode}
        onToggleDemo={() => setDemoMode((v) => !v)}
        onRefill={refill}
        history={history}
        controls={
          <details className="mg-options-drawer caduta-options">
            <summary>
              <span className="caduta-opt-summary">
                <em>{rows} righe</em>
                <em>{riskLabel}</em>
                <em>×{ballCount}</em>
              </span>
            </summary>
            <div className="caduta-settings">
              <div className="caduta-settings-head">
                <strong>Opzioni</strong>
                <button
                  type="button"
                  className="caduta-opt-close"
                  onClick={(e) => {
                    const details = (e.currentTarget as HTMLElement).closest('details')
                    if (details) details.open = false
                  }}
                >
                  Chiudi
                </button>
              </div>
              <div className="mg-risk-row">
                <span>Rischio</span>
                {(['low', 'medium', 'high'] as CadutaRisk[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`mg-chip ${risk === r ? 'active' : ''}`}
                    disabled={dropping && queueLeft > 0}
                    onClick={() => setRisk(r)}
                  >
                    {r === 'low' ? 'Basso' : r === 'medium' ? 'Medio' : 'Alto'}
                  </button>
                ))}
              </div>
              <div className="mg-risk-row">
                <span>Righe</span>
                {CADUTA_ROW_OPTIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`mg-chip ${rows === r ? 'active' : ''}`}
                    disabled={dropping}
                    onClick={() => {
                      setRows(r)
                      setHitBucket(null)
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <div className="mg-risk-row">
                <span>Palle</span>
                {CADUTA_BALL_OPTIONS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`mg-chip ${ballCount === n ? 'active' : ''}`}
                    onClick={() => setBallCount(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <div className="mg-risk-row caduta-queue-row">
                <button
                  type="button"
                  className="mg-chip"
                  onClick={() => enqueueDrops(ballCount)}
                >
                  {queueLeft > 0 ? `In coda ${queueLeft}` : `Lancia ×${ballCount}`}
                </button>
                {queueLeft > 0 || dropping ? (
                  <button type="button" className="mg-chip" onClick={stopQueue}>
                    Stop coda
                  </button>
                ) : null}
              </div>
            </div>
          </details>
        }
        actions={
          <button type="button" className="mg-btn primary xl caduta-drop-btn" onClick={() => enqueueDrops(1)}>
            Lascia cadere
          </button>
        }
      >
        <div ref={stageRef} className="caduta-stage">
          <div className="caduta-meta">
            <span>
              {rows} RIGHE · RISCHIO {riskLabel.toUpperCase()}
            </span>
            {queueLeft > 0 ? <span className="caduta-queue">{queueLeft} in coda</span> : null}
          </div>
          <canvas
            ref={canvasRef}
            className="caduta-canvas"
            width={W}
            height={H}
            aria-label="Torre Caduta d’Oro"
          />
          {hitBucket != null ? (
            <div
              className="caduta-hit-tag"
              style={{ color: bucketColor(hitBucket, buckets.length, buckets[hitBucket]) }}
            >
              ×{formatMult(buckets[hitBucket])}
            </div>
          ) : null}
        </div>
      </MiniGameShell>
    </div>
  )
}
