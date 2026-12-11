import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

/** Saldo parte da 0: si gioca solo dopo un versamento */
const STORAGE_KEY = 'fortune-hall-balance-eur-v2'

type CreditsContextValue = {
  credits: number
  setCredits: (value: number | ((prev: number) => number)) => void
  addCredits: (amount: number) => void
}

const CreditsContext = createContext<CreditsContextValue | null>(null)

function readBalance(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return 0
    const parsed = Number(raw)
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0
  } catch {
    return 0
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
      addCredits: (amount: number) =>
        setCredits((prev) => Number((prev + amount).toFixed(2))),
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
