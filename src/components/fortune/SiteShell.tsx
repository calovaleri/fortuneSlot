import { CreditCard, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCredits } from '../../context/CreditsContext'
import { useHub } from '../../context/HubContext'
import { formatEuro } from '../../game/money'
import { ACCOUNT_SECTIONS, FortuneNav } from './FortuneNav'
import { GlobalSearch } from './GlobalSearch'
import { QuickSidebar } from './QuickSidebar'
import { SiteFooter } from './SiteFooter'
import './site-chrome.css'
import './fortune-nav.css'

const SIDEBAR_KEY = 'fortune-quick-sidebar-collapsed-v1'

const MOBILE_PLAY = [
  { to: '/', label: 'Home', end: true },
  { to: '/#slot-grid', label: 'Slot', hash: true },
  { to: '/mini-giochi', label: 'Mini-Giochi' },
  { to: '/promozioni', label: 'Promo' },
  { to: '/demo', label: 'Demo' },
] as const

type SiteShellProps = {
  children: ReactNode
  /** Extra class on the content column */
  contentClassName?: string
  /** Hide footer (rare) */
  hideFooter?: boolean
}

function readCollapsed(): boolean {
  try {
    const raw = localStorage.getItem(SIDEBAR_KEY)
    if (raw == null) return true
    return raw === '1'
  } catch {
    return true
  }
}

export function SiteShell({ children, contentClassName = '', hideFooter = false }: SiteShellProps) {
  const { credits } = useCredits()
  const { unreadCount } = useHub()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)
  const playSurface =
    location.pathname.startsWith('/slot/') ||
    (location.pathname.startsWith('/mini-giochi/') && location.pathname !== '/mini-giochi')

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    // Massimizza spazio gioco: collassa la sidebar sulle pagine di play.
    if (playSurface) setCollapsed(true)
  }, [playSurface])

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0')
    } catch {
      // ignore
    }
  }, [collapsed])

  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [mobileOpen])

  const slotActive = location.pathname === '/' && location.hash === '#slot-grid'

  return (
    <div className={`site-shell${collapsed ? ' is-sidebar-collapsed' : ''}`}>
      <FortuneNav onOpenMobile={() => setMobileOpen(true)} />

      <div className="site-shell-body">
        <QuickSidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((v) => !v)}
          slotActive={slotActive}
        />

        <div className="site-shell-main">
          <div className={`site-shell-content ${contentClassName}`.trim()}>{children}</div>
          {!hideFooter ? <SiteFooter /> : null}
        </div>
      </div>

      <div
        className={`mobile-drawer-backdrop${mobileOpen ? ' is-open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden={!mobileOpen}
      />

      <aside
        className={`mobile-drawer${mobileOpen ? ' is-open' : ''}`}
        aria-hidden={!mobileOpen}
        aria-label="Menu mobile"
      >
        <div className="mobile-drawer-top">
          <div className="mobile-drawer-wallet">
            <div>
              <span>Saldo</span>
              <strong>{formatEuro(credits)}</strong>
            </div>
            <Link to="/versamenti" className="fortune-nav-deposit" onClick={() => setMobileOpen(false)}>
              <CreditCard size={15} aria-hidden />
              Deposita
            </Link>
          </div>
          <button
            type="button"
            className="mobile-drawer-close"
            aria-label="Chiudi menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="mobile-drawer-search">
          <GlobalSearch compact />
        </div>

        <div className="mobile-drawer-section">
          <p>Gioca</p>
          {MOBILE_PLAY.map((link) =>
            'hash' in link && link.hash ? (
              <a
                key={link.label}
                href={link.to}
                className={slotActive ? 'is-active' : undefined}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            ) : (
              <NavLink
                key={link.label}
                to={link.to}
                end={'end' in link ? Boolean(link.end) : false}
                className={({ isActive }) => (isActive ? 'is-active' : undefined)}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </NavLink>
            ),
          )}
        </div>

        {ACCOUNT_SECTIONS.filter((s) => s.title !== 'Gioca').map((section) => (
          <div key={section.title} className="mobile-drawer-section">
            <p>{section.title}</p>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => (isActive ? 'is-active' : undefined)}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
                {item.to === '/notifiche' && unreadCount > 0 ? (
                  <span className="fortune-nav-badge inline">{unreadCount}</span>
                ) : null}
              </NavLink>
            ))}
          </div>
        ))}
      </aside>
    </div>
  )
}
