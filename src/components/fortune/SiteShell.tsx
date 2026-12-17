import {
  CreditCard,
  Gamepad2,
  Gift,
  History,
  LayoutGrid,
  LifeBuoy,
  UserCircle,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCredits } from '../../context/CreditsContext'
import { formatEuro } from '../../game/money'
import { useDeviceLayout } from '../../hooks/useDeviceLayout'
import { FortuneNav } from './FortuneNav'
import { QuickSidebar } from './QuickSidebar'
import { SiteFooter } from './SiteFooter'
import './site-chrome.css'
import './fortune-nav.css'

const SIDEBAR_KEY = 'fortune-quick-sidebar-collapsed-v1'

const MOBILE_PRIMARY = [
  { to: '/#slot-grid', label: 'Slot', icon: LayoutGrid, hash: true },
  { to: '/mini-giochi', label: 'Mini-Giochi', icon: Gamepad2 },
  { to: '/promozioni', label: 'Promo', icon: Gift },
  { to: '/storico', label: 'Storico', icon: History },
  { to: '/supporto', label: 'Supporto', icon: LifeBuoy },
  { to: '/profilo', label: 'Account', icon: UserCircle },
] as const

type SiteShellProps = {
  children: ReactNode
  contentClassName?: string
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
  const location = useLocation()
  const device = useDeviceLayout({ syncRoot: true })
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const playSurface =
    location.pathname.startsWith('/slot/') ||
    (location.pathname.startsWith('/mini-giochi/') && location.pathname !== '/mini-giochi')

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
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
    document.documentElement.classList.add('scroll-lock')
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.classList.remove('scroll-lock')
      document.removeEventListener('keydown', onKey)
    }
  }, [mobileOpen])

  const slotActive = location.pathname === '/' && location.hash === '#slot-grid'

  const onDrawerTouchStart = (event: TouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null
  }

  const onDrawerTouchEnd = (event: TouchEvent) => {
    const start = touchStartX.current
    touchStartX.current = null
    if (start == null) return
    const end = event.changedTouches[0]?.clientX ?? start
    if (start - end > 56) setMobileOpen(false)
  }

  return (
    <div
      className={`site-shell ${device.layoutClass} ${device.orientationClass}${collapsed ? ' is-sidebar-collapsed' : ''}`}
      data-band={device.band}
    >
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
        onTouchStart={onDrawerTouchStart}
        onTouchEnd={onDrawerTouchEnd}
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

        <nav className="mobile-drawer-nav" aria-label="Menu principale">
          {MOBILE_PRIMARY.map((item) => {
            const Icon = item.icon
            if ('hash' in item && item.hash) {
              return (
                <a
                  key={item.label}
                  href={item.to}
                  className={`mobile-drawer-link${slotActive ? ' is-active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon size={20} aria-hidden />
                  <span>{item.label}</span>
                </a>
              )
            }
            return (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) => `mobile-drawer-link${isActive ? ' is-active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={20} aria-hidden />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </aside>
    </div>
  )
}
