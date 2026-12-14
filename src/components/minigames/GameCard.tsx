import { Link } from 'react-router-dom'
import type { MiniGameMeta } from '../../data/minigames'

type GameCardProps = {
  game: MiniGameMeta
}

export function GameCard({ game }: GameCardProps) {
  return (
    <article className="mg-card">
      <div className="mg-card-media">
        <img src={game.cover} alt="" loading="lazy" />
        <span className={`mg-card-badge badge-${game.badge.toLowerCase()}`} aria-label={game.badge}>
          {game.badge === 'HOT' ? '★ HOT' : '✦ NUOVO'}
        </span>
        <div className="mg-card-shade" />
      </div>
      <div className="mg-card-body">
        <h2>{game.title}</h2>
        <p title={game.blurb}>{game.blurb}</p>
        <Link to={`/mini-giochi/${game.id}`} className="mg-card-cta">
          Gioca
        </Link>
      </div>
    </article>
  )
}
