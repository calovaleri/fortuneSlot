/**
 * Spettacoli vincita per tema × soglia.
 * Usato dalla stessa SlotMachine di Fortune Hall e Demo Hall:
 * ogni slot/gioco futuro aggiunto a SLOT_THEMES eredita automaticamente
 * motivo + soglie se mappato (fallback generico altrimenti).
 */

export type WinTier = 5 | 10 | 20 | 50 | 100 | 200

export const WIN_TIERS: WinTier[] = [5, 10, 20, 50, 100, 200]

export function resolveWinTier(amount: number): WinTier[] {
  return WIN_TIERS.filter((tier) => amount >= tier)
}

export function topWinTier(amount: number): WinTier | null {
  const hit = resolveWinTier(amount)
  return hit.length ? hit[hit.length - 1] : null
}

export type ThemeMotif = {
  id: string
  label: string
  particle: string
  hero: string
  accent: string
}

/** Motivo 3D unico per ogni mondo — fallback se manca */
export const THEME_MOTIFS: Record<string, ThemeMotif> = {
  'book-of-toro': { id: 'toro', label: 'Carica d’Oro', particle: 'horn', hero: 'bull', accent: '#e2a43a' },
  'book-of-jungle': { id: 'jungle', label: 'Urlo Verde', particle: 'leaf', hero: 'idol', accent: '#6bcf6b' },
  'book-of-pharaoh': { id: 'pharaoh', label: 'Sole di Ra', particle: 'scarab', hero: 'sun', accent: '#d4a017' },
  'book-of-vikings': { id: 'vikings', label: 'Rune Gelide', particle: 'rune', hero: 'axe', accent: '#8eb6d9' },
  'book-of-west': { id: 'west', label: 'Duello Rosso', particle: 'star', hero: 'badge', accent: '#e09a3e' },
  'book-of-ocean': { id: 'ocean', label: 'Marea Blu', particle: 'bubble', hero: 'trident', accent: '#3ec6d4' },
  'book-of-circus': { id: 'circus', label: 'Fanfara', particle: 'ticket', hero: 'ring', accent: '#ff5c5c' },
  'book-of-sakura': { id: 'sakura', label: 'Petali', particle: 'petal', hero: 'blade', accent: '#f0a0c0' },
  'book-of-mines': { id: 'mines', label: 'Scintilla', particle: 'gem', hero: 'pick', accent: '#e2b84a' },
  'book-of-vegas': { id: 'vegas', label: 'Neon Jack', particle: 'chip', hero: 'seven', accent: '#2ee6a6' },
  'book-of-forest': { id: 'forest', label: 'Luna Maga', particle: 'spark', hero: 'moon', accent: '#9b7ede' },
  'book-of-olympus': { id: 'olympus', label: 'Fulmine', particle: 'bolt', hero: 'cloud', accent: '#f0c75e' },
  'book-of-cosmos': { id: 'cosmos', label: 'Nebula', particle: 'star', hero: 'planet', accent: '#7eb6ff' },
  'book-of-pirates': { id: 'pirates', label: 'Bottino', particle: 'coin', hero: 'skull', accent: '#c45c2a' },
  'book-of-ice': { id: 'ice', label: 'Aurora', particle: 'flake', hero: 'crown', accent: '#9fd8ff' },
  'book-of-dragon': { id: 'dragon', label: 'Fiamma', particle: 'ember', hero: 'dragon', accent: '#ff3b3b' },
  'book-of-wolves': { id: 'wolves', label: 'Branco', particle: 'claw', hero: 'moon', accent: '#b8c5d6' },
  'book-of-copper': { id: 'copper', label: 'Ingranaggio', particle: 'gear', hero: 'valve', accent: '#c47a3a' },
  'book-of-mirage': { id: 'mirage', label: 'Laguna', particle: 'drop', hero: 'sun', accent: '#2ec4b6' },
  'book-of-cathedral': { id: 'cathedral', label: 'Vetrata', particle: 'shard', hero: 'bell', accent: '#c9b8ff' },
  'book-of-mars': { id: 'mars', label: 'Polvere Rossa', particle: 'rock', hero: 'rover', accent: '#e85d4c' },
  'book-of-spice': { id: 'spice', label: 'Zafferano', particle: 'spice', hero: 'jar', accent: '#e09a3a' },
  'book-of-mirrors': { id: 'mirrors', label: 'Riflesso', particle: 'prism', hero: 'mask', accent: '#a0c4ff' },
  'book-of-station': { id: 'station', label: 'Binario', particle: 'steam', hero: 'train', accent: '#d4a373' },
  'book-of-jade': { id: 'jade', label: 'Sigillo', particle: 'jade', hero: 'phoenix', accent: '#3d9b7a' },
}

export function getMotif(themeId: string): ThemeMotif {
  if (THEME_MOTIFS[themeId]) return THEME_MOTIFS[themeId]
  // Slot/giochi futuri senza mappa dedicata: motivo generato dall'id
  const short = themeId.replace(/^book-of-/, '') || 'luck'
  return {
    id: short,
    label: `Aura ${short}`,
    particle: 'star',
    hero: 'coin',
    accent: '#e2b84a',
  }
}

/** Registra (o aggiorna) il motivo 3D di una nuova slot — vale per sito + Demo */
export function registerThemeMotif(themeId: string, motif: ThemeMotif) {
  THEME_MOTIFS[themeId] = motif
}

export function tierTitle(tier: WinTier): string {
  switch (tier) {
    case 5:
      return 'Scintilla'
    case 10:
      return 'Fiamma'
    case 20:
      return 'Bagliore'
    case 50:
      return 'Tempesta'
    case 100:
      return 'Leggenda'
    case 200:
      return 'Mito'
  }
}

/** Variante randomica stabile per spin (0..2) */
export function pickSpectacleVariant(themeId: string, tier: WinTier, salt: number): number {
  const n = themeId.length * 17 + tier * 31 + Math.floor(salt * 1000)
  return Math.abs(n) % 3
}
