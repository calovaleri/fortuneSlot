import { Link } from 'react-router-dom'
import { formatEuro } from '../../game/money'
import type { MiniGameMeta } from '../../data/minigames'
import { MINI_BETS } from '../../data/minigames'

type MiniGameShellProps = {
  meta: MiniGameMeta
  balance: number
  bet: number
  onBetChange: (n: number) => void
  demoMode: boolean
  onToggleDemo: () => void
  onRefill: () => void
  children: React.ReactNode
  side?: React.ReactNode
}

export function MiniGameShell({
  meta,
  balance,
  bet,
  onBetChange,
  demoMode,
  onToggleDemo,
  onRefill,
  children,
  side,
}: MiniGameShellProps) {
  return (
    <div className="mg-play" style={{ ['--mg-accent' as string]: meta.accent }}>
      <header className="mg-play-top">
        <Link to="/mini-giochi" className="mg-back">
          ← Mini-Giochi
        </Link>
        <div className="mg-play-balance">
          <span>{demoMode ? 'Saldo mini (demo)' : 'Saldo mini'}</span>
          <strong>{formatEuro(balance)}</strong>
        </div>
      </header>

      <div className="mg-play-layout">
        <aside className="mg-play-side">
          <h1>{meta.title}</h1>
          <p className="mg-play-blurb">{meta.blurb}</p>

          <label className="mg-field">
            <span>Puntata</span>
            <select value={bet} onChange={(e) => onBetChange(Number(e.target.value))}>
              {MINI_BETS.map((b) => (
                <option key={b} value={b}>
                  {formatEuro(b)}
                </option>
              ))}
            </select>
          </label>

          <div className="mg-side-actions">
            <button type="button" className="mg-btn ghost" onClick={onToggleDemo}>
              {demoMode ? 'Demo ON' : 'Demo OFF'}
            </button>
            <button type="button" className="mg-btn ghost" onClick={onRefill}>
              Ricarica
            </button>
          </div>

          {side}
        </aside>

        <section className="mg-play-main">{children}</section>
      </div>
    </div>
  )
}
