import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { AppNav } from '../components/AppNav'
import { SlotMachine } from '../components/SlotMachine'
import '../components/fortune/toro-slot.css'
import { useDemo } from '../context/DemoContext'
import { formatEuro } from '../game/money'
import { getTheme } from '../game/themes'

export function DemoSlotPage() {
  const { slotId } = useParams()
  const theme = slotId ? getTheme(slotId) : undefined
  const { demoCredits, refillDemo } = useDemo()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [slotId])

  if (!theme) {
    return <Navigate to="/demo" replace />
  }

  return (
    <div
      className="relative mx-auto flex min-h-svh w-full max-w-5xl flex-col"
      style={{ backgroundImage: theme.backdrop, backgroundAttachment: 'fixed' }}
    >
      <div className="px-4 pt-2">
        <AppNav />
      </div>

      <div className="demo-strip">
        <span>DEMO 1:1 · gate disattivati</span>
        <strong>{formatEuro(demoCredits)}</strong>
        <button type="button" onClick={refillDemo}>
          Ricarica
        </button>
      </div>

      <header className="rise-in px-4 pt-4 text-center sm:pt-6">
        <Link
          to="/demo"
          className="mb-4 inline-flex text-xs tracking-[0.22em] text-[var(--muted)] uppercase transition hover:text-[var(--gold-soft)]"
        >
          ← Torna alla Demo Hall
        </Link>
        <p className="mb-2 text-[11px] tracking-[0.28em] uppercase" style={{ color: theme.accentSoft }}>
          Test slot · saldo demo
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
        className="rise-in flex flex-1 flex-col items-center justify-start px-3 py-6 sm:px-4 sm:py-8"
        style={{ animationDelay: '50ms' }}
      >
        <SlotMachine theme={theme} />
      </main>

      <footer className="px-4 pb-8 text-center text-xs text-[var(--muted)]">
        Stessa macchina del casino reale · solo ambiente di prova
      </footer>
    </div>
  )
}
