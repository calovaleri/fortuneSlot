import { Link, Navigate, useParams } from 'react-router-dom'
import { SlotMachine } from '../components/SlotMachine'
import { getTheme } from '../game/themes'

export function SlotPage() {
  const { slotId } = useParams()
  const theme = slotId ? getTheme(slotId) : undefined

  if (!theme) {
    return <Navigate to="/" replace />
  }

  return (
    <div
      className="relative mx-auto flex min-h-svh w-full max-w-5xl flex-col"
      style={{ backgroundImage: theme.backdrop, backgroundAttachment: 'fixed' }}
    >
      <header className="rise-in px-4 pt-8 text-center sm:pt-10">
        <Link
          to="/"
          className="mb-4 inline-flex text-xs tracking-[0.22em] text-[var(--muted)] uppercase transition hover:text-[var(--gold-soft)]"
        >
          ← Torna alla sala
        </Link>
        <h1
          className="font-[family-name:var(--font-display)] text-3xl font-black tracking-[0.08em] sm:text-5xl"
          style={{ color: theme.accent }}
        >
          {theme.name}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--cream)]/80">{theme.tagline}</p>
        <p className="mx-auto mt-1 max-w-xl text-xs tracking-[0.08em] text-[var(--muted)]">
          {theme.ambience}
        </p>
      </header>

      <main
        className="rise-in flex flex-1 flex-col items-center justify-center px-3 py-8 sm:px-4"
        style={{ animationDelay: '50ms' }}
      >
        <SlotMachine theme={theme} />
      </main>

      <footer className="px-4 pb-8 text-center text-xs text-[var(--muted)]">
        Rulli 6×3 · lettere + simboli a tema · crediti virtuali
      </footer>
    </div>
  )
}
