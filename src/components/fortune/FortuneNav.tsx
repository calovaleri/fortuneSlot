import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCredits } from '../../context/CreditsContext'
import { useHub } from '../../context/HubContext'
import { formatEuro } from '../../game/money'
import './fortune-nav.css'

const PRIMARY = [
  { to: '/', label: 'Home', end: true },
  { to: '/demo', label: 'Demo', end: false },
  { to: '/#slot-grid', label: 'Slot', end: false, hash: true },
  { to: '/mini-giochi', label: 'Mini-Giochi', end: false },
  { to: '/promozioni', label: 'Promo', end: false },
] as const

const ACCOUNT = [
  { to: '/verifica', label: 'Verifica' },
  { to: '/versamenti', label: 'Versamenti' },
  { to: '/prelievi', label: 'Prelievi' },
  { to: '/storico', label: 'Storico' },
  { to: '/promozioni', label: 'Promo' },
  { to: '/limiti', label: 'Limiti' },
  { to: '/notifiche', label: 'Notifiche' },
  { to: '/profilo', label: 'Profilo' },
  { to: '/impostazioni', label: 'Impostazioni' },
  { to: '/supporto', label: 'Supporto' },
] as const

export function FortuneNav() {
  const { credits } = useCredits()
  const { unreadCount } = useHub()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [currency, setCurrency] = useState<'EUR' | 'USD'>('EUR')
  const accountRef = useRef<HTMLDivElement>(null)
  const accountId = useId()

  useEffect(() => {
    setMenuOpen(false)
    setAccountOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (!accountOpen) return
    const onPointer = (event: MouseEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [accountOpen])

  const slotActive = location.pathname === '/' && location.hash === '#slot-grid'

  return (
    <header className="fortune-nav">
      <Link to="/" className="fortune-nav-logo">
        FORTUNE HALL
      </Link>

      <button
        type="button"
        className={`fortune-nav-burger${menuOpen ? ' is-open' : ''}`}
        aria-expanded={menuOpen}
        aria-controls="fortune-nav-panel"
        aria-label={menuOpen ? 'Chiudi menu' : 'Apri menu'}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>

      <div id="fortune-nav-panel" className={`fortune-nav-panel${menuOpen ? ' is-open' : ''}`}>
        <nav className="fortune-nav-links" aria-label="Navigazione Fortune Hall">
          {PRIMARY.map((link) =>
            'hash' in link && link.hash ? (
              <a
                key={link.label}
                href={link.to}
                className={`fortune-nav-link${slotActive ? ' is-active' : ''}`}
              >
                {link.label}
              </a>
            ) : (
              <NavLink
                key={link.label}
                to={link.to}
                end={'end' in link ? link.end : false}
                className={({ isActive }) => `fortune-nav-link${isActive ? ' is-active' : ''}`}
              >
                {link.label}
              </NavLink>
            ),
          )}

          <div className="fortune-nav-account" ref={accountRef}>
            <button
              type="button"
              className={`fortune-nav-link fortune-nav-account-btn${accountOpen ? ' is-open' : ''}`}
              aria-expanded={accountOpen}
              aria-controls={accountId}
              onClick={() => setAccountOpen((open) => !open)}
            >
              <span className="fortune-nav-user" aria-hidden="true">
                ◉
              </span>
              Account
              {unreadCount > 0 ? <sup className="fortune-nav-badge">{unreadCount}</sup> : null}
            </button>
            {accountOpen ? (
              <div id={accountId} className="fortune-nav-dropdown" role="menu">
                {ACCOUNT.map((item) => (
                  <NavLink key={item.to + item.label} to={item.to} role="menuitem">
                    {item.label}
                    {item.to === '/notifiche' && unreadCount > 0 ? (
                      <span className="fortune-nav-badge inline">{unreadCount}</span>
                    ) : null}
                  </NavLink>
                ))}
              </div>
            ) : null}
          </div>
        </nav>

        <div className="fortune-nav-wallet">
          <div className="fortune-nav-balance-box">
            <label className="fortune-nav-currency">
              <span className="sr-only">Valuta</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value === 'USD' ? 'USD' : 'EUR')}
                aria-label="Valuta"
              >
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
              </select>
            </label>
            <div className="fortune-nav-balance">
              <span>Saldo</span>
              <strong>
                {currency === 'EUR'
                  ? formatEuro(credits)
                  : `$${(credits * 1.08).toFixed(2)}`}
              </strong>
            </div>
          </div>
          <Link to="/versamenti" className="fortune-nav-deposit">
            Deposita
          </Link>
        </div>
      </div>
    </header>
  )
}
