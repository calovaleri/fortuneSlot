/**
 * Audio slot disabilitato: API stabile no-op per SlotMachine.
 */
export function useSlotAudio(_slotId: string, _enabled = true) {
  const noop = () => undefined
  return {
    ready: true,
    muted: true,
    volume: 0,
    setMuted: noop as (value: boolean | ((prev: boolean) => boolean)) => void,
    setVolume: noop as (value: number) => void,
    toggleMute: noop,
    playClick: noop,
    playBgm: noop,
    playSpecial: noop,
    playSpin: noop,
    stopSpin: noop,
    playReelStop: noop,
    playWinSmall: noop,
    playWinBig: noop,
    playWinMega: noop,
    playGameOver: noop,
  }
}
