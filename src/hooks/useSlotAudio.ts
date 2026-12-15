import { useCallback, useEffect, useRef, useState } from 'react'
import {
  disposeReelAudio,
  getReelAudioContext,
  playReelStopSound,
  startSpinLoop,
  stopSpinLoop,
} from '../game/reelAudio'
import { playCoinDrop } from '../game/sounds'

/**
 * Audio slot: solo rulli (spin loop + stop) e monete in vincita.
 * BGM / fanfare / click restano no-op.
 */
export function useSlotAudio(slotId: string, enabled = true) {
  const [ready, setReady] = useState(false)
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const enabledRef = useRef(enabled && !muted)
  enabledRef.current = enabled && !muted && volume > 0.01

  useEffect(() => {
    setReady(true)
    return () => {
      disposeReelAudio()
    }
  }, [slotId])

  const ensureCtx = useCallback(() => {
    getReelAudioContext()
  }, [])

  useEffect(() => {
    enabledRef.current = enabled && !muted && volume > 0.01
    if (!enabledRef.current) stopSpinLoop(0.05)
  }, [enabled, muted, volume])

  const playSpinLoop = useCallback(() => {
    if (!enabledRef.current) return
    ensureCtx()
    startSpinLoop(true)
  }, [ensureCtx])

  const stopSpin = useCallback(() => {
    stopSpinLoop(0.08)
  }, [])

  const playReelStop = useCallback(
    (reelIndex = 0) => {
      if (!enabledRef.current) return
      ensureCtx()
      playReelStopSound(true, reelIndex)
    },
    [ensureCtx],
  )

  const playWinSmall = useCallback(() => {
    if (!enabledRef.current) return
    ensureCtx()
    playCoinDrop(true, 700)
  }, [ensureCtx])

  const playWinBig = useCallback(() => {
    if (!enabledRef.current) return
    ensureCtx()
    playCoinDrop(true, 1100)
  }, [ensureCtx])

  const noop = useCallback(() => undefined, [])

  return {
    ready,
    muted,
    volume,
    setMuted,
    setVolume,
    toggleMute: () => setMuted((m) => !m),
    playSpinLoop,
    stopSpinLoop: stopSpin,
    /** alias legacy */
    playSpin: playSpinLoop,
    stopSpin,
    playReelStop,
    playWinSmall,
    playWinBig,
    playWinMega: playWinBig,
    playClick: noop,
    playBgm: noop,
    playSpecial: noop,
    playGameOver: noop,
  }
}
