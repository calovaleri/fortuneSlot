import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { SiteShell } from '../components/fortune/SiteShell'
import '../components/fortune/toro-slot.css'
import { SlotMachine } from '../components/SlotMachine'
import { catalogIdForSlot } from '../game/catalog'
import { getTheme } from '../game/themes'
import { recordRecentPlay } from '../hooks/useGameLibrary'

export function SlotPage() {
  const { slotId } = useParams()
  const theme = slotId ? getTheme(slotId) : undefined

  useEffect(() => {
    window.scrollTo(0, 0)
    if (slotId) recordRecentPlay(catalogIdForSlot(slotId))
  }, [slotId])

  if (!theme) {
    return <Navigate to="/" replace />
  }

  return (
    <SiteShell hideFooter>
      <div
        className="relative mx-auto flex w-full max-w-5xl flex-col px-4"
        style={{ backgroundImage: theme.backdrop, backgroundAttachment: 'fixed' }}
      >
        <header className="rise-in pt-4 text-center sm:pt-6">
          <Link
            to="/"
            className="mb-4 inline-flex text-xs tracking-[0.22em] text-[var(--muted)] uppercase transition hover:text-[var(--gold-soft)]"
          >
            ← Torna ai giochi
          </Link>
          <p
            className="mb-2 text-[11px] tracking-[0.28em] uppercase"
            style={{ color: theme.accentSoft }}
          >
            Gioca · saldo in euro
          </p>
          <h1
            className="font-[family-name:var(--font-display)] text-3xl font-black tracking-[0.08em] sm:text-5xl"
            style={{ color: theme.accent }}
          >
            {theme.name}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--cream)]/80">{theme.tagline}</p>
        </header>

        <main
          id="slot-machine"
          className="rise-in flex flex-1 flex-col items-center justify-start px-0 py-6 sm:py-8"
          style={{ animationDelay: '50ms' }}
        >
          <SlotMachine theme={theme} />
        </main>
      </div>
    </SiteShell>
  )
}
