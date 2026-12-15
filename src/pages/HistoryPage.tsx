import { Link } from 'react-router-dom'
import { SiteShell } from '../components/fortune/SiteShell'
import { useHub } from '../context/HubContext'
import { formatEuro } from '../game/money'

export function HistoryPage() {
  const { history } = useHub()
  const totalBet = history.reduce((s, h) => s + h.bet, 0)
  const totalWin = history.reduce((s, h) => s + h.win, 0)

  return (
    <SiteShell>
      <div className="page-shell page-shell-wide">
      <main className="page-main rise-in">
        <p className="auth-kicker">Attività</p>
        <h1>Storico giocate</h1>
        <p className="auth-lead">Ultimi spin salvati su questo dispositivo.</p>

        <ul className="dash-stats">
          <li>
            <span>Spin registrati</span>
            <strong>{history.length}</strong>
          </li>
          <li>
            <span>Puntato</span>
            <strong>{formatEuro(totalBet)}</strong>
          </li>
          <li>
            <span>Vinto</span>
            <strong>{formatEuro(totalWin)}</strong>
          </li>
        </ul>

        {history.length === 0 ? (
          <p className="dash-empty" style={{ marginTop: '1.25rem' }}>
            Nessuna giocata ancora. <Link to="/">Vai ai giochi</Link>
          </p>
        ) : (
          <ul className="dash-ledger" style={{ marginTop: '1.25rem' }}>
            {history.map((row) => (
              <li key={row.id}>
                <div>
                  <strong>{row.themeName}</strong>
                  <span>
                    {new Date(row.at).toLocaleString('it-IT')} · puntata {formatEuro(row.bet)}
                    {row.freeSpin ? ' · free' : ''}
                  </span>
                </div>
                <em className={row.win > 0 ? '' : 'is-flat'}>
                  {row.win > 0 ? `+${formatEuro(row.win)}` : formatEuro(0)}
                </em>
              </li>
            ))}
          </ul>
        )}
      </main>
      </div>
    </SiteShell>
  )
}
