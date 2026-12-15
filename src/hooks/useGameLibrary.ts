import { useCallback, useEffect, useRef, useState } from 'react'

const FAV_KEY = 'fortune-game-favorites-v1'
const RECENT_KEY = 'fortune-game-recents-v1'
const MAX_RECENTS = 12

function readList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((x): x is string => typeof x === 'string')
  } catch {
    return []
  }
}

function writeList(key: string, value: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore
  }
}

export function recordRecentPlay(catalogId: string) {
  if (!catalogId) return
  const prev = readList(RECENT_KEY)
  const next = [catalogId, ...prev.filter((id) => id !== catalogId)].slice(0, MAX_RECENTS)
  writeList(RECENT_KEY, next)
  window.dispatchEvent(new CustomEvent('fortune-game-library-changed'))
}

export function useGameLibrary() {
  const [favorites, setFavorites] = useState<string[]>(() => readList(FAV_KEY))
  const [recents, setRecents] = useState<string[]>(() => readList(RECENT_KEY))
  const favLock = useRef(false)

  useEffect(() => {
    const sync = () => {
      setFavorites(readList(FAV_KEY))
      setRecents(readList(RECENT_KEY))
    }
    window.addEventListener('storage', sync)
    window.addEventListener('fortune-game-library-changed', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('fortune-game-library-changed', sync)
    }
  }, [])

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites])

  const toggleFavorite = useCallback((id: string) => {
    if (favLock.current) return
    favLock.current = true
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]
      writeList(FAV_KEY, next)
      return next
    })
    window.setTimeout(() => {
      favLock.current = false
    }, 180)
  }, [])

  const markRecent = useCallback((id: string) => {
    recordRecentPlay(id)
    setRecents(readList(RECENT_KEY))
  }, [])

  return {
    favorites,
    recents,
    isFavorite,
    toggleFavorite,
    markRecent,
  }
}
