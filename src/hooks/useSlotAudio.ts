import { useGameAudio } from './useGameAudio'

/** Wrapper slot: stessa API, path sotto /audio/slots/[slotId] */
export function useSlotAudio(slotId: string, enabled = true) {
  return useGameAudio(slotId, enabled)
}
