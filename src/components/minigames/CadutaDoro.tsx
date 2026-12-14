import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  CADUTA_BUCKETS_BY_RISK,
  CADUTA_ROWS,
  getMiniGame,
  type CadutaRisk,
  type MiniHistoryItem,
} from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { MiniGameShell } from './MiniGameShell'
import {
  haptic,
  miniBet,
  miniPeg,
  playOutcome,
  screenShake,
} from './miniSounds'

type Peg = { x: number; y: number }
type Ball = { x: number; y: number; vx: number; vy: number }
type Particle = { x: number; y: number; vx: number; vy: number; life: number }

const W = 420
const H = 560
const GRAVITY = 0.22
const FRICTION = 0.992
const PEG_R = 4.2
const BALL_R = 7.5

function buildPegs(rows: number): Peg[] {
  const pegs: Peg[] = []
  const top = 36
  const gapY = (H - 110 - top) / (rows - 1)
  for (let r = 0; r < rows; r += 1) {
    const count = r + 3
    const y = top + r * gapY
    for (let c = 0; c < count; c += 1) {
      const span = W - 40
      const x = 20 + (span / (count - 1 || 1)) * c
      pegs.push({ x, y })
    }
  }
  return pegs
}

function bucketColor(i: number, n: number): string {
  const t = i / (n - 1)
  if (t < 0.25) return '#ef4444'
  if (t < 0.45) return '#f97316'
  if (t < 0.55) return '#eab308'
  if (t < 0.7) return '#22c55e'
  if (t < 0.85) return '#3b82f6'
  return '#a855f7'
}

