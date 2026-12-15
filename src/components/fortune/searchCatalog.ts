import { PROMO_OFFERS } from '../../context/HubContext'
import { MINI_GAMES } from '../../data/minigames'
import { ENV_ART } from '../../game/letterStyles'
import { SLOT_THEMES } from '../../game/themes'

export type SearchKind = 'slot' | 'mini' | 'promo'

export type SearchItem = {
  id: string
  title: string
  blurb: string
  kind: SearchKind
  to: string
  image: string
}

export const SEARCH_ITEMS: SearchItem[] = [
  ...SLOT_THEMES.map((theme) => ({
    id: theme.id,
    title: theme.name,
    blurb: theme.tagline,
    kind: 'slot' as const,
    to: `/slot/${theme.id}`,
    image: ENV_ART[theme.id] ?? '/hero/temple-hall.jpg',
  })),
  ...MINI_GAMES.map((game) => ({
    id: game.id,
    title: game.title,
    blurb: game.blurb,
    kind: 'mini' as const,
    to: `/mini-giochi/${game.id}`,
    image: game.cover,
  })),
  ...PROMO_OFFERS.map((promo) => ({
    id: `promo-${promo.id}`,
    title: promo.title,
    blurb: promo.blurb,
    kind: 'promo' as const,
    to: '/promozioni',
    image: '/hero/temple-hall.jpg',
  })),
]

export function searchCatalog(query: string, filter: SearchKind | 'all' = 'all'): SearchItem[] {
  const q = query.trim().toLowerCase()
  return SEARCH_ITEMS.filter((item) => {
    if (filter !== 'all' && item.kind !== filter) return false
    if (!q) return filter !== 'all'
    return (
      item.title.toLowerCase().includes(q) ||
      item.blurb.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q)
    )
  }).slice(0, 12)
}
