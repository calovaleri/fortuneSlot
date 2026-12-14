import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

const STORAGE_KEY = 'fortune-hall-hub-v1'

export type SpinRecord = {
  id: string
  at: string
  themeId: string
  themeName: string
  bet: number
  win: number
  freeSpin: boolean
}

export type AppNotification = {
  id: string
  at: string
  title: string
  body: string
  read: boolean
  href?: string
}

export type PromoOffer = {
  id: string
  title: string
  blurb: string
  bonusEur: number
  code?: string
}

export type PlayLimits = {
  maxBet: number
  dailyDepositLimit: number
  dailyLossLimit: number
  sessionMinutes: number
}

export type AppSettings = {
  language: 'it' | 'en'
  sound: boolean
  reduceMotion: boolean
  emailAlerts: boolean
}

type StoredHub = {
  history: SpinRecord[]
  notifications: AppNotification[]
  claimedPromoIds: string[]
  limits: PlayLimits
  settings: AppSettings
  dayKey: string
  depositedToday: number
  lostToday: number
  sessionStartedAt: string
}

type HubContextValue = StoredHub & {
  addSpin: (spin: Omit<SpinRecord, 'id' | 'at'>) => void
  pushNotification: (input: Omit<AppNotification, 'id' | 'at' | 'read'>) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  unreadCount: number
  claimPromo: (promoId: string) => number | null
  updateLimits: (limits: Partial<PlayLimits>) => void
  updateSettings: (settings: Partial<AppSettings>) => void
  trackDepositToday: (amount: number) => { ok: boolean; reason?: string }
  canTakeLoss: (netLoss: number) => { ok: boolean; reason?: string }
  trackSpinLoss: (netLoss: number) => { ok: boolean; reason?: string }
  sessionExpired: boolean
  resetSession: () => void
}

export const PROMO_OFFERS: PromoOffer[] = [
  {
    id: 'welcome',
    title: 'Benvenuto Hall',
    blurb: 'Bonus di benvenuto dopo il primo versamento',
    bonusEur: 5,
  },
  {
    id: 'weekend',
    title: 'Weekend d’Oro',
    blurb: 'Ricarica rapida del weekend',
    bonusEur: 3,
    code: 'WEEKEND',
  },
  {
    id: 'loyalty',
    title: 'Fedeltà',
    blurb: 'Per chi ha già versato almeno una volta',
    bonusEur: 2,
    code: 'FEDELTA',
  },
]

const DEFAULT_LIMITS: PlayLimits = {
  maxBet: 20,
  dailyDepositLimit: 200,
  dailyLossLimit: 100,
  sessionMinutes: 120,
}

const DEFAULT_SETTINGS: AppSettings = {
  language: 'it',
  sound: false,
  reduceMotion: false,
  emailAlerts: true,
}

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function emptyHub(): StoredHub {
  return {
    history: [],
    notifications: [
      {
        id: 'welcome-note',
        at: new Date().toISOString(),
        title: 'Benvenuto in Fortune Hall',
        body: 'Completa documenti e versamento per iniziare a giocare.',
        read: false,
        href: '/verifica',
      },
    ],
    claimedPromoIds: [],
    limits: DEFAULT_LIMITS,
    settings: DEFAULT_SETTINGS,
    dayKey: todayKey(),
    depositedToday: 0,
    lostToday: 0,
    sessionStartedAt: new Date().toISOString(),
  }
}

function readHub(): StoredHub {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyHub()
    const parsed = JSON.parse(raw) as Partial<StoredHub>
    const base = emptyHub()
    const day = todayKey()
    const sameDay = parsed.dayKey === day
    return {
      ...base,
      ...parsed,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
      claimedPromoIds: Array.isArray(parsed.claimedPromoIds) ? parsed.claimedPromoIds : [],
      limits: { ...DEFAULT_LIMITS, ...(parsed.limits ?? {}) },
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      dayKey: day,
      depositedToday: sameDay ? Number(parsed.depositedToday ?? 0) : 0,
      lostToday: sameDay ? Number(parsed.lostToday ?? 0) : 0,
      sessionStartedAt: parsed.sessionStartedAt ?? new Date().toISOString(),
    }
  } catch {
    return emptyHub()
  }
}

const HubContext = createContext<HubContextValue | null>(null)

