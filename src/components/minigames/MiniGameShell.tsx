import { Volume2, VolumeX } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  MINI_MAX_BET,
  MINI_MIN_BET,
  type MiniGameMeta,
  type MiniHistoryItem,
} from '../../data/minigames'
import { useGameAudio } from '../../hooks/useGameAudio'
import { CountUp } from './CountUp'

type MiniGameShellProps = {
  meta: MiniGameMeta
  balance: number
  bet: number
  onBetChange: (n: number) => void
  demoMode: boolean
  onToggleDemo: () => void
  onRefill: () => void
  history: MiniHistoryItem[]
  children: React.ReactNode
  controls?: React.ReactNode
  actions?: React.ReactNode
  betDisabled?: boolean
}

function clampBet(n: number) {
  if (!Number.isFinite(n)) return MINI_MIN_BET
  return Math.min(MINI_MAX_BET, Math.max(MINI_MIN_BET, Number(n.toFixed(2))))
}

export function MiniGameShell({
  meta,
  balance,
  bet,
  onBetChange,
  demoMode,
  onToggleDemo,
  onRefill,
  history,
  children,
  controls,
  actions,
  betDisabled,
}: MiniGameShellProps) {
  const audio = useGameAudio(`minigames/${meta.id}`)
  const setHalf = () => {
    audio.playClick()
    onBetChange(clampBet(bet / 2))
  }
  const setDouble = () => {
    audio.playClick()
    onBetChange(clampBet(Math.min(balance, bet * 2)))
  }
  const setMax = () => {
    audio.playClick()
    onBetChange(clampBet(Math.min(balance, MINI_MAX_BET)))
  }

  return (
    <div
      className="mg-play"
      style={
        {
          ['--mg-accent' as string]: meta.accent,
          ['--mg-theme-bg' as string]: `url(${meta.themeBg})`,
        } as React.CSSProperties
      }
    >
      <header className="mg-play-top">
        <Link to="/mini-giochi" className="mg-back">
          ← Mini-Giochi
        </Link>
        <div className="slot-audio-bar" style={{ margin: 0 }}>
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
        <div className="mg-play-balance mg-balance-pill">
          <span>{demoMode ? 'Saldo mini (demo)' : 'Saldo mini'}</span>
          <strong>
            <CountUp value={balance} />
          </strong>
        </div>
      </header>

      <div className="mg-play-layout">
        <aside className="mg-play-side">
          <h1>{meta.title}</h1>
          <p className="mg-play-blurb">{meta.blurb}</p>

          <div className="mg-balance-card">
            <span>Saldo</span>
            <strong>
              <CountUp value={balance} />
            </strong>
          </div>

          <div className="mg-bet-block">
            <label className="mg-field" htmlFor={`bet-${meta.id}`}>
              <span>Puntata</span>
            </label>
            <div className="mg-bet-row">
              <input
                id={`bet-${meta.id}`}
                type="number"
                min={MINI_MIN_BET}
                max={MINI_MAX_BET}
                step={0.5}
                disabled={betDisabled}
                value={bet}
                onChange={(e) => onBetChange(clampBet(Number(e.target.value)))}
              />
              <button type="button" className="mg-chip" disabled={betDisabled} onClick={setHalf}>
                ½
              </button>
              <button type="button" className="mg-chip" disabled={betDisabled} onClick={setDouble}>
                ×2
              </button>
              <button type="button" className="mg-chip" disabled={betDisabled} onClick={setMax}>
                MAX
              </button>
            </div>
          </div>

          <div className="mg-side-actions">
            <button type="button" className="mg-btn ghost compact" onClick={onToggleDemo}>
              {demoMode ? 'Demo ON' : 'Demo OFF'}
            </button>
            <button type="button" className="mg-btn ghost compact" onClick={onRefill}>
              Ricarica
            </button>
          </div>

          {controls}

          <div className="mg-actions-slot">{actions}</div>

          <div className="mg-history">
            <h3>Storico</h3>
            <ul>
              {history.length === 0 ? <li className="muted">Nessun risultato ancora</li> : null}
              {history.slice(0, 10).map((h) => (
                <li key={h.id} className={`hist-${h.kind}`}>
                  {h.label}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section className="mg-play-main">{children}</section>
      </div>
    </div>
  )
}
