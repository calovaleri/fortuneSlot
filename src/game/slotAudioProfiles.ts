/** Profilo sonoro tematico per ciascuna Book-slot */

export type SlotAudioProfile =
  | 'egypt'
  | 'jungle'
  | 'ocean'
  | 'nordic'
  | 'space'
  | 'western'
  | 'circus'
  | 'ember'
  | 'mystic'
  | 'neon'
  | 'default'

export const SLOT_AUDIO_PROFILE: Record<string, SlotAudioProfile> = {
  'book-of-toro': 'egypt',
  'book-of-pharaoh': 'egypt',
  'book-of-mines': 'egypt',
  'book-of-spice': 'egypt',
  'book-of-jungle': 'jungle',
  'book-of-forest': 'jungle',
  'book-of-jade': 'jungle',
  'book-of-sakura': 'mystic',
  'book-of-ocean': 'ocean',
  'book-of-pirates': 'ocean',
  'book-of-mirage': 'ocean',
  'book-of-vikings': 'nordic',
  'book-of-ice': 'nordic',
  'book-of-wolves': 'nordic',
  'book-of-cosmos': 'space',
  'book-of-mars': 'space',
  'book-of-mirrors': 'space',
  'book-of-vegas': 'neon',
  'book-of-west': 'western',
  'book-of-station': 'western',
  'book-of-copper': 'western',
  'book-of-circus': 'circus',
  'book-of-olympus': 'ember',
  'book-of-dragon': 'ember',
  'book-of-cathedral': 'mystic',
}

export const SLOT_AUDIO_FILES = [
  'bgm',
  'spin',
  'reel-stop',
  'win-small',
  'win-big',
  'win-mega',
  'click',
] as const

export type SlotAudioFile = (typeof SLOT_AUDIO_FILES)[number]

export function slotAudioUrl(slotId: string, file: SlotAudioFile): string {
  return `/audio/slots/${slotId}/${file}.wav`
}

export function sharedAudioUrl(file: SlotAudioFile): string {
  return `/audio/slots/_shared/${file}.wav`
}
