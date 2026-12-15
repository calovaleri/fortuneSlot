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
    // Warm-up contesto + buffer rosa
    const ac = getReelAudioContext()
    if (ac) setReady(true)
    return () => {
      disposeReelAudio()
    }
  }, [slotId])

  useEffect(() => {
    enabledRef.current = enabled && !muted && volume > 0.01
    if (!enabledRef.current) stopSpinLoop(0.05)
  }, [enabled, muted, volume])

  const playSpinLoop = useCallback(() => {
    startSpinLoop(enabledRef.current)
  }, [])

  const stopSpin = useCallback(() => {
    stopSpinLoop(0.08)
  }, [])

  const playReelStop = useCallback((reelIndex = 0) => {
    playReelStopSound(enabledRef.current, reelIndex)
  }, [])

  const playWinSmall = useCallback(() => {
    if (enabledRef.current) playCoinDrop(true, 700)
  }, [])

  const playWinBig = useCallback(() => {
    if (enabledRef.current) playCoinDrop(true, 1100)
  }, [])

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
