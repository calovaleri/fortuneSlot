import { GameLibrary } from '../components/games/GameLibrary'
import { SiteShell } from '../components/fortune/SiteShell'
import { CountUp } from '../components/minigames/CountUp'
import { useMiniGameBalance } from '../hooks/useMiniGameBalance'
import './lobby-select.css'

export function MiniGames() {
  const { balance, demoMode, setDemoMode, refill } = useMiniGameBalance()

  return (
    <SiteShell>
      <div className="lobby-select">
        <header className="lobby-lab-slim" style={{ borderTop: 0 }}>
          <div>
            <p>Mini-Giochi</p>
            <span>
              {demoMode ? 'Saldo demo' : 'Saldo'}: <strong><CountUp value={balance} /></strong>
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <button type="button" className="lobby-gate-cta" style={{ background: 'transparent', color: 'var(--gold-soft)' }} onClick={() => setDemoMode((v) => !v)}>
              {demoMode ? 'Demo ON' : 'Demo OFF'}
            </button>
            <button type="button" className="lobby-gate-cta" style={{ background: 'transparent', color: 'var(--gold-soft)' }} onClick={refill}>
              Ricarica
            </button>
          </div>
        </header>
        <GameLibrary defaultKind="mini" />
      </div>
    </SiteShell>
  )
}
