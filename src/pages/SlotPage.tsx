import { Link, Navigate, useParams } from 'react-router-dom'
import { SlotMachine } from '../components/SlotMachine'
import { getTheme } from '../game/symbols'

export function SlotPage() {
  const { slotId } = useParams()
  const theme = slotId ? getTheme(slotId) : undefined

  if (!theme) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="relative mx-auto flex min-h-svh w-full max-w-3xl flex-col">
      <header className="rise-in px-4 pt-8 text-center sm:pt-10">
        <Link
          to="/"
          className="mb-4 inline-flex text-xs tracking-[0.22em] text-[var(--muted)] uppercase transition hover:text-[var(--gold-soft)]"
        >
          ← Torna alla sala
        </Link>
        <h1
          className="font-[family-name:var(--font-display)] text-3xl font-black tracking-[0.1em] sm:text-5xl"
          style={{ color: theme.accent }}
        >
          {theme.name}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-[var(--cream)]/80">{theme.tagline}</p>
      </header>

      <main className="rise-in flex flex-1 flex-col items-center justify-center px-4 py-8" style={{ animationDelay: '60ms' }}>
        <SlotMachine theme={theme} />
      </main>

      <footer className="px-4 pb-8 text-center text-xs text-[var(--muted)]">
        Crediti virtuali condivisi tra tutte le slot della sala.
      </footer>
    </div>
  )
}
