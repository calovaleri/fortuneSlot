import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

const STORAGE_KEY = 'fortune-hall-account-v1'

export type KycStatus = 'none' | 'submitted' | 'approved'

export type AccountProfile = {
  firstName: string
  lastName: string
  email: string
  birthDate: string
  phone: string
}

export type DepositRecord = {
  id: string
  at: string
  amount: number
  method: string
  demo: boolean
}

type StoredAccount = {
  registered: boolean
  profile: AccountProfile | null
  kycStatus: KycStatus
  kycDocName: string
  kycSelfieName: string
  hasDeposited: boolean
  deposits: DepositRecord[]
}

type AccountContextValue = StoredAccount & {
  register: (profile: AccountProfile) => void
  submitKyc: (input: { docName: string; selfieName: string }) => void
  recordDeposit: (input: { amount: number; method: string; demo?: boolean }) => void
  canPlay: boolean
  playBlockReason: string | null
}

const EMPTY: StoredAccount = {
  registered: false,
  profile: null,
  kycStatus: 'none',
  kycDocName: '',
  kycSelfieName: '',
  hasDeposited: false,
  deposits: [],
}

const AccountContext = createContext<AccountContextValue | null>(null)

function readAccount(): StoredAccount {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<StoredAccount>
    return {
      ...EMPTY,
      ...parsed,
      deposits: Array.isArray(parsed.deposits) ? parsed.deposits : [],
    }
  } catch {
    return EMPTY
  }
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredAccount>(readAccount)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore
    }
  }, [state])

  const playBlockReason = useMemo(() => {
    if (!state.registered) return 'Devi registrarti prima di giocare.'
    if (state.kycStatus === 'none') return 'Invia i documenti per verificare l’identità.'
    if (!state.hasDeposited) return 'Fai un versamento per iniziare a giocare.'
    return null
  }, [state.registered, state.kycStatus, state.hasDeposited])

  const value = useMemo<AccountContextValue>(
    () => ({
      ...state,
      canPlay: playBlockReason === null,
      playBlockReason,
      register: (profile) => {
        setState((prev) => ({
          ...prev,
          registered: true,
          profile,
        }))
      },
      submitKyc: ({ docName, selfieName }) => {
        setState((prev) => ({
          ...prev,
          kycDocName: docName,
          kycSelfieName: selfieName,
          kycStatus: 'approved',
        }))
      },
      recordDeposit: ({ amount, method, demo = true }) => {
        setState((prev) => ({
          ...prev,
          hasDeposited: true,
          deposits: [
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              at: new Date().toISOString(),
              amount,
              method,
              demo,
            },
            ...prev.deposits,
          ],
        }))
      },
    }),
    [state, playBlockReason],
  )

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}

export function useAccount() {
  const ctx = useContext(AccountContext)
  if (!ctx) throw new Error('useAccount must be used within AccountProvider')
  return ctx
}
