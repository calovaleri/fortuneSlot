import { NavLink } from 'react-router-dom'
import { useAccount } from '../context/AccountContext'
import { useCredits } from '../context/CreditsContext'
import { formatEuro } from '../game/money'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/verifica', label: 'Verifica identità', end: false },
  { to: '/versamenti', label: 'Versamenti', end: false },
  { to: '/prelievi', label: 'Prelievi', end: false },
  { to: '/profilo', label: 'Profilo', end: false },
  { to: '/supporto', label: 'Supporto', end: false },
]

export function AppNav() {
  const { credits } = useCredits()
  const { registered, kycStatus, hasDeposited } = useAccount()

  return (
    <header className="app-topbar">
      <NavLink to="/" className="app-topbar-brand" end>
        FORTUNE HALL
      </NavLink>

      <nav className="app-topbar-nav" aria-label="Menu principale">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `app-topbar-link${isActive ? ' is-active' : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="app-topbar-meta">
        <span className="app-topbar-flags" aria-hidden="true">
          <i className={registered ? 'on' : ''} title="Registrazione">
            R
          </i>
          <i className={kycStatus !== 'none' ? 'on' : ''} title="Documenti">
            D
          </i>
          <i className={hasDeposited ? 'on' : ''} title="Versamento">
            V
          </i>
        </span>
        <span className="app-topbar-balance">{formatEuro(credits)}</span>
      </div>
    </header>
  )
}
