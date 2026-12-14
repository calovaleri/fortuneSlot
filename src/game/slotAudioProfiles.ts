/** Profilo sonoro tematico per ciascuna Book-slot e minigioco */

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
  | 'country'
  | 'crystal'
  | 'plinko'
  | 'aviator'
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

export const MINIGAME_AUDIO_PROFILE: Record<string, SlotAudioProfile> = {
  'cristallo-del-destino': 'crystal',
  'caduta-doro': 'plinko',
  'strada-del-gallo': 'country',
  'ali-doro': 'aviator',
}

/**
 * File audio per slot (e minigiochi).
 * special = signature sound (scatter / free spins / feature).
 * Path .wav generati; sostituibili con .mp3 reali omonimi.
 */
export const GAME_AUDIO_FILES = [
  'bgm',
  'special',
  'spin',
  'reel-stop',
  'win-small',
  'win-big',
  'win-mega',
  'click',
  'game-over',
] as const

export type GameAudioFile = (typeof GAME_AUDIO_FILES)[number]

/** @deprecated use GAME_AUDIO_FILES */
export const SLOT_AUDIO_FILES = GAME_AUDIO_FILES
export type SlotAudioFile = GameAudioFile

/**
 * pathKey:
 * - `book-of-toro` → /audio/slots/book-of-toro/
 * - `minigames/strada-del-gallo` → /audio/minigames/strada-del-gallo/
 */
export function gameAudioUrl(pathKey: string, file: GameAudioFile): string {
  if (pathKey.startsWith('minigames/')) {
    return `/audio/${pathKey}/${file}.wav`
  }
  return `/audio/slots/${pathKey}/${file}.wav`
}

export function sharedGameAudioUrl(pathKey: string, file: GameAudioFile): string {
  if (pathKey.startsWith('minigames/')) {
    return `/audio/minigames/_shared/${file}.wav`
  }
  return `/audio/slots/_shared/${file}.wav`
}

export function slotAudioUrl(slotId: string, file: GameAudioFile): string {
  return gameAudioUrl(slotId, file)
}

export function sharedAudioUrl(file: GameAudioFile): string {
  return `/audio/slots/_shared/${file}.wav`
}
