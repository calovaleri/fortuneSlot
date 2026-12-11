import { Link } from 'react-router-dom'
import { useCredits } from '../context/CreditsContext'
import { SLOT_THEMES } from '../game/themes'

export function Lobby() {
  const { credits, resetCredits } = useCredits()

  return (
    <div className="relative mx-auto flex min-h-svh w-full max-w-6xl flex-col px-4 pb-10">
      <header className="rise-in pt-8 text-center sm:pt-12">
        <p className="mb-2 text-xs tracking-[0.35em] text-[var(--muted)] uppercase">
          Stile Book · 5×3 · 10 linee · free spins
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-black tracking-[0.12em] text-[var(--gold)] sm:text-6xl">
          FORTUNE HALL
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--cream)]/80 sm:text-base">
          Tutte le sale sono slot Book-style: Libro wild+scatter, free spins e simboli che si espandono. In evidenza{' '}
          <strong className="text-[var(--gold-soft)]">Book of Toro</strong>.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-sm">
          <span className="border border-[var(--gold)]/40 px-3 py-1.5 text-[var(--gold-soft)]">
            Crediti: <strong>{credits}</strong>
          </span>
          <button
            type="button"
            onClick={resetCredits}
            className="border border-[var(--panel-edge)] px-3 py-1.5 text-[var(--muted)] transition hover:border-[var(--gold)]/50 hover:text-[var(--cream)]"
          >
            Ripristina crediti
          </button>
        </div>
      </header>

      <section className="rise-in mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" style={{ animationDelay: '70ms' }}>
        {SLOT_THEMES.map((theme, index) => (
          <Link
            key={theme.id}
            to={`/slot/${theme.id}`}
            className={`game-card group relative overflow-hidden border p-4 transition duration-300 hover:-translate-y-1 ${index === 0 ? 'featured-card' : ''}`}
            style={{
              borderColor: `color-mix(in srgb, ${theme.accent} 50%, transparent)`,
              background: theme.backdrop,
              animationDelay: `${index * 35}ms`,
            }}
          >
            <div
              className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-40 blur-2xl transition group-hover:opacity-75"
              style={{ background: theme.accent }}
            />
            {index === 0 && (
              <span className="relative mb-2 inline-block border px-2 py-0.5 text-[10px] tracking-[0.2em] uppercase" style={{ borderColor: theme.accent, color: theme.accentSoft }}>
                In evidenza
              </span>
            )}
            <p className="relative text-[11px] tracking-[0.2em] uppercase" style={{ color: theme.accentSoft }}>
              Book {index + 1}/15
            </p>
            <h2
              className="relative mt-2 font-[family-name:var(--font-display)] text-xl tracking-[0.06em] sm:text-2xl"
              style={{ color: theme.accent }}
            >
              {theme.name}
            </h2>
            <p className="relative mt-2 text-sm text-[var(--cream)]/75">{theme.tagline}</p>
            <div className="relative mt-4 flex flex-wrap items-center gap-2" aria-hidden="true">
              {theme.id === 'book-of-toro' ? (
                <>
                  <img className="lobby-thumb" src="/symbols/toro/toro-book.jpg" alt="" />
                  <img className="lobby-thumb" src="/symbols/toro/toro-king.jpg" alt="" />
                  <img className="lobby-thumb" src="/symbols/toro/toro-charge.jpg" alt="" />
                  <img className="lobby-thumb" src="/symbols/toro/toro-leap.jpg" alt="" />
                </>
              ) : (
                <>
                  <span className="book-badge text-xl">📖</span>
                  {theme.symbols
                    .filter((s) => s.kind === 'theme')
                    .slice(0, 4)
                    .map((symbol) => (
                      <span key={symbol.id} className="text-xl">
                        {symbol.glyph}
                      </span>
                    ))}
                </>
              )}
            </div>
            <span
              className="relative mt-5 inline-flex border px-3 py-1.5 text-xs tracking-[0.16em] uppercase"
              style={{ borderColor: theme.accent, color: theme.accentSoft }}
            >
              Apri il libro
            </span>
          </Link>
        ))}
      </section>

      <footer className="mt-auto pt-10 text-center text-xs text-[var(--muted)]">
        Prototipo dimostrativo. Bonus virtuali non prelevabili.
      </footer>
    </div>
  )
}
