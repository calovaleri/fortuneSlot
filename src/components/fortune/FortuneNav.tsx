import {
  Bell,
  CreditCard,
  FlaskConical,
  Gamepad2,
  LifeBuoy,
  Settings,
  ShieldCheck,
  User,
  Wallet,
  History,
  Gauge,
  UserCircle,
  ArrowDownToLine,
} from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCredits } from '../../context/CreditsContext'
import { useHub } from '../../context/HubContext'
import { formatEuro } from '../../game/money'
import { GlobalSearch } from './GlobalSearch'
import './fortune-nav.css'

const PRIMARY = [
  { to: '/', label: 'Home', end: true },
  { to: '/#slot-grid', label: 'Slot', hash: true },
  { to: '/mini-giochi', label: 'Mini-Giochi' },
  { to: '/promozioni', label: 'Promo' },
] as const

const ACCOUNT_SECTIONS = [
  {
    title: 'Gioca',
    items: [{ to: '/demo', label: 'Demo', icon: FlaskConical }],
  },
  {
    title: 'Account',
    items: [
      { to: '/verifica', label: 'Verifica', icon: ShieldCheck },
      { to: '/versamenti', label: 'Versamenti', icon: Wallet },
      { to: '/prelievi', label: 'Prelievi', icon: ArrowDownToLine },
      { to: '/storico', label: 'Storico', icon: History },
      { to: '/limiti', label: 'Limiti', icon: Gauge },
      { to: '/notifiche', label: 'Notifiche', icon: Bell },
      { to: '/profilo', label: 'Profilo', icon: UserCircle },
      { to: '/impostazioni', label: 'Impostazioni', icon: Settings },
    ],
  },
  {
    title: 'Supporto',
    items: [{ to: '/supporto', label: 'Supporto', icon: LifeBuoy }],
  },
] as const

type FortuneNavProps = {
  onOpenMobile?: () => void
}

export function FortuneNav({ onOpenMobile }: FortuneNavProps) {
  const { credits } = useCredits()
  const { unreadCount } = useHub()
  const location = useLocation()
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)
  const accountId = useId()

  useEffect(() => {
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
  const miniActive = location.pathname.startsWith('/mini-giochi')

  return (
    <header className="fortune-nav">
      <div className="fortune-nav-inner">
        <Link to="/" className="fortune-nav-logo">
          FORTUNE HALL
        </Link>

        <nav className="fortune-nav-links" aria-label="Navigazione principale">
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
                end={'end' in link ? Boolean(link.end) : false}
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
              <User size={15} aria-hidden />
              Account
              {unreadCount > 0 ? <sup className="fortune-nav-badge">{unreadCount}</sup> : null}
            </button>
            {accountOpen ? (
              <div id={accountId} className="fortune-nav-dropdown" role="menu">
                {ACCOUNT_SECTIONS.map((section) => (
                  <div key={section.title} className="fortune-nav-drop-section">
                    <p>{section.title}</p>
                    {section.items.map((item) => {
                      const Icon = item.icon
                      return (
                        <NavLink key={item.to} to={item.to} role="menuitem">
                          <Icon size={14} aria-hidden />
                          <span>{item.label}</span>
                          {item.to === '/notifiche' && unreadCount > 0 ? (
                            <span className="fortune-nav-badge inline">{unreadCount}</span>
                          ) : null}
                        </NavLink>
                      )
                    })}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </nav>

        <div className="fortune-nav-tools">
          <Link
            to="/mini-giochi"
            className={`fortune-nav-mini${miniActive ? ' is-active' : ''}`}
            aria-label="Mini-Giochi"
            title="Mini-Giochi"
          >
            <Gamepad2 size={20} aria-hidden />
            <span>Mini</span>
          </Link>
          <GlobalSearch />
          <div className="fortune-nav-wallet">
            <div className="fortune-nav-balance">
              <span>Saldo</span>
              <strong>{formatEuro(credits)}</strong>
            </div>
            <Link to="/versamenti" className="fortune-nav-deposit">
              <CreditCard size={15} aria-hidden />
              <span className="fortune-nav-deposit-label">Deposita</span>
            </Link>
          </div>
          <button
            type="button"
            className="fortune-nav-burger"
            aria-label="Apri menu"
            onClick={onOpenMobile}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}

export { ACCOUNT_SECTIONS }
