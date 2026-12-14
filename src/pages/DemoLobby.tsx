import { Link } from 'react-router-dom'
import { AppNav } from '../components/AppNav'
import { DEMO_START_BALANCE, useDemo } from '../context/DemoContext'
import { ENV_ART } from '../game/letterStyles'
import { formatEuro } from '../game/money'
import { SLOT_THEMES } from '../game/themes'

export function DemoLobby() {
  const { demoCredits, refillDemo } = useDemo()

  return (
    <div className="relative mx-auto flex min-h-svh w-full max-w-6xl flex-col px-4 pb-10">
      <AppNav />

      <header className="rise-in pt-6 text-center sm:pt-8">
        <p className="mb-2 text-xs tracking-[0.35em] text-[var(--muted)] uppercase">
          Sezione demo · test 1:1
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-black tracking-[0.12em] text-[var(--gold)] sm:text-6xl">
          DEMO HALL
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[var(--cream)]/80 sm:text-base">
          Casino di prova momentaneo: stesse slot, stessi rulli, zero registrazione / KYC /
          versamento. Serve per testare e migliorare i giochi.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-sm">
          <span className="border border-[var(--gold)]/40 px-3 py-1.5 text-[var(--gold-soft)]">
            Saldo demo: <strong>{formatEuro(demoCredits)}</strong>
          </span>
          <button type="button" className="dash-btn primary" onClick={refillDemo}>
            Ricarica {formatEuro(DEMO_START_BALANCE)}
          </button>
          <Link to="/" className="dash-btn">
            Torna a Fortune Hall
          </Link>
        </div>
      </header>

      <div className="rise-in status-box ok gate-banner" style={{ animationDelay: '40ms' }}>
        <strong>Modalità demo attiva</strong>
        <p>
          Nessun gate account. Il saldo è separato da quello reale. Demo e casino reale
          condividono la stessa SlotMachine: animazioni, suoni, spettacoli vincita e ogni
          mondo futuro arrivano qui in automatico.
        </p>
      </div>

      <section
        className="rise-in mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        style={{ animationDelay: '70ms' }}
      >
        {SLOT_THEMES.map((theme, index) => {
          const env = ENV_ART[theme.id]
          return (
            <Link
              key={theme.id}
              to={`/demo/slot/${theme.id}`}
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
                <span style={{ borderColor: theme.accent, color: theme.accentSoft }}>Testa</span>
              </div>
            </Link>
          )
        })}
      </section>

      <footer className="mt-auto pt-10 text-center text-xs text-[var(--muted)]">
        Sezione temporanea per QA e sviluppo. Non è il flusso giocatore reale.
      </footer>
    </div>
  )
}
