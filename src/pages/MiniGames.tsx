import { GameLibrary } from '../components/games/GameLibrary'
import { SiteShell } from '../components/fortune/SiteShell'
import { CountUp } from '../components/minigames/CountUp'
import { useMiniGameBalance } from '../hooks/useMiniGameBalance'
import './lobby-select.css'

export function MiniGames() {
  const { balance, demoMode, setDemoMode, refill } = useMiniGameBalance()

  return (
    <SiteShell>
      <div className="lobby-select lobby-select--mini">
        <header className="lobby-mini-bar">
          <h1>Mini-Giochi</h1>
          <div className="lobby-mini-bar-meta">
            <span className="lobby-mini-balance">
              {demoMode ? 'Demo' : 'Saldo'} <strong><CountUp value={balance} /></strong>
            </span>
            <button
              type="button"
              className="lobby-mini-btn"
              onClick={() => setDemoMode((v) => !v)}
            >
              {demoMode ? 'Demo ON' : 'Demo OFF'}
            </button>
            <button type="button" className="lobby-mini-btn" onClick={refill}>
              Ricarica
            </button>
          </div>
        </header>
        <GameLibrary defaultKind="mini" />
      </div>
    </SiteShell>
  )
}
