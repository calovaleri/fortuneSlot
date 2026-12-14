import { NavLink } from 'react-router-dom'
import { useAccount } from '../context/AccountContext'
import { useCredits } from '../context/CreditsContext'
import { useDemo } from '../context/DemoContext'
import { useHub } from '../context/HubContext'
import { formatEuro } from '../game/money'

const liveLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/demo', label: 'Demo', end: false },
  { to: '/verifica', label: 'Verifica', end: false },
  { to: '/versamenti', label: 'Versamenti', end: false },
  { to: '/prelievi', label: 'Prelievi', end: false },
  { to: '/storico', label: 'Storico', end: false },
  { to: '/promozioni', label: 'Promo', end: false },
  { to: '/limiti', label: 'Limiti', end: false },
  { to: '/notifiche', label: 'Notifiche', end: false },
  { to: '/profilo', label: 'Profilo', end: false },
  { to: '/impostazioni', label: 'Impostazioni', end: false },
  { to: '/supporto', label: 'Supporto', end: false },
]

const demoLinks = [
  { to: '/demo', label: 'Demo Hall', end: true },
  { to: '/', label: 'Fortune Hall', end: true },
]

export function AppNav() {
  const { credits } = useCredits()
  const { registered, kycStatus, hasDeposited } = useAccount()
  const { unreadCount } = useHub()
  const { isDemo, demoCredits } = useDemo()
  const links = isDemo ? demoLinks : liveLinks

  return (
    <header className={`app-topbar${isDemo ? ' is-demo' : ''}`}>
      <NavLink to={isDemo ? '/demo' : '/'} className="app-topbar-brand" end>
        {isDemo ? 'DEMO HALL' : 'FORTUNE HALL'}
      </NavLink>

      <nav className="app-topbar-nav" aria-label="Menu principale">
        {links.map((link) => (
          <NavLink
            key={`${link.to}-${link.label}`}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `app-topbar-link${isActive ? ' is-active' : ''}`}
          >
            {link.label}
            {link.to === '/notifiche' && unreadCount > 0 ? (
              <sup className="nav-badge">{unreadCount}</sup>
            ) : null}
          </NavLink>
        ))}
      </nav>

      <div className="app-topbar-meta">
        {!isDemo ? (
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
        ) : (
          <span className="demo-pill">TEST</span>
        )}
        <span className="app-topbar-balance">
          {formatEuro(isDemo ? demoCredits : credits)}
        </span>
      </div>
    </header>
  )
}
