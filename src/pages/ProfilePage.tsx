import { Link } from 'react-router-dom'
import { SiteShell } from '../components/fortune/SiteShell'
import { useAccount } from '../context/AccountContext'
import { useCredits } from '../context/CreditsContext'
import { formatEuro } from '../game/money'

export function ProfilePage() {
  const { profile, registered, kycStatus, hasDeposited } = useAccount()
  const { credits } = useCredits()

  return (
    <SiteShell>
      <div className="page-shell">
      <main className="page-main rise-in">
        <p className="auth-kicker">Account</p>
        <h1>Profilo</h1>
        <p className="auth-lead">Dati account e stato accesso al gioco.</p>

        <ul className="dash-stats profile-stats">
          <li>
            <span>Nome</span>
            <strong>
              {registered && profile ? `${profile.firstName} ${profile.lastName}` : '—'}
            </strong>
          </li>
          <li>
            <span>Email</span>
            <strong>{profile?.email ?? '—'}</strong>
          </li>
          <li>
            <span>Saldo</span>
            <strong>{formatEuro(credits)}</strong>
          </li>
          <li>
            <span>Documenti</span>
            <strong>{kycStatus === 'none' ? 'Da inviare' : 'Inviati'}</strong>
          </li>
          <li>
            <span>Versamento</span>
            <strong>{hasDeposited ? 'Fatto' : 'Mancante'}</strong>
          </li>
        </ul>

        <div className="dash-cta-row" style={{ marginTop: '1.25rem' }}>
          {kycStatus === 'none' ? (
            <Link to="/verifica" className="dash-btn primary">
              Verifica identità
            </Link>
          ) : null}
          {!hasDeposited ? (
            <Link to="/versamenti" className="dash-btn primary">
              Fai un versamento
            </Link>
          ) : (
            <Link to="/" className="dash-btn primary">
              Vai ai giochi
            </Link>
          )}
        </div>
      </main>
      </div>
    </SiteShell>
  )
}
