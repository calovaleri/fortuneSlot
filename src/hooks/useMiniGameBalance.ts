import { useCallback, useSyncExternalStore } from 'react'
import { MINI_START_BALANCE } from '../data/minigames'

const STORAGE_KEY = 'fortune-hall-minigame-balance-v1'
const DEMO_FLAG_KEY = 'fortune-hall-minigame-demo-flag-v1'
const DEMO_BAL_KEY = 'fortune-hall-minigame-demo-balance-v1'

type Listener = () => void
type Snap = { balance: number; demoMode: boolean }

let savedBalance = readSaved()
let demoBalance = readDemoBalance()
let demoMode = readDemoFlag()
let snapshot: Snap = makeSnap()
const listeners = new Set<Listener>()

function readSaved(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return MINI_START_BALANCE
    const n = Number(raw)
    return Number.isFinite(n) && n >= 0 ? n : MINI_START_BALANCE
  } catch {
    return MINI_START_BALANCE
  }
}

function readDemoBalance(): number {
  try {
    const raw = sessionStorage.getItem(DEMO_BAL_KEY)
    if (!raw) return MINI_START_BALANCE
    const n = Number(raw)
    return Number.isFinite(n) && n >= 0 ? n : MINI_START_BALANCE
  } catch {
    return MINI_START_BALANCE
  }
}

function readDemoFlag(): boolean {
  try {
    const raw = localStorage.getItem(DEMO_FLAG_KEY)
    if (raw == null) return true
    return raw === '1'
  } catch {
    return true
  }
}

function makeSnap(): Snap {
  return {
    balance: demoMode ? demoBalance : savedBalance,
    demoMode,
  }
}

function emit() {
  snapshot = makeSnap()
  listeners.forEach((l) => l())
}

function persistSaved(value: number) {
  try {
    localStorage.setItem(STORAGE_KEY, String(value))
  } catch {
    // ignore
  }
}

function persistDemoBalance(value: number) {
  try {
    sessionStorage.setItem(DEMO_BAL_KEY, String(value))
  } catch {
    // ignore
  }
}

function persistDemoFlag(value: boolean) {
  try {
    localStorage.setItem(DEMO_FLAG_KEY, value ? '1' : '0')
  } catch {
    // ignore
  }
}

function subscribe(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return snapshot
}

/**
 * Saldo dedicato ai mini-giochi (separato da Fortune Hall e Demo Hall).
 * Demo: sessionStorage (sopravvive alla navigazione nella tab).
 * Non-demo: localStorage persistente.
 */
export function useMiniGameBalance() {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const setBalance = useCallback((value: number | ((prev: number) => number)) => {
    const prev = demoMode ? demoBalance : savedBalance
    const next = Math.max(0, Number((typeof value === 'function' ? value(prev) : value).toFixed(2)))
    if (demoMode) {
      demoBalance = next
      persistDemoBalance(next)
    } else {
      savedBalance = next
      persistSaved(next)
    }
    emit()
  }, [])

  const takeBet = useCallback(
    (amount: number) => {
      const bal = demoMode ? demoBalance : savedBalance
      if (amount <= 0 || bal < amount) return false
      setBalance((b) => b - amount)
      return true
    },
    [setBalance],
  )

  const creditWin = useCallback(
    (amount: number) => {
      if (amount <= 0) return
      setBalance((b) => b + amount)
    },
    [setBalance],
  )

  const refill = useCallback(() => {
    setBalance(MINI_START_BALANCE)
  }, [setBalance])

  const setDemoMode = useCallback((value: boolean | ((prev: boolean) => boolean)) => {
    demoMode = typeof value === 'function' ? value(demoMode) : value
    persistDemoFlag(demoMode)
    emit()
  }, [])

  return {
    balance: snap.balance,
    setBalance,
    takeBet,
    creditWin,
    refill,
    demoMode: snap.demoMode,
    setDemoMode,
  }
}
