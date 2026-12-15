import { GameLibrary } from '../components/games/GameLibrary'
import { SiteShell } from '../components/fortune/SiteShell'
import { CountUp } from '../components/minigames/CountUp'
import { useMiniGameBalance } from '../hooks/useMiniGameBalance'
import '../components/minigames/minigames.css'

export function MiniGames() {
  const { balance, demoMode, setDemoMode, refill } = useMiniGameBalance()

  return (
    <SiteShell>
      <div className="page-shell mg-page">
        <main className="page-main rise-in">
          <header className="mg-header">
            <h1>MINI-GIOCHI</h1>
            <p className="mg-subtitle">Sfide rapide, grandi emozioni</p>
            <div className="mg-header-meta">
              <span>
                {demoMode ? 'Saldo mini (demo)' : 'Saldo mini'}:{' '}
                <strong>
                  <CountUp value={balance} />
                </strong>
              </span>
              <button
                type="button"
                className="mg-btn ghost compact"
                onClick={() => setDemoMode((v) => !v)}
              >
                {demoMode ? 'Demo ON' : 'Demo OFF'}
              </button>
              <button type="button" className="mg-btn ghost compact" onClick={refill}>
                Ricarica
              </button>
            </div>
          </header>

          <GameLibrary defaultKind="mini" />
        </main>
      </div>
    </SiteShell>
  )
}
