import { Search, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { searchCatalog, type SearchKind } from './searchCatalog'
import './site-chrome.css'

const FILTERS: { id: SearchKind | 'all'; label: string }[] = [
  { id: 'all', label: 'Tutti' },
  { id: 'slot', label: 'Slot' },
  { id: 'mini', label: 'Mini-Giochi' },
  { id: 'promo', label: 'Promo' },
]

type GlobalSearchProps = {
  compact?: boolean
}

export function GlobalSearch({ compact = false }: GlobalSearchProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<SearchKind | 'all'>('all')
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const results = useMemo(() => searchCatalog(query, filter), [query, filter])

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className={`global-search${compact ? ' is-compact' : ''}`} ref={rootRef}>
      <button
        type="button"
        className="global-search-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Cerca giochi"
        onClick={() => setOpen((v) => !v)}
      >
        <Search size={18} />
      </button>

      {open ? (
        <div id={panelId} className="global-search-panel" role="dialog" aria-label="Ricerca giochi">
          <div className="global-search-head">
            <Search size={16} aria-hidden />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca slot, mini-giochi, promo…"
              aria-label="Cerca per nome"
            />
            <button type="button" aria-label="Chiudi ricerca" onClick={() => setOpen(false)}>
              <X size={16} />
            </button>
          </div>

          <div className="global-search-filters" role="group" aria-label="Filtri rapidi">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={filter === f.id ? 'is-active' : undefined}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <ul className="global-search-results">
            {results.length === 0 ? (
              <li className="global-search-empty">Nessun risultato</li>
            ) : (
              results.map((item) => (
                <li key={item.id}>
                  <Link to={item.to} onClick={() => setOpen(false)}>
                    <img src={item.image} alt="" width={44} height={44} loading="lazy" />
                    <span>
                      <strong>{item.title}</strong>
                      <em>
                        {item.kind === 'slot'
                          ? 'Slot'
                          : item.kind === 'mini'
                            ? 'Mini-Gioco'
                            : 'Promo'}{' '}
                        · {item.blurb}
                      </em>
                    </span>
                  </Link>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