export function HubProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredHub>(readHub)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore
    }
  }, [state])

  useEffect(() => {
    document.documentElement.lang = state.settings.language
    document.documentElement.dataset.reduceMotion = state.settings.reduceMotion ? '1' : '0'
  }, [state.settings.language, state.settings.reduceMotion])

  const sessionExpired = useMemo(() => {
    const started = new Date(state.sessionStartedAt).getTime()
    const limitMs = state.limits.sessionMinutes * 60_000
    return Date.now() - started >= limitMs
  }, [state.sessionStartedAt, state.limits.sessionMinutes])

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications],
  )

  const value = useMemo<HubContextValue>(
    () => ({
      ...state,
      unreadCount,
      sessionExpired,
      addSpin: (spin) => {
        setState((prev) => ({
          ...prev,
          history: [
            {
              ...spin,
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              at: new Date().toISOString(),
            },
            ...prev.history,
          ].slice(0, 100),
        }))
      },
      pushNotification: (input) => {
        setState((prev) => ({
          ...prev,
          notifications: [
            {
              ...input,
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              at: new Date().toISOString(),
              read: false,
            },
            ...prev.notifications,
          ].slice(0, 40),
        }))
      },
      markNotificationRead: (id) => {
        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n,
          ),
        }))
      },
      markAllNotificationsRead: () => {
        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.map((n) => ({ ...n, read: true })),
        }))
      },
      claimPromo: (promoId) => {
        const promo = PROMO_OFFERS.find((p) => p.id === promoId)
        if (!promo) return null
        if (state.claimedPromoIds.includes(promoId)) return null
        setState((prev) => {
          if (prev.claimedPromoIds.includes(promoId)) return prev
          return {
            ...prev,
            claimedPromoIds: [...prev.claimedPromoIds, promoId],
            notifications: [
              {
                id: `promo-${promoId}-${Date.now()}`,
                at: new Date().toISOString(),
                title: `Promo ${promo.title}`,
                body: `Hai ricevuto +€${promo.bonusEur.toFixed(2)} bonus.`,
                read: false,
                href: '/',
              },
              ...prev.notifications,
            ],
          }
        })
        return promo.bonusEur
      },
      updateLimits: (limits) => {
        setState((prev) => ({ ...prev, limits: { ...prev.limits, ...limits } }))
      },
      updateSettings: (settings) => {
        setState((prev) => ({ ...prev, settings: { ...prev.settings, ...settings } }))
      },
      trackDepositToday: (amount) => {
        const day = todayKey()
        let result: { ok: boolean; reason?: string } = { ok: true }
        setState((prev) => {
          const depositedToday = prev.dayKey === day ? prev.depositedToday : 0
          const lostToday = prev.dayKey === day ? prev.lostToday : 0
          if (depositedToday + amount > prev.limits.dailyDepositLimit) {
            result = {
              ok: false,
              reason: `Limite deposito giornaliero: €${prev.limits.dailyDepositLimit}`,
            }
            return prev
          }
          return {
            ...prev,
            dayKey: day,
            depositedToday: depositedToday + amount,
            lostToday,
          }
        })
        return result
      },
      canTakeLoss: (netLoss) => {
        if (netLoss <= 0) return { ok: true }
        const day = todayKey()
        const lostToday = state.dayKey === day ? state.lostToday : 0
        if (lostToday + netLoss > state.limits.dailyLossLimit) {
          return {
            ok: false,
            reason: `Limite perdita giornaliera: €${state.limits.dailyLossLimit}`,
          }
        }
        return { ok: true }
      },
      trackSpinLoss: (netLoss) => {
        if (netLoss <= 0) return { ok: true }
        const day = todayKey()
        let result: { ok: boolean; reason?: string } = { ok: true }
        setState((prev) => {
          const lostToday = prev.dayKey === day ? prev.lostToday : 0
          const depositedToday = prev.dayKey === day ? prev.depositedToday : 0
          if (lostToday + netLoss > prev.limits.dailyLossLimit) {
            result = {
              ok: false,
              reason: `Limite perdita giornaliera: €${prev.limits.dailyLossLimit}`,
            }
            return prev
          }
          return {
            ...prev,
            dayKey: day,
            lostToday: lostToday + netLoss,
            depositedToday,
          }
        })
        return result
      },
      resetSession: () => {
        setState((prev) => ({
          ...prev,
          sessionStartedAt: new Date().toISOString(),
        }))
      },
    }),
    [state, unreadCount, sessionExpired],
  )

  return <HubContext.Provider value={value}>{children}</HubContext.Provider>
}

export function useHub() {
  const ctx = useContext(HubContext)
  if (!ctx) throw new Error('useHub must be used within HubProvider')
  return ctx
}
