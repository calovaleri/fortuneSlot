import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { CatalogGame } from '../../game/catalog'
import { GameThumb, miniIdFromCatalogId } from '../minigames/thumbs'
import './game-library.css'

type GameCoverCardProps = {
  game: CatalogGame
  favorite: boolean
  onToggleFavorite: (id: string) => void
}

export function GameCoverCard({ game, favorite, onToggleFavorite }: GameCoverCardProps) {
  const miniThumbId = game.kind === 'mini' ? miniIdFromCatalogId(game.id) : null

  return (
    <Link to={game.to} className="game-cover-card">
      <div className="game-cover-media">
        {miniThumbId ? (
          <GameThumb id={miniThumbId} />
        ) : (
          <img src={game.image} alt="" loading="lazy" decoding="async" />
        )}
        <div className="game-cover-shade" />
        {game.badge ? <span className="game-cover-badge">{game.badge}</span> : null}
        <button
          type="button"
          className={`game-cover-fav${favorite ? ' is-on' : ''}`}
          aria-label={favorite ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}
          aria-pressed={favorite}
          onPointerDown={(event) => {
            event.preventDefault()
            event.stopPropagation()
          }}
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onToggleFavorite(game.id)
          }}
        >
          <Heart size={15} fill={favorite ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="game-cover-body">
        <h2>{game.title}</h2>
        <span className="game-cover-play">Gioca</span>
      </div>
    </Link>
  )
}
