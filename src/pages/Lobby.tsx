import { Link } from 'react-router-dom'
import { useCredits } from '../context/CreditsContext'
import { SLOT_THEMES } from '../game/symbols'

const animationLabel: Record<string, string> = {
  blur: 'Blur spin',
  bounce: 'Bounce land',
  cascade: 'Cascade drop',
  flip: 'Flip 3D',
  neon: 'Neon pulse',
  orbit: 'Orbit zoom',
}

export function Lobby() {
  const { credits, resetCredits } = useCredits()

  return (
    <div className="relative mx-auto flex min-h-svh w-full max-w-5xl flex-col px-4 pb-10">
      <header className="rise-in pt-8 text-center sm:pt-12">
        <p className="mb-2 text-xs tracking-[0.35em] text-[var(--muted)] uppercase">
          Sala giochi demo · crediti virtuali
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-black tracking-[0.12em] text-[var(--gold)] sm:text-6xl">
          FORTUNE HALL
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[var(--cream)]/80 sm:text-base">
          Sei slot, sei stili di animazione. Scegli un tavolo e gira: niente depositi, niente soldi reali.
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

      <section className="rise-in mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" style={{ animationDelay: '80ms' }}>
        {SLOT_THEMES.map((theme, index) => (
          <Link
            key={theme.id}
            to={`/slot/${theme.id}`}
            className="game-card group relative overflow-hidden border p-4 transition duration-300 hover:-translate-y-1"
            style={{
              borderColor: 'color-mix(in srgb, ' + theme.accent + ' 45%, transparent)',
              background: `linear-gradient(160deg, ${theme.panel} 0%, #050805 100%)`,
              boxShadow: `0 0 0 0 ${theme.glow}`,
              animationDelay: `${index * 70}ms`,
            }}
          >
            <div
              className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-40 blur-2xl transition group-hover:opacity-70"
              style={{ background: theme.accent }}
            />
            <p className="relative text-[11px] tracking-[0.22em] uppercase" style={{ color: theme.accentSoft }}>
              {animationLabel[theme.animation]}
            </p>
            <h2
              className="relative mt-2 font-[family-name:var(--font-display)] text-xl tracking-[0.08em] sm:text-2xl"
              style={{ color: theme.accent }}
            >
              {theme.name}
            </h2>
            <p className="relative mt-2 text-sm text-[var(--cream)]/75">{theme.tagline}</p>
            <div className="relative mt-4 flex gap-2 text-2xl" aria-hidden="true">
              {theme.symbols.slice(0, 4).map((symbol) => (
                <span key={symbol.id}>{symbol.emoji}</span>
              ))}
            </div>
            <span
              className="relative mt-5 inline-flex border px-3 py-1.5 text-xs tracking-[0.16em] uppercase transition group-hover:brightness-110"
              style={{
                borderColor: theme.accent,
                color: theme.accentSoft,
              }}
            >
              Entra
            </span>
          </Link>
        ))}
      </section>

      <footer className="mt-auto pt-10 text-center text-xs text-[var(--muted)]">
        Fortune Hall è un prototipo dimostrativo. Non consente depositi, prelievi o scommesse con denaro reale.
      </footer>
    </div>
  )
}
