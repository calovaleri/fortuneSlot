import { useEffect, useMemo, useRef, useState } from 'react'
import { CADUTA_BUCKETS, getMiniGame } from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { MiniGameShell } from './MiniGameShell'
import { miniClick, miniLose, miniWin } from './miniSounds'

type DropRecord = { mult: number; win: number }
type Peg = { x: number; y: number }
type Ball = { x: number; y: number; vx: number; vy: number }

const W = 360
const H = 420
const ROWS = 8

function buildPegs(): Peg[] {
  const pegs: Peg[] = []
  for (let r = 0; r < ROWS; r += 1) {
    const count = r + 3
    const y = 48 + r * 36
    for (let c = 0; c < count; c += 1) {
      const span = W - 48
      const x = 24 + (span / (count - 1 || 1)) * c
      pegs.push({ x, y })
    }
  }
  return pegs
}

function drawBoard(
  ctx: CanvasRenderingContext2D,
  pegList: Peg[],
  ball: Ball | null,
  trail: Array<{ x: number; y: number }> = [],
) {
  ctx.clearRect(0, 0, W, H)
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#0a1f1a')
  g.addColorStop(1, '#120a04')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)

  pegList.forEach((p) => {
    ctx.beginPath()
    ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2)
    ctx.fillStyle = '#d4af37'
    ctx.shadowColor = 'rgba(212,175,55,0.7)'
    ctx.shadowBlur = 8
    ctx.fill()
    ctx.shadowBlur = 0
  })

  const bw = W / CADUTA_BUCKETS.length
  CADUTA_BUCKETS.forEach((m, i) => {
    const hot = m >= 5
    ctx.fillStyle = hot ? 'rgba(212,175,55,0.35)' : 'rgba(180,40,40,0.35)'
    ctx.fillRect(i * bw, H - 46, bw - 2, 40)
    ctx.fillStyle = hot ? '#f6df9a' : '#fca5a5'
    ctx.font = '12px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`×${m}`, i * bw + bw / 2, H - 22)
  })

  trail.forEach((t, i) => {
    ctx.beginPath()
    ctx.arc(t.x, t.y, 3, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(255,220,140,${0.15 + i / 40})`
    ctx.fill()
  })

  if (ball) {
    ctx.beginPath()
    ctx.arc(ball.x, ball.y, 8, 0, Math.PI * 2)
    ctx.fillStyle = '#ffe29a'
    ctx.shadowColor = '#d4af37'
    ctx.shadowBlur = 16
    ctx.fill()
    ctx.shadowBlur = 0
  }
}

export function CadutaDoro() {
  const meta = getMiniGame('caduta-doro')!
  const { balance, takeBet, creditWin, refill, demoMode, setDemoMode } = useMiniGameBalance()
  const [bet, setBet] = useState(1)
  const [dropping, setDropping] = useState(false)
  const [history, setHistory] = useState<DropRecord[]>([])
  const [last, setLast] = useState('Pronto a lasciare cadere la sfera')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number | null>(null)
  const pegs = useMemo(() => buildPegs(), [])

  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    drawBoard(ctx, pegs, null)
  }, [pegs])

  useEffect(
    () => () => {
      if (animRef.current) cancelAnimationFrame(animRef.current)
    },
    [],
  )

  function drop() {
    if (dropping) return
    if (!takeBet(bet)) {
      setLast('Saldo insufficiente')
      return
    }
    miniClick()
    setDropping(true)
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) {
      setDropping(false)
      return
    }

    const ball: Ball = {
      x: W / 2 + (Math.random() - 0.5) * 20,
      y: 18,
      vx: (Math.random() - 0.5) * 1.4,
      vy: 0,
    }
    const trail: Array<{ x: number; y: number }> = []

    const step = () => {
      ball.vy += 0.18
      ball.x += ball.vx
      ball.y += ball.vy

      if (ball.x < 12) {
        ball.x = 12
        ball.vx *= -0.7
      }
      if (ball.x > W - 12) {
        ball.x = W - 12
        ball.vx *= -0.7
      }

      pegs.forEach((p) => {
        const dx = ball.x - p.x
        const dy = ball.y - p.y
        const dist = Math.hypot(dx, dy)
        if (dist < 12) {
          const nx = dx / (dist || 1)
          const ny = dy / (dist || 1)
          ball.vx += nx * 1.1 + (Math.random() - 0.5) * 0.8
          ball.vy = Math.abs(ball.vy) * 0.35 + 0.4
          ball.x = p.x + nx * 12
          ball.y = p.y + ny * 12
        }
      })

      trail.push({ x: ball.x, y: ball.y })
      if (trail.length > 18) trail.shift()
      drawBoard(ctx, pegs, ball, trail)

      if (ball.y < H - 50) {
        animRef.current = requestAnimationFrame(step)
        return
      }

      const idx = Math.min(
        CADUTA_BUCKETS.length - 1,
        Math.max(0, Math.floor(ball.x / (W / CADUTA_BUCKETS.length))),
      )
      const mult = CADUTA_BUCKETS[idx]
      const win = Number((bet * mult).toFixed(2))
      if (win > 0) {
        creditWin(win)
        if (mult >= 1) miniWin()
        else miniLose()
      } else miniLose()
      setHistory((h) => [{ mult, win }, ...h].slice(0, 5))
      setLast(`Atterraggio ×${mult} → ${formatEuro(win)}`)
      setDropping(false)
      drawBoard(ctx, pegs, ball, trail)
    }

    animRef.current = requestAnimationFrame(step)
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
      side={
        <div className="mg-stats">
          <p className="mg-msg">{last}</p>
          <button type="button" className="mg-btn primary" disabled={dropping} onClick={drop}>
            {dropping ? 'In caduta…' : 'Lascia cadere'}
          </button>
          <div className="caduta-history">
            <h3>Ultime cadute</h3>
            <ul>
              {history.length === 0 ? <li>—</li> : null}
              {history.map((h, i) => (
                <li key={`${h.mult}-${i}`}>
                  ×{h.mult} · {formatEuro(h.win)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      }
    >
      <canvas
        ref={canvasRef}
        className="caduta-canvas"
        width={W}
        height={H}
        aria-label="Torre Caduta d’Oro"
      />
    </MiniGameShell>
  )
}
