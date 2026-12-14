import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useLocation } from 'react-router-dom'

const STORAGE_KEY = 'fortune-hall-demo-balance-v1'
export const DEMO_START_BALANCE = 5000

type DemoContextValue = {
  isDemo: boolean
  demoCredits: number
  setDemoCredits: (value: number | ((prev: number) => number)) => void
  refillDemo: () => void
}

const DemoContext = createContext<DemoContextValue | null>(null)

function readDemoBalance(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEMO_START_BALANCE
    const parsed = Number(raw)
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEMO_START_BALANCE
  } catch {
    return DEMO_START_BALANCE
  }
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const isDemo = location.pathname === '/demo' || location.pathname.startsWith('/demo/')
  const [demoCredits, setDemoCredits] = useState(readDemoBalance)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(demoCredits))
    } catch {
      // ignore
    }
  }, [demoCredits])

  const value = useMemo(
    () => ({
      isDemo,
      demoCredits,
      setDemoCredits,
      refillDemo: () => setDemoCredits(DEMO_START_BALANCE),
    }),
    [isDemo, demoCredits],
  )

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useDemo() {
  const ctx = useContext(DemoContext)
  if (!ctx) throw new Error('useDemo must be used within DemoProvider')
  return ctx
}
