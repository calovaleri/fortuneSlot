import { GameCoverCard } from '../games/GameCoverCard'
import { catalogIdForMini, getCatalogGame } from '../../game/catalog'
import { useGameLibrary } from '../../hooks/useGameLibrary'
import type { MiniGameMeta } from '../../data/minigames'

type GameCardProps = {
  game: MiniGameMeta
}

/** Compatibility wrapper — listing uses GameCoverCard. */
export function GameCard({ game }: GameCardProps) {
  const catalog = getCatalogGame(catalogIdForMini(game.id))
  const { isFavorite, toggleFavorite } = useGameLibrary()
  if (!catalog) return null
  return (
    <GameCoverCard
      game={catalog}
      favorite={isFavorite(catalog.id)}
      onToggleFavorite={toggleFavorite}
    />
  )
}
