import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { STARTING_CREDITS } from '../game/symbols'

const STORAGE_KEY = 'fortune-slot-credits'

type CreditsContextValue = {
  credits: number
  setCredits: (value: number | ((prev: number) => number)) => void
  resetCredits: () => void
}

const CreditsContext = createContext<CreditsContextValue | null>(null)

function readCredits(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return STARTING_CREDITS
    const parsed = Number(raw)
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : STARTING_CREDITS
  } catch {
    return STARTING_CREDITS
  }
}

export function CreditsProvider({ children }: { children: ReactNode }) {
  const [credits, setCredits] = useState(readCredits)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(credits))
    } catch {
      // ignore quota / private mode
    }
  }, [credits])

  const value = useMemo(
    () => ({
      credits,
      setCredits,
      resetCredits: () => setCredits(STARTING_CREDITS),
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
