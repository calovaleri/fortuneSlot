import { Howl } from 'howler'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  GAME_AUDIO_FILES,
  gameAudioUrl,
  sharedGameAudioUrl,
  type GameAudioFile,
} from '../game/slotAudioProfiles'

const MUTE_KEY = 'fortune-slot-audio-mute-v1'
const VOL_KEY = 'fortune-slot-audio-volume-v1'

function readMute(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

function readVolume(): number {
  try {
    const n = Number(localStorage.getItem(VOL_KEY))
    if (Number.isFinite(n) && n >= 0 && n <= 1) return n
  } catch {
    // ignore
  }
  return 0.85
}

type Bank = Partial<Record<GameAudioFile, Howl>>

/**
 * Audio tematico per slot o minigioco.
 * pathKey: `book-of-toro` → /audio/slots/... oppure `minigames/strada-del-gallo` → /audio/minigames/...
 */
export function useGameAudio(pathKey: string, enabled = true) {
  const bankRef = useRef<Bank>({})
  const [muted, setMutedState] = useState(readMute)
  const [volume, setVolumeState] = useState(readVolume)
  const [ready, setReady] = useState(false)
  const mutedRef = useRef(muted)
  const volumeRef = useRef(volume)
  const enabledRef = useRef(enabled)
  mutedRef.current = muted
  volumeRef.current = volume
  enabledRef.current = enabled

  useEffect(() => {
    let cancelled = false
    const bank: Bank = {}
    let pending = GAME_AUDIO_FILES.length

    const done = () => {
      pending -= 1
      if (pending <= 0 && !cancelled) setReady(true)
    }

    GAME_AUDIO_FILES.forEach((file) => {
      const primary = gameAudioUrl(pathKey, file)
      const fallback = sharedGameAudioUrl(pathKey, file)
      const loop = file === 'bgm' || file === 'spin'
      const howl = new Howl({
        src: [primary, fallback],
        loop,
        volume: file === 'bgm' ? 0.3 : file === 'spin' ? 0.35 : 0.7,
        preload: true,
        html5: false,
        onload: done,
        onloaderror: () => {
          const shared = new Howl({
            src: [fallback],
            loop,
            volume: file === 'bgm' ? 0.3 : 0.7,
            preload: true,
            onload: done,
            onloaderror: () => done(),
          })
          bank[file] = shared
        },
      })
      bank[file] = howl
    })

    bankRef.current = bank

    return () => {
      cancelled = true
      Object.values(bank).forEach((h) => {
        try {
          h.stop()
          h.unload()
        } catch {
          // ignore
        }
      })
      bankRef.current = {}
      setReady(false)
    }
  }, [pathKey])

  useEffect(() => {
    Object.entries(bankRef.current).forEach(([key, howl]) => {
      if (!howl) return
      const base = key === 'bgm' ? 0.3 : key === 'spin' ? 0.35 : 0.7
      howl.volume(base * volumeRef.current)
      howl.mute(mutedRef.current || !enabledRef.current)
    })
  }, [muted, volume, enabled, ready])

  useEffect(() => {
    if (!ready) return
    const bgm = bankRef.current.bgm
    if (!bgm) return
    if (!enabled || muted) {
      bgm.pause()
      return
    }
    try {
      if (!bgm.playing()) bgm.play()
    } catch {
      // wait for gesture
    }
  }, [ready, enabled, muted, pathKey])

  const play = useCallback((file: GameAudioFile) => {
    if (!enabledRef.current || mutedRef.current) return
    const howl = bankRef.current[file]
    if (!howl) return
    try {
      if (file === 'spin' || file === 'bgm') {
        if (!howl.playing()) howl.play()
      } else {
        howl.stop()
        howl.play()
      }
    } catch {
      // ignore
    }
  }, [])

  const stop = useCallback((file: GameAudioFile) => {
    const howl = bankRef.current[file]
    if (!howl) return
    try {
      howl.stop()
    } catch {
      // ignore
    }
  }, [])

  const playClick = useCallback(() => {
    play('click')
    const bgm = bankRef.current.bgm
    if (bgm && enabledRef.current && !mutedRef.current && !bgm.playing()) {
      try {
        bgm.play()
      } catch {
        // ignore
      }
    }
  }, [play])

  const playSpin = useCallback(() => play('spin'), [play])
  const stopSpin = useCallback(() => stop('spin'), [stop])
  const playReelStop = useCallback(() => play('reel-stop'), [play])
  const playWinSmall = useCallback(() => play('win-small'), [play])
  const playWinBig = useCallback(() => {
    stop('win-small')
    play('win-big')
  }, [play, stop])
  const playWinMega = useCallback(() => {
    stop('win-small')
    stop('win-big')
    play('win-mega')
  }, [play, stop])
  const playGameOver = useCallback(() => play('game-over'), [play])

  const setMuted = useCallback((value: boolean | ((prev: boolean) => boolean)) => {
    setMutedState((prev) => {
      const next = typeof value === 'function' ? value(prev) : value
      try {
        localStorage.setItem(MUTE_KEY, next ? '1' : '0')
      } catch {
        // ignore
      }
      return next
    })
  }, [])

  const setVolume = useCallback((value: number) => {
    const next = Math.max(0, Math.min(1, value))
    setVolumeState(next)
    try {
      localStorage.setItem(VOL_KEY, String(next))
    } catch {
      // ignore
    }
  }, [])

  const toggleMute = useCallback(() => {
    setMuted((m) => !m)
  }, [setMuted])

  return {
    ready,
    muted,
    volume,
    setMuted,
    setVolume,
    toggleMute,
    playClick,
    playSpin,
    stopSpin,
    playReelStop,
    playWinSmall,
    playWinBig,
    playWinMega,
    playGameOver,
  }
}
