import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { STARTING_BALANCE } from '../game/types'

const STORAGE_KEY = 'fortune-hall-balance-eur-v1'

type CreditsContextValue = {
  credits: number
  setCredits: (value: number | ((prev: number) => number)) => void
  resetCredits: () => void
}

const CreditsContext = createContext<CreditsContextValue | null>(null)

function readBalance(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return STARTING_BALANCE
    const parsed = Number(raw)
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : STARTING_BALANCE
  } catch {
    return STARTING_BALANCE
  }
}

export function CreditsProvider({ children }: { children: ReactNode }) {
  const [credits, setCredits] = useState(readBalance)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(credits))
    } catch {
      // ignore
    }
  }, [credits])

  const value = useMemo(
    () => ({
      credits,
      setCredits,
      resetCredits: () => setCredits(STARTING_BALANCE),
    }),
    [credits],
  )

  return <CreditsContext.Provider value={value}>{children}</CreditsContext.Provider>
}

export function useCredits() {
  const ctx = useContext(CreditsContext)
  if (!ctx) throw new Error('useCredits must be used within CreditsProvider')
  return ctx
}
