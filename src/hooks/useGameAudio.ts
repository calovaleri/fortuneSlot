import { Howl, Howler } from 'howler'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  GAME_AUDIO_FILES,
  gameAudioUrl,
  sharedGameAudioUrl,
  type GameAudioFile,
} from '../game/slotAudioProfiles'
import { stopReelLoop } from '../game/sounds'

const MUTE_KEY = 'fortune-slot-audio-mute-v1'
const VOL_KEY = 'fortune-slot-audio-volume-v1'
const BGM_BASE = 0.3
const SPIN_BASE = 0.22
const FX_BASE = 0.65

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

function baseVol(file: GameAudioFile): number {
  if (file === 'bgm') return BGM_BASE
  if (file === 'spin') return SPIN_BASE
  if (file === 'special') return 0.85
  return FX_BASE
}

function destroyBank(bank: Bank) {
  Object.values(bank).forEach((h) => {
    if (!h) return
    try {
      h.stop()
      h.unload()
    } catch {
      // ignore
    }
  })
}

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
  const tensionRef = useRef(false)
  mutedRef.current = muted
  volumeRef.current = volume
  enabledRef.current = enabled

  const applyVolumes = useCallback(() => {
    const user = volumeRef.current
    const dead = mutedRef.current || !enabledRef.current
    Object.entries(bankRef.current).forEach(([key, howl]) => {
      if (!howl) return
      const file = key as GameAudioFile
      let v = baseVol(file) * user
      if (file === 'bgm' && tensionRef.current) v *= 0.72
      howl.volume(dead ? 0 : v)
      howl.mute(dead)
    })
  }, [])

  useEffect(() => {
    let cancelled = false
    const bank: Bank = {}
    let pending = GAME_AUDIO_FILES.length

    // ferma eventuali loop Web Audio legacy + Howler residui
    stopReelLoop()
    Howler.stop()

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
        volume: 0,
        preload: true,
        html5: false,
        onload: done,
        onloaderror: (_id, _err) => {
          // fallback condiviso; se manca anche quello → silenzio (no noise)
          const shared = new Howl({
            src: [fallback],
            loop,
            volume: 0,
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
      tensionRef.current = false
      stopReelLoop()
      destroyBank(bank)
      bankRef.current = {}
      setReady(false)
    }
  }, [pathKey])

  useEffect(() => {
    applyVolumes()
  }, [muted, volume, enabled, ready, applyVolumes])

  // BGM autoplay con fade-in
  useEffect(() => {
    if (!ready) return
    const bgm = bankRef.current.bgm
    if (!bgm) return
    if (!enabled || muted) {
      try {
        bgm.fade(bgm.volume(), 0, 280)
        window.setTimeout(() => {
          try {
            bgm.pause()
          } catch {
            // ignore
          }
        }, 300)
      } catch {
        bgm.pause()
      }
      return
    }
    try {
      if (!bgm.playing()) {
        bgm.volume(0)
        bgm.play()
      }
      const target = BGM_BASE * volumeRef.current
      bgm.fade(0, target, 600)
    } catch {
      // wait for gesture
    }
  }, [ready, enabled, muted, pathKey])

  const play = useCallback(
    (file: GameAudioFile) => {
      if (!enabledRef.current || mutedRef.current) return
      const howl = bankRef.current[file]
      if (!howl) return
      try {
        const target = baseVol(file) * volumeRef.current
        if (file === 'spin' || file === 'bgm') {
          if (!howl.playing()) {
            howl.volume(0)
            howl.play()
            howl.fade(0, target, file === 'bgm' ? 400 : 180)
          }
        } else {
          howl.stop()
          howl.volume(target)
          howl.play()
        }
      } catch {
        // ignore
      }
    },
    [],
  )

  const stop = useCallback((file: GameAudioFile) => {
    const howl = bankRef.current[file]
    if (!howl) return
    try {
      if (howl.playing()) {
        const cur = howl.volume()
        howl.fade(cur, 0, 160)
        window.setTimeout(() => {
          try {
            howl.stop()
          } catch {
            // ignore
          }
        }, 180)
      } else {
        howl.stop()
      }
    } catch {
      // ignore
    }
  }, [])

  const playClick = useCallback(() => {
    play('click')
    const bgm = bankRef.current.bgm
    if (bgm && enabledRef.current && !mutedRef.current && !bgm.playing()) {
      try {
        bgm.volume(0)
        bgm.play()
        bgm.fade(0, BGM_BASE * volumeRef.current, 500)
      } catch {
        // ignore
      }
    }
  }, [play])

  const playSpin = useCallback(() => {
    tensionRef.current = true
    applyVolumes()
    play('spin')
  }, [play, applyVolumes])

  const stopSpin = useCallback(() => {
    tensionRef.current = false
    stop('spin')
    applyVolumes()
    stopReelLoop()
  }, [stop, applyVolumes])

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
  const playSpecial = useCallback(() => play('special'), [play])
  const playBgm = useCallback(() => play('bgm'), [play])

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
    playBgm,
    playSpecial,
    playSpin,
    stopSpin,
    playReelStop,
    playWinSmall,
    playWinBig,
    playWinMega,
    playGameOver,
  }
}
