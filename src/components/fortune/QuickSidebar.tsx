import {
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Gift,
  History,
  LayoutGrid,
  LifeBuoy,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import './site-chrome.css'

const ITEMS = [
  { to: '/#slot-grid', label: 'Slot', icon: LayoutGrid, hash: true },
  { to: '/mini-giochi', label: 'Mini-Giochi', icon: Gamepad2 },
  { to: '/promozioni', label: 'Promo', icon: Gift },
  { to: '/storico', label: 'Storico', icon: History },
  { to: '/supporto', label: 'Supporto', icon: LifeBuoy },
] as const

type QuickSidebarProps = {
  collapsed: boolean
  onToggle: () => void
  slotActive: boolean
}

export function QuickSidebar({ collapsed, onToggle, slotActive }: QuickSidebarProps) {
  return (
    <aside
      className={`quick-sidebar${collapsed ? ' is-collapsed' : ''}`}
      aria-label="Navigazione rapida"
    >
      <button
        type="button"
        className="quick-sidebar-toggle"
        onClick={onToggle}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Espandi sidebar' : 'Comprimi sidebar'}
      >
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        {!collapsed ? <span>Menu</span> : null}
      </button>

      <nav className="quick-sidebar-nav">
        {ITEMS.map((item) => {
          const Icon = item.icon
          if ('hash' in item && item.hash) {
            return (
              <a
                key={item.label}
                href={item.to}
                className={`quick-sidebar-link${slotActive ? ' is-active' : ''}`}
                title={item.label}
              >
                <Icon size={18} aria-hidden />
                {!collapsed ? <span>{item.label}</span> : null}
              </a>
            )
          }
          return (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) => `quick-sidebar-link${isActive ? ' is-active' : ''}`}
              title={item.label}
            >
              <Icon size={18} aria-hidden />
              {!collapsed ? <span>{item.label}</span> : null}
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}
