import { useCallback, useEffect, useState } from 'react'
import { MINI_START_BALANCE } from '../data/minigames'

const STORAGE_KEY = 'fortune-hall-minigame-balance-v1'

function readBalance(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return MINI_START_BALANCE
    const n = Number(raw)
    return Number.isFinite(n) && n >= 0 ? n : MINI_START_BALANCE
  } catch {
    return MINI_START_BALANCE
  }
}

/**
 * Saldo dedicato ai mini-giochi (separato da Fortune Hall e Demo Hall).
 * Non collega il wallet reale finché non richiesto esplicitamente.
 * In modalità demo usa un saldo ephemerale locale alla sessione.
 */
export function useMiniGameBalance() {
  const [savedBalance, setSavedBalance] = useState(readBalance)
  const [demoBalance, setDemoBalance] = useState(MINI_START_BALANCE)
  const [demoMode, setDemoMode] = useState(true)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(savedBalance))
    } catch {
      // ignore
    }
  }, [savedBalance])

  const balance = demoMode ? demoBalance : savedBalance
  const setActive = demoMode ? setDemoBalance : setSavedBalance

  const setBalance = useCallback(
    (value: number | ((prev: number) => number)) => {
      setActive((prev) => {
        const next = typeof value === 'function' ? value(prev) : value
        return Math.max(0, Number(next.toFixed(2)))
      })
    },
    [setActive],
  )

  const takeBet = useCallback(
    (amount: number) => {
      if (amount <= 0 || balance < amount) return false
      setBalance((b) => b - amount)
      return true
    },
    [balance, setBalance],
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

  return {
    balance,
    setBalance,
    takeBet,
    creditWin,
    refill,
    demoMode,
    setDemoMode,
  }
}
