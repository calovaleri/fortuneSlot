import { Howl } from 'howler'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  SLOT_AUDIO_FILES,
  sharedAudioUrl,
  slotAudioUrl,
  type SlotAudioFile,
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

type Bank = Partial<Record<SlotAudioFile, Howl>>

/**
 * Sound design dedicato per slotId (Howler).
 * Fallback su /audio/slots/_shared se manca un file.
 */
export function useSlotAudio(slotId: string, enabled = true) {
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

  const effectiveVol = useCallback(() => {
    if (!enabledRef.current || mutedRef.current) return 0
    return volumeRef.current
  }, [])

  useEffect(() => {
    let cancelled = false
    const bank: Bank = {}
    let pending = SLOT_AUDIO_FILES.length

    const done = () => {
      pending -= 1
      if (pending <= 0 && !cancelled) setReady(true)
    }

    SLOT_AUDIO_FILES.forEach((file) => {
      const primary = slotAudioUrl(slotId, file)
      const fallback = sharedAudioUrl(file)
      const loop = file === 'bgm' || file === 'spin'
      const howl = new Howl({
        src: [primary, fallback],
        loop,
        volume: file === 'bgm' ? 0.28 : file === 'spin' ? 0.35 : 0.7,
        preload: true,
        html5: false,
        onload: done,
        onloaderror: () => {
          // retry shared only
          const shared = new Howl({
            src: [fallback],
            loop,
            volume: file === 'bgm' ? 0.28 : 0.7,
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
  }, [slotId])

  useEffect(() => {
    const bank = bankRef.current
    const v = effectiveVol()
    Object.entries(bank).forEach(([key, howl]) => {
      if (!howl) return
      const base = key === 'bgm' ? 0.28 : key === 'spin' ? 0.35 : 0.7
      howl.volume(base * (v <= 0 ? 0 : volumeRef.current))
      howl.mute(mutedRef.current || !enabledRef.current)
    })
  }, [muted, volume, enabled, ready, effectiveVol])

  // BGM autoplay on ready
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
      // autoplay may require gesture — retry on first click via playClick
    }
  }, [ready, enabled, muted, slotId])

  const play = useCallback((file: SlotAudioFile) => {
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

  const stop = useCallback((file: SlotAudioFile) => {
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
    // unlock BGM after gesture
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
  }
}
