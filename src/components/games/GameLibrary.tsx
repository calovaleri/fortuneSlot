import { Filter, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  CATALOG_GAMES,
  CATALOG_PROVIDERS,
  filterCatalog,
  getCatalogGame,
  type CatalogKind,
  type CatalogSort,
} from '../../game/catalog'
import { useGameLibrary } from '../../hooks/useGameLibrary'
import { GameCoverCard } from './GameCoverCard'
import './game-library.css'

type ViewTab = 'all' | 'favorites'

type GameLibraryProps = {
  /** Preselect category filter */
  defaultKind?: CatalogKind | 'all'
  title?: string
}

export function GameLibrary({ defaultKind = 'all', title }: GameLibraryProps) {
  const { favorites, recents, isFavorite, toggleFavorite } = useGameLibrary()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<CatalogKind | 'all'>(defaultKind)
  const [provider, setProvider] = useState<string | 'all'>('all')
  const [sort, setSort] = useState<CatalogSort>('popular')
  const [tab, setTab] = useState<ViewTab>('all')
  const [sheetOpen, setSheetOpen] = useState(false)

  useEffect(() => {
    setKind(defaultKind)
  }, [defaultKind])

  useEffect(() => {
    if (!sheetOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSheetOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [sheetOpen])

  const recentGames = useMemo(
    () => recents.map((id) => getCatalogGame(id)).filter(Boolean),
    [recents],
  )

  const filtered = useMemo(
    () =>
      filterCatalog({
        games: CATALOG_GAMES,
        query,
        kind,
        provider,
        sort,
        onlyIds: tab === 'favorites' ? favorites : null,
      }),
    [query, kind, provider, sort, tab, favorites],
  )

  const activeChips = [
    kind !== 'all'
      ? {
          key: 'kind',
          label: kind === 'slot' ? 'Slot' : 'Mini-Giochi',
          clear: () => setKind('all'),
        }
      : null,
    provider !== 'all'
      ? { key: 'provider', label: provider, clear: () => setProvider('all') }
      : null,
    sort !== 'popular'
      ? {
          key: 'sort',
          label: sort === 'new' ? 'Nuovi' : 'A-Z',
          clear: () => setSort('popular'),
        }
      : null,
    query.trim()
      ? { key: 'query', label: `“${query.trim()}”`, clear: () => setQuery('') }
      : null,
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[]

  const filterControls = (
    <>
      <div className="game-filters-row">
        <span>Categorie</span>
        {(
          [
            ['all', 'Tutti'],
            ['slot', 'Slot'],
            ['mini', 'Mini-Giochi'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`game-chip${kind === id ? ' is-active' : ''}`}
            onClick={() => setKind(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="game-filters-row">
        <span>Provider</span>
        <button
          type="button"
          className={`game-chip${provider === 'all' ? ' is-active' : ''}`}
          onClick={() => setProvider('all')}
        >
          Tutti
        </button>
        {CATALOG_PROVIDERS.map((name) => (
          <button
            key={name}
            type="button"
            className={`game-chip${provider === name ? ' is-active' : ''}`}
            onClick={() => setProvider(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="game-filters-row">
        <span>Ordine</span>
        {(
          [
            ['popular', 'Popolari'],
            ['new', 'Nuovi'],
            ['az', 'A-Z'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`game-chip${sort === id ? ' is-active' : ''}`}
            onClick={() => setSort(id)}
          >
            {label}
          </button>
        ))}
      </div>
    </>
  )

  return (
    <section className="game-library" aria-label={title ?? 'Elenco giochi'}>
      {title ? (
        <div className="game-rail-head">
          <h3>{title}</h3>
        </div>
      ) : null}

      {recentGames.length > 0 ? (
        <div className="game-rail">
          <div className="game-rail-head">
            <h3>Continua a giocare</h3>
            <span>{recentGames.length} recenti</span>
          </div>
          <div className="game-rail-track">
            {recentGames.map((game) =>
              game ? (
                <GameCoverCard
                  key={`recent-${game.id}`}
                  game={game}
                  favorite={isFavorite(game.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ) : null,
            )}
          </div>
        </div>
      ) : null}

      <div className="game-tabs" role="tablist" aria-label="Vista elenco">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'all'}
          className={tab === 'all' ? 'is-active' : undefined}
          onClick={() => setTab('all')}
        >
          Tutti
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'favorites'}
          className={tab === 'favorites' ? 'is-active' : undefined}
          onClick={() => setTab('favorites')}
        >
          Preferiti{favorites.length ? ` (${favorites.length})` : ''}
        </button>
      </div>

      <div className="game-filters">
        <div className="game-filters-desktop">
          <label className="game-library-search">
            <Search size={16} aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca un gioco…"
              aria-label="Cerca giochi"
            />
            {query ? (
              <button type="button" aria-label="Pulisci ricerca" onClick={() => setQuery('')}>
                <X size={14} />
              </button>
            ) : null}
          </label>
          {filterControls}
        </div>

        <div className="game-filters-mobile-bar">
          <label className="game-library-search">
            <Search size={16} aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca…"
              aria-label="Cerca giochi"
            />
          </label>
          <button type="button" className="game-filters-open" onClick={() => setSheetOpen(true)}>
            <Filter size={15} />
            Filtri
          </button>
        </div>

        {activeChips.length > 0 ? (
          <div className="game-active-chips" aria-label="Filtri attivi">
            {activeChips.map((chip) => (
              <button key={chip.key} type="button" className="game-chip is-active" onClick={chip.clear}>
                {chip.label}
                <span className="game-chip-remove" aria-hidden>
                  ×
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="game-empty">
          <strong>Nessun gioco trovato</strong>
          <p>
            Prova con un altro termine, oppure togli un filtro. Suggerimenti: Toro, Giungla, Gallo,
            Promo.
          </p>
        </div>
      ) : (
        <div className="game-grid">
          {filtered.map((game) => (
            <GameCoverCard
              key={game.id}
              game={game}
              favorite={isFavorite(game.id)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}

      {typeof document !== 'undefined'
        ? createPortal(
            <>
              <div
                className={`game-sheet-backdrop${sheetOpen ? ' is-open' : ''}`}
                onClick={() => setSheetOpen(false)}
                aria-hidden={!sheetOpen}
              />
              <div
                className={`game-sheet${sheetOpen ? ' is-open' : ''}`}
                role="dialog"
                aria-modal="true"
                aria-label="Filtri giochi"
                aria-hidden={!sheetOpen}
              >
                <div className="game-sheet-head">
                  <h3>Filtri</h3>
                  <button
                    type="button"
                    aria-label="Chiudi filtri"
                    onClick={() => setSheetOpen(false)}
                  >
                    <X size={16} />
                  </button>
                </div>
                {filterControls}
              </div>
            </>,
            document.body,
          )
        : null}
    </section>
  )
}
