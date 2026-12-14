import { useCallback, useEffect, useRef, useState } from 'react'
import {
  generateSlotSfx,
  generateSpecialSound,
  generateThemeMusic,
  slotIdToTheme,
} from '../utils/audioGenerator'

const MUTE_KEY = 'fortune-slot-audio-mute-v1'
const VOL_KEY = 'fortune-slot-audio-volume-v1'
const BGM_BASE = 0.3
const SPIN_BASE = 0.22
const FX_BASE = 0.7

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

type Bank = {
  bgm?: AudioBuffer
  special?: AudioBuffer
  spin?: AudioBuffer
  'reel-stop'?: AudioBuffer
  'win-small'?: AudioBuffer
  'win-big'?: AudioBuffer
  'win-mega'?: AudioBuffer
  click?: AudioBuffer
  'game-over'?: AudioBuffer
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  return new AC()
}

/**
 * Audio slot generato via Web Audio (multi-traccia tematico).
 * API stabile per SlotMachine: playSpecial / playSpin / wins / mute.
 */
export function useSlotAudio(slotId: string, enabled = true) {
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

  const ctxRef = useRef<AudioContext | null>(null)
  const masterRef = useRef<GainNode | null>(null)
  const bgmGainRef = useRef<GainNode | null>(null)
  const fxGainRef = useRef<GainNode | null>(null)
  const bankRef = useRef<Bank>({})
  const bgmSourceRef = useRef<AudioBufferSourceNode | null>(null)
  const spinSourceRef = useRef<AudioBufferSourceNode | null>(null)
  const oneshotsRef = useRef<AudioBufferSourceNode[]>([])

  const applyGains = useCallback(() => {
    const master = masterRef.current
    const bgmG = bgmGainRef.current
    const fxG = fxGainRef.current
    if (!master || !bgmG || !fxG) return
    const dead = mutedRef.current || !enabledRef.current
    const user = volumeRef.current
    master.gain.value = dead ? 0 : 1
    const tension = tensionRef.current ? 0.72 : 1
    bgmG.gain.value = dead ? 0 : BGM_BASE * user * tension
    fxG.gain.value = dead ? 0 : user
  }, [])

  const stopNode = (node: AudioBufferSourceNode | null) => {
    if (!node) return
    try {
      node.onended = null
      node.stop()
      node.disconnect()
    } catch {
      // ignore
    }
  }

  const stopAll = useCallback(() => {
    stopNode(bgmSourceRef.current)
    bgmSourceRef.current = null
    stopNode(spinSourceRef.current)
    spinSourceRef.current = null
    oneshotsRef.current.forEach((n) => stopNode(n))
    oneshotsRef.current = []
  }, [])

  useEffect(() => {
    let cancelled = false
    const theme = slotIdToTheme(slotId)
    const ctx = getAudioContext()
    if (!ctx) {
      setReady(false)
      return undefined
    }
    ctxRef.current = ctx
    const master = ctx.createGain()
    const bgmG = ctx.createGain()
    const fxG = ctx.createGain()
    bgmG.connect(master)
    fxG.connect(master)
    master.connect(ctx.destination)
    masterRef.current = master
    bgmGainRef.current = bgmG
    fxGainRef.current = fxG
    applyGains()

    ;(async () => {
      try {
        const [bgm, special, spin, reelStop, winSmall, winBig, winMega, click, gameOver] =
          await Promise.all([
            generateThemeMusic(theme, { seed: slotId.length % 4 }),
            generateSpecialSound(theme),
            generateSlotSfx(theme, 'spin'),
            generateSlotSfx(theme, 'reel-stop'),
            generateSlotSfx(theme, 'win-small'),
            generateSlotSfx(theme, 'win-big'),
            generateSlotSfx(theme, 'win-mega'),
            generateSlotSfx(theme, 'click'),
            generateSlotSfx(theme, 'game-over'),
          ])
        if (cancelled) return
        bankRef.current = {
          bgm,
          special,
          spin,
          'reel-stop': reelStop,
          'win-small': winSmall,
          'win-big': winBig,
          'win-mega': winMega,
          click,
          'game-over': gameOver,
        }
        setReady(true)
      } catch {
        if (!cancelled) setReady(false)
      }
    })()

    return () => {
      cancelled = true
      stopAll()
      try {
        master.disconnect()
        bgmG.disconnect()
        fxG.disconnect()
        void ctx.close()
      } catch {
        // ignore
      }
      ctxRef.current = null
      masterRef.current = null
      bgmGainRef.current = null
      fxGainRef.current = null
      bankRef.current = {}
      setReady(false)
    }
  }, [slotId, applyGains, stopAll])

  useEffect(() => {
    applyGains()
  }, [muted, volume, enabled, ready, applyGains])

  const ensureRunning = useCallback(async () => {
    const ctx = ctxRef.current
    if (!ctx) return null
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume()
      } catch {
        // ignore
      }
    }
    return ctx
  }, [])

  const startBgm = useCallback(async () => {
    if (!enabledRef.current || mutedRef.current) return
    const ctx = await ensureRunning()
    const buf = bankRef.current.bgm
    const dest = bgmGainRef.current
    if (!ctx || !buf || !dest) return
    if (bgmSourceRef.current) return
    const src = ctx.createBufferSource()
    src.buffer = buf
    src.loop = true
    src.connect(dest)
    try {
      dest.gain.value = 0
      src.start(0)
      bgmSourceRef.current = src
      const target = BGM_BASE * volumeRef.current * (tensionRef.current ? 0.72 : 1)
      dest.gain.linearRampToValueAtTime(target, ctx.currentTime + 0.55)
    } catch {
      // ignore
    }
  }, [ensureRunning])

  useEffect(() => {
    if (!ready) return
    if (!enabled || muted) {
      const ctx = ctxRef.current
      const bgmG = bgmGainRef.current
      if (ctx && bgmG) {
        bgmG.gain.cancelScheduledValues(ctx.currentTime)
        bgmG.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.25)
      }
      return
    }
    void startBgm()
  }, [ready, enabled, muted, startBgm, slotId])

  const playBuffer = useCallback(
    async (key: keyof Bank, opts?: { loop?: boolean; bus?: 'bgm' | 'fx'; gain?: number }) => {
      if (!enabledRef.current || mutedRef.current) return
      const ctx = await ensureRunning()
      const buf = bankRef.current[key]
      const bus = opts?.bus === 'bgm' ? bgmGainRef.current : fxGainRef.current
      if (!ctx || !buf || !bus) return
      const src = ctx.createBufferSource()
      src.buffer = buf
      src.loop = Boolean(opts?.loop)
      const g = ctx.createGain()
      g.gain.value = opts?.gain ?? FX_BASE
      src.connect(g)
      g.connect(bus)
      try {
        src.start(0)
        if (opts?.loop) return src
        oneshotsRef.current.push(src)
        src.onended = () => {
          oneshotsRef.current = oneshotsRef.current.filter((n) => n !== src)
          try {
            src.disconnect()
            g.disconnect()
          } catch {
            // ignore
          }
        }
      } catch {
        // ignore
      }
      return src
    },
    [ensureRunning],
  )

  const playClick = useCallback(() => {
    void playBuffer('click', { gain: 0.55 })
    void startBgm()
  }, [playBuffer, startBgm])

  const playBgm = useCallback(() => {
    void startBgm()
  }, [startBgm])

  const playSpecial = useCallback(() => {
    void playBuffer('special', { gain: 0.85 })
  }, [playBuffer])

  const playSpin = useCallback(() => {
    tensionRef.current = true
    const ctx = ctxRef.current
    const bgmG = bgmGainRef.current
    if (ctx && bgmG && !mutedRef.current && enabledRef.current) {
      const dipped = BGM_BASE * volumeRef.current * 0.72
      bgmG.gain.cancelScheduledValues(ctx.currentTime)
      bgmG.gain.linearRampToValueAtTime(dipped, ctx.currentTime + 0.35)
    }
    void (async () => {
      stopNode(spinSourceRef.current)
      spinSourceRef.current = null
      const src = await playBuffer('spin', { loop: true, gain: SPIN_BASE })
      if (src) spinSourceRef.current = src
    })()
  }, [playBuffer])

  const stopSpin = useCallback(() => {
    tensionRef.current = false
    stopNode(spinSourceRef.current)
    spinSourceRef.current = null
    const ctx = ctxRef.current
    const bgmG = bgmGainRef.current
    if (ctx && bgmG && !mutedRef.current && enabledRef.current) {
      const target = BGM_BASE * volumeRef.current
      bgmG.gain.cancelScheduledValues(ctx.currentTime)
      bgmG.gain.linearRampToValueAtTime(target, ctx.currentTime + 0.45)
    } else {
      applyGains()
    }
  }, [applyGains])

  const playReelStop = useCallback(() => {
    void playBuffer('reel-stop', { gain: 0.65 })
  }, [playBuffer])

  const playWinSmall = useCallback(() => {
    void playBuffer('win-small', { gain: 0.7 })
  }, [playBuffer])

  const playWinBig = useCallback(() => {
    void playBuffer('win-big', { gain: 0.78 })
  }, [playBuffer])

  const playWinMega = useCallback(() => {
    void playBuffer('win-mega', { gain: 0.85 })
  }, [playBuffer])

  const playGameOver = useCallback(() => {
    void playBuffer('game-over', { gain: 0.7 })
  }, [playBuffer])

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
    setMuted((m) => {
      const next = !m
      if (!next) {
        // Resume AudioContext on the mute-button gesture (autoplay policy).
        void ensureRunning().then(() => startBgm())
      }
      return next
    })
  }, [setMuted, ensureRunning, startBgm])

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