function histId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function CadutaDoro() {
  const meta = getMiniGame('caduta-doro')!
  const { balance, takeBet, creditWin, refill, demoMode, setDemoMode } = useMiniGameBalance()
  const [bet, setBet] = useState(1)
  const [risk, setRisk] = useState<CadutaRisk>('medium')
  const [dropping, setDropping] = useState(false)
  const [autoLeft, setAutoLeft] = useState(0)
  const [hitBucket, setHitBucket] = useState<number | null>(null)
  const [history, setHistory] = useState<MiniHistoryItem[]>([])
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const animRef = useRef<number | null>(null)
  const busyRef = useRef(false)
  const autoRef = useRef(0)
  const pegs = useMemo(() => buildPegs(CADUTA_ROWS), [])
  const buckets = CADUTA_BUCKETS_BY_RISK[risk]

  const draw = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      ball: Ball | null,
      trail: Array<{ x: number; y: number }>,
      particles: Particle[],
      highlight: number | null,
    ) => {
      ctx.clearRect(0, 0, W, H)
      const g = ctx.createRadialGradient(W / 2, 40, 20, W / 2, H / 2, H)
      g.addColorStop(0, '#12281f')
      g.addColorStop(1, '#070f0c')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)

      pegs.forEach((p) => {
        ctx.beginPath()
        ctx.arc(p.x, p.y, PEG_R, 0, Math.PI * 2)
        ctx.fillStyle = '#d4af37'
        ctx.shadowColor = 'rgba(212,175,55,0.75)'
        ctx.shadowBlur = 8
        ctx.fill()
        ctx.shadowBlur = 0
      })

      const bw = W / buckets.length
      buckets.forEach((m, i) => {
        const hot = highlight === i
        const col = bucketColor(i, buckets.length)
        ctx.fillStyle = hot ? col : `${col}99`
        const hPad = hot ? 4 : 0
        ctx.fillRect(i * bw + 1, H - 48 - hPad, bw - 2, 42 + hPad)
        ctx.fillStyle = '#0a120e'
        ctx.font = hot ? 'bold 12px sans-serif' : '11px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(`×${m}`, i * bw + bw / 2, H - 22)
      })

      trail.forEach((t, i) => {
        ctx.beginPath()
        ctx.arc(t.x, t.y, 2.5 + i * 0.12, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,220,140,${0.08 + i / 28})`
        ctx.fill()
      })

      particles.forEach((p) => {
        ctx.beginPath()
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,214,120,${Math.max(0, p.life)})`
        ctx.fill()
      })

      if (ball) {
        const rg = ctx.createRadialGradient(ball.x - 2, ball.y - 2, 1, ball.x, ball.y, BALL_R)
        rg.addColorStop(0, '#fff4c2')
        rg.addColorStop(1, '#d4af37')
        ctx.beginPath()
        ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2)
        ctx.fillStyle = rg
        ctx.shadowColor = '#d4af37'
        ctx.shadowBlur = 18
        ctx.fill()
        ctx.shadowBlur = 0
      }
    },
    [buckets, pegs],
  )

  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    draw(ctx, null, [], [], null)
  }, [draw, risk])

  useEffect(
    () => () => {
      if (animRef.current) cancelAnimationFrame(animRef.current)
    },
    [],
  )

  const finishDrop = useCallback(
    (mult: number, stake: number) => {
      const win = Number((stake * mult).toFixed(2))
      if (win > 0) creditWin(win)
      const profit = win - stake
      const won = win >= stake
      playOutcome(mult, won)
      if (mult >= 5 || !won) screenShake(stageRef.current, 400)
      if (!won) haptic([35, 40, 35])
      setHistory((h) =>
        [
          {
            id: histId(),
            label: `×${mult} ${won ? '+' : ''}${formatEuro(profit)}`,
            kind: won ? ('win' as const) : ('lose' as const),
          },
          ...h,
        ].slice(0, 10),
      )
    },
    [creditWin],
  )

  const runDrop = useCallback(
    (stake: number): Promise<void> =>
      new Promise((resolve) => {
        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        if (!ctx) {
          resolve()
          return
        }

        const ball: Ball = {
          x: W / 2 + (Math.random() - 0.5) * 16,
          y: 16,
          vx: (Math.random() - 0.5) * 1.2,
          vy: 0,
        }
        const trail: Array<{ x: number; y: number }> = []
        const particles: Particle[] = []
        let lastPegSound = 0
        setHitBucket(null)

        const step = () => {
          ball.vy += GRAVITY
          ball.vx *= FRICTION
          ball.vy *= FRICTION
          ball.x += ball.vx
          ball.y += ball.vy

          if (ball.x < BALL_R + 2) {
            ball.x = BALL_R + 2
            ball.vx = Math.abs(ball.vx) * 0.72
          }
          if (ball.x > W - BALL_R - 2) {
            ball.x = W - BALL_R - 2
            ball.vx = -Math.abs(ball.vx) * 0.72
          }

          pegs.forEach((p) => {
            const dx = ball.x - p.x
            const dy = ball.y - p.y
            const dist = Math.hypot(dx, dy)
            const min = PEG_R + BALL_R
            if (dist < min && dist > 0) {
              const nx = dx / dist
              const ny = dy / dist
              const overlap = min - dist
              ball.x += nx * overlap
              ball.y += ny * overlap
              const push = 1.05 + Math.random() * 0.55
              ball.vx = nx * push + (Math.random() - 0.5) * 0.9
              ball.vy = Math.abs(ny * push) * 0.55 + 0.35
              const now = performance.now()
              if (now - lastPegSound > 45) {
                miniPeg()
                lastPegSound = now
              }
            }
          })

          trail.push({ x: ball.x, y: ball.y })
          if (trail.length > 22) trail.shift()

          for (let i = particles.length - 1; i >= 0; i -= 1) {
            const p = particles[i]
            p.x += p.vx
            p.y += p.vy
            p.vy += 0.12
            p.life -= 0.035
            if (p.life <= 0) particles.splice(i, 1)
          }

          draw(ctx, ball, trail, particles, null)

          if (ball.y < H - 56) {
            animRef.current = requestAnimationFrame(step)
            return
          }

          const idx = Math.min(
            buckets.length - 1,
            Math.max(0, Math.floor(ball.x / (W / buckets.length))),
          )
          const mult = buckets[idx]
          setHitBucket(idx)
          for (let i = 0; i < 18; i += 1) {
            const a = (Math.PI * 2 * i) / 18
            particles.push({
              x: ball.x,
              y: ball.y,
              vx: Math.cos(a) * (1.5 + Math.random() * 2),
              vy: Math.sin(a) * (1.5 + Math.random() * 2) - 1,
              life: 1,
            })
          }

          let frames = 0
          const burst = () => {
            for (let i = particles.length - 1; i >= 0; i -= 1) {
              const p = particles[i]
              p.x += p.vx
              p.y += p.vy
              p.vy += 0.12
              p.life -= 0.04
              if (p.life <= 0) particles.splice(i, 1)
            }
            draw(ctx, ball, trail, particles, idx)
            frames += 1
            if (frames < 28) {
              animRef.current = requestAnimationFrame(burst)
              return
            }
            finishDrop(mult, stake)
            resolve()
          }
          animRef.current = requestAnimationFrame(burst)
        }

        animRef.current = requestAnimationFrame(step)
      }),
    [buckets, draw, finishDrop, pegs],
  )

  async function dropOnce() {
    if (busyRef.current) return
    if (!takeBet(bet)) return
    miniBet()
    busyRef.current = true
    setDropping(true)
    await runDrop(bet)
    busyRef.current = false
    setDropping(false)
  }

  async function dropAuto() {
    if (busyRef.current || autoRef.current > 0) return
    autoRef.current = 10
    setAutoLeft(10)
    setDropping(true)
    busyRef.current = true
    while (autoRef.current > 0) {
      if (!takeBet(bet)) break
      miniBet()
      await runDrop(bet)
      autoRef.current -= 1
      setAutoLeft(autoRef.current)
    }
    autoRef.current = 0
    setAutoLeft(0)
    busyRef.current = false
    setDropping(false)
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
      history={history}
      betDisabled={dropping}
      controls={
        <div className="mg-risk-row">
          <span>Rischio</span>
          {(['low', 'medium', 'high'] as CadutaRisk[]).map((r) => (
            <button
              key={r}
              type="button"
              className={`mg-chip ${risk === r ? 'active' : ''}`}
              disabled={dropping}
              onClick={() => setRisk(r)}
            >
              {r === 'low' ? 'Basso' : r === 'medium' ? 'Medio' : 'Alto'}
            </button>
          ))}
        </div>
      }
      actions={
        <>
          <button type="button" className="mg-btn primary xl" disabled={dropping} onClick={dropOnce}>
            {dropping && autoLeft === 0 ? 'In caduta…' : 'Lascia cadere'}
          </button>
          <button type="button" className="mg-btn ghost" disabled={dropping} onClick={dropAuto}>
            {autoLeft > 0 ? `AUTO ${autoLeft}/10` : 'AUTO ×10'}
          </button>
        </>
      }
    >
      <div ref={stageRef} className="caduta-stage">
        <canvas
          ref={canvasRef}
          className="caduta-canvas"
          width={W}
          height={H}
          aria-label="Torre Caduta d’Oro"
        />
        {hitBucket != null ? (
          <div className="caduta-hit-tag" style={{ color: bucketColor(hitBucket, buckets.length) }}>
            ×{buckets[hitBucket]}
          </div>
        ) : null}
      </div>
    </MiniGameShell>
  )
}
