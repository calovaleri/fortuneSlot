import { Filter, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  CATALOG_GAMES,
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
  defaultKind?: CatalogKind | 'all'
  title?: string
}

type FilterState = {
  kind: CatalogKind | 'all'
  provider: string | 'all'
  sort: CatalogSort
}

export function GameLibrary({ defaultKind = 'all', title }: GameLibraryProps) {
  const { favorites, recents, isFavorite, toggleFavorite } = useGameLibrary()
  const lockedKind = defaultKind === 'slot' || defaultKind === 'mini' ? defaultKind : null
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<ViewTab>('all')
  const [panelOpen, setPanelOpen] = useState(false)
  const [applied, setApplied] = useState<FilterState>({
    kind: defaultKind,
    provider: 'all',
    sort: 'popular',
  })
  const [draft, setDraft] = useState<FilterState>(applied)

  useEffect(() => {
    const next = { kind: defaultKind, provider: 'all' as const, sort: 'popular' as const }
    setApplied(next)
    setDraft(next)
  }, [defaultKind])

  useEffect(() => {
    if (!panelOpen) return
    setDraft(applied)
    document.documentElement.classList.add('scroll-lock')
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPanelOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.classList.remove('scroll-lock')
      document.removeEventListener('keydown', onKey)
    }
  }, [panelOpen, applied])

  const scopedGames = useMemo(
    () =>
      lockedKind
        ? CATALOG_GAMES.filter((game) => game.kind === lockedKind)
        : CATALOG_GAMES,
    [lockedKind],
  )

  const providers = useMemo(
    () =>
      Array.from(new Set(scopedGames.map((game) => game.provider))).sort((a, b) =>
        a.localeCompare(b, 'it'),
      ),
    [scopedGames],
  )

  const recentGames = useMemo(
    () =>
      recents
        .map((id) => getCatalogGame(id))
        .filter((game): game is NonNullable<typeof game> => Boolean(game))
        .filter((game) => (lockedKind ? game.kind === lockedKind : true))
        .slice(0, 3),
    [recents, lockedKind],
  )

  const filtered = useMemo(
    () =>
      filterCatalog({
        games: scopedGames,
        query,
        kind: lockedKind ?? applied.kind,
        provider: applied.provider,
        sort: applied.sort,
        onlyIds: tab === 'favorites' ? favorites : null,
      }),
    [scopedGames, query, lockedKind, applied, tab, favorites],
  )

  const activeFilterCount =
    Number(!lockedKind && applied.kind !== 'all' && applied.kind !== defaultKind) +
    Number(applied.provider !== 'all') +
    Number(applied.sort !== 'popular')

  const applyFilters = () => {
    setApplied(lockedKind ? { ...draft, kind: lockedKind } : draft)
    setPanelOpen(false)
  }

  const resetFilters = () => {
    const next: FilterState = { kind: defaultKind, provider: 'all', sort: 'popular' }
    setDraft(next)
    setApplied(next)
    setPanelOpen(false)
  }

  const filterPanel = (
    <div className="game-filter-panel">
      {!lockedKind ? (
        <div className="game-filter-section">
          <h4>Categorie</h4>
          <div className="game-filters-row">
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
                className={`game-chip${draft.kind === id ? ' is-active' : ''}`}
                onClick={() => setDraft((d) => ({ ...d, kind: id }))}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="game-filter-section">
        <h4>Provider</h4>
        <div className="game-filters-row">
          <button
            type="button"
            className={`game-chip${draft.provider === 'all' ? ' is-active' : ''}`}
            onClick={() => setDraft((d) => ({ ...d, provider: 'all' }))}
          >
            Tutti
          </button>
          {providers.map((name) => (
            <button
              key={name}
              type="button"
              className={`game-chip${draft.provider === name ? ' is-active' : ''}`}
              onClick={() => setDraft((d) => ({ ...d, provider: name }))}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="game-filter-section">
        <h4>Ordine</h4>
        <div className="game-filters-row">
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
              className={`game-chip${draft.sort === id ? ' is-active' : ''}`}
              onClick={() => setDraft((d) => ({ ...d, sort: id }))}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="game-filter-actions">
        <button type="button" className="game-filter-reset" onClick={resetFilters}>
          Reimposta
        </button>
        <button type="button" className="game-filter-apply" onClick={applyFilters}>
          Applica
        </button>
      </div>
    </div>
  )

  return (
    <section className="game-library" aria-label={title ?? 'Elenco giochi'}>
      {title ? <h2 className="game-library-title">{title}</h2> : null}

      <div className="game-toolbar">
        <label className="game-library-search">
          <Search size={18} aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca un gioco..."
            aria-label="Cerca un gioco"
          />
          {query ? (
            <button type="button" aria-label="Pulisci ricerca" onClick={() => setQuery('')}>
              <X size={16} />
            </button>
          ) : null}
        </label>

        <button
          type="button"
          className={`game-filters-open${activeFilterCount ? ' has-active' : ''}`}
          onClick={() => setPanelOpen(true)}
        >
          <Filter size={16} />
          Filtri
          {activeFilterCount ? <sup>{activeFilterCount}</sup> : null}
        </button>
      </div>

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
          Preferiti{favorites.length ? ` · ${favorites.length}` : ''}
        </button>
      </div>

      {recentGames.length > 0 ? (
        <div className="game-rail">
          <div className="game-rail-head">
            <h3>Continua a giocare</h3>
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

      {filtered.length === 0 ? (
        <div className="game-empty">
          <strong>Nessun gioco trovato</strong>
          <p>Prova con un altro termine. Suggerimenti: Toro, Giungla, Gallo.</p>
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
                className={`game-sheet-backdrop${panelOpen ? ' is-open' : ''}`}
                onClick={() => setPanelOpen(false)}
                aria-hidden={!panelOpen}
              />
              <div
                className={`game-filter-drawer${panelOpen ? ' is-open' : ''}`}
                role="dialog"
                aria-modal="true"
                aria-label="Filtri giochi"
                aria-hidden={!panelOpen}
              >
                <div className="game-sheet-head">
                  <h3>Filtri</h3>
                  <button
                    type="button"
                    aria-label="Chiudi filtri"
                    onClick={() => setPanelOpen(false)}
                  >
                    <X size={16} />
                  </button>
                </div>
                {filterPanel}
              </div>
            </>,
            document.body,
          )
        : null}
    </section>
  )
}
