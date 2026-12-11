import { Link } from 'react-router-dom'
import { useCredits } from '../context/CreditsContext'
import { ENV_ART } from '../game/letterStyles'
import { formatEuro } from '../game/money'
import { SLOT_THEMES } from '../game/themes'

export function Lobby() {
  const { credits } = useCredits()

  return (
    <div className="relative mx-auto flex min-h-svh w-full max-w-6xl flex-col px-4 pb-10">
      <header className="rise-in pt-8 text-center sm:pt-12">
        <p className="mb-2 text-xs tracking-[0.35em] text-[var(--muted)] uppercase">
          25 mondi · saldo in euro
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-black tracking-[0.12em] text-[var(--gold)] sm:text-6xl">
          FORTUNE HALL
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--cream)]/80 sm:text-base">
          Ogni titolo ha ambiente, colori, lettere ed eventi diversi. Saldo non prelevabile.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-sm">
          <span className="border border-[var(--gold)]/40 px-3 py-1.5 text-[var(--gold-soft)]">
            Saldo: <strong>{formatEuro(credits)}</strong>
          </span>
        </div>
      </header>

      <section className="rise-in mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" style={{ animationDelay: '70ms' }}>
        {SLOT_THEMES.map((theme, index) => {
          const env = ENV_ART[theme.id]
          return (
            <Link
              key={theme.id}
              to={`/slot/${theme.id}`}
              className="game-card env-card group relative overflow-hidden border transition duration-300 hover:-translate-y-1"
              style={{
                borderColor: `color-mix(in srgb, ${theme.accent} 55%, transparent)`,
                animationDelay: `${index * 35}ms`,
              }}
            >
              <div className="env-media">
                <img src={env} alt="" />
                <div
                  className="env-shade"
                  style={{
                    background: `linear-gradient(180deg, transparent 20%, ${theme.panel} 100%)`,
                  }}
                />
              </div>
              <div className="env-copy">
                <h2 style={{ color: theme.accent }}>{theme.name}</h2>
                <p>{theme.tagline}</p>
                <span style={{ borderColor: theme.accent, color: theme.accentSoft }}>Entra</span>
              </div>
            </Link>
          )
        })}
      </section>

      <footer className="mt-auto pt-10 text-center text-xs text-[var(--muted)]">
        Prototipo dimostrativo. Saldo in euro non prelevabile.
      </footer>
    </div>
  )
}
