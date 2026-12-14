import { useGameAudio } from './useGameAudio'

/**
 * Audio dedicato per slot: BGM lunga tematica + signature `special`
 * (scatter / free spins / feature). Path: /audio/slots/[slotId]/
 */
export function useSlotAudio(slotId: string, enabled = true) {
  return useGameAudio(slotId, enabled)
}
