import { MINI_GAMES } from '../data/minigames'
import { ENV_ART } from './letterStyles'
import { SLOT_THEMES } from './themes'

export type CatalogKind = 'slot' | 'mini'
export type CatalogBadge = 'HOT' | 'NUOVO' | null
export type CatalogSort = 'popular' | 'new' | 'az'

export type CatalogGame = {
  id: string
  title: string
  blurb: string
  kind: CatalogKind
  to: string
  image: string
  badge: CatalogBadge
  provider: string
  /** Higher = more popular for default sort */
  popularity: number
  /** Index used for “nuovi” (higher = newer) */
  novelty: number
}

function slotBadge(index: number, total: number): CatalogBadge {
  if (index < 3) return 'HOT'
  if (index >= total - 10) return 'NUOVO'
  return null
}

export const CATALOG_GAMES: CatalogGame[] = [
  ...SLOT_THEMES.map((theme, index) => ({
    id: theme.id,
    title: theme.name,
    blurb: theme.tagline,
    kind: 'slot' as const,
    to: `/slot/${theme.id}`,
    image: ENV_ART[theme.id] ?? '/hero/temple-hall.jpg',
    badge: slotBadge(index, SLOT_THEMES.length),
    provider: 'Fortune Hall',
    popularity: SLOT_THEMES.length - index + (index < 3 ? 40 : 0),
    novelty: index,
  })),
  ...MINI_GAMES.map((game, index) => ({
    id: `mini:${game.id}`,
    title: game.title,
    blurb: game.blurb,
    kind: 'mini' as const,
    to: `/mini-giochi/${game.id}`,
    image: game.cover,
    badge: game.badge,
    provider: 'Mini Lab',
    popularity: 80 - index * 5 + (game.badge === 'HOT' ? 30 : 10),
    novelty: 1000 + index,
  })),
]

export const CATALOG_PROVIDERS = Array.from(
  new Set(CATALOG_GAMES.map((g) => g.provider)),
).sort((a, b) => a.localeCompare(b, 'it'))

export function getCatalogGame(id: string): CatalogGame | undefined {
  return CATALOG_GAMES.find((g) => g.id === id)
}

export function catalogIdForSlot(slotId: string): string {
  return slotId
}

export function catalogIdForMini(gameId: string): string {
  return `mini:${gameId}`
}

export function filterCatalog(options: {
  games?: CatalogGame[]
  query?: string
  kind?: CatalogKind | 'all'
  provider?: string | 'all'
  sort?: CatalogSort
  onlyIds?: string[] | null
}): CatalogGame[] {
  const {
    games = CATALOG_GAMES,
    query = '',
    kind = 'all',
    provider = 'all',
    sort = 'popular',
    onlyIds = null,
  } = options
  const q = query.trim().toLowerCase()

  let list = games.filter((game) => {
    if (onlyIds && !onlyIds.includes(game.id)) return false
    if (kind !== 'all' && game.kind !== kind) return false
    if (provider !== 'all' && game.provider !== provider) return false
    if (!q) return true
    return (
      game.title.toLowerCase().includes(q) ||
      game.blurb.toLowerCase().includes(q) ||
      game.provider.toLowerCase().includes(q)
    )
  })

  list = [...list].sort((a, b) => {
    if (sort === 'az') return a.title.localeCompare(b.title, 'it')
    if (sort === 'new') return b.novelty - a.novelty
    // popular
    const hot = Number(b.badge === 'HOT') - Number(a.badge === 'HOT')
    if (hot !== 0) return hot
    return b.popularity - a.popularity
  })

  return list
}
