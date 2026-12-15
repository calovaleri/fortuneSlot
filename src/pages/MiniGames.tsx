import { SiteShell } from '../components/fortune/SiteShell'
import { CountUp } from '../components/minigames/CountUp'
import { GameCard } from '../components/minigames/GameCard'
import { MINI_GAMES } from '../data/minigames'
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

        <div className="mg-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-7">
          {MINI_GAMES.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      </main>
      </div>
    </SiteShell>
  )
}
