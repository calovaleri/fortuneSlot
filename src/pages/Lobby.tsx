import { Link } from 'react-router-dom'
import { FortuneNav } from '../components/fortune/FortuneNav'
import '../components/fortune/fortune-hero.css'
import { useAccount } from '../context/AccountContext'
import { useCredits } from '../context/CreditsContext'
import { ENV_ART } from '../game/letterStyles'
import { formatEuro } from '../game/money'
import { SLOT_THEMES } from '../game/themes'

export function Lobby() {
  const { credits } = useCredits()
  const { canPlay, kycStatus, hasDeposited, playBlockReason } = useAccount()

  return (
    <div className="relative mx-auto flex min-h-svh w-full max-w-6xl flex-col px-4 pb-10">
      <FortuneNav />

      <section className="fortune-hero" aria-label="Hero Fortune Hall">
        <div className="fortune-hero-media" aria-hidden="true">
          <img
            src="/hero/temple-hall.jpg"
            alt=""
            width={1920}
            height={1080}
            decoding="async"
            fetchPriority="high"
          />
          <div className="fortune-hero-overlay" />
        </div>

        <div className="fortune-hero-content">
          <p className="fortune-hero-kicker">25 mondi · saldo in euro</p>
          <div className="fortune-hero-title-wrap">
            <div className="fortune-hero-glow" aria-hidden="true" />
            <h1 className="fortune-hero-title">FORTUNE HALL</h1>
          </div>
          <p className="fortune-hero-sub">
            Scegli un mondo e gioca. Serve verifica documenti e un versamento.
          </p>
          <div className="fortune-hero-actions">
            <span className="fortune-hero-balance">
              Saldo: <strong>{formatEuro(credits)}</strong>
            </span>
            <Link to="/demo" className="fortune-hero-demo">
              Sezione Demo
            </Link>
          </div>
        </div>
      </section>

      <section className="rise-in demo-entry" style={{ animationDelay: '30ms' }}>
        <div>
          <p className="auth-kicker">Laboratorio</p>
          <h2>Demo Hall</h2>
          <p>
            Casino 1:1 temporaneo per testare tutte le slot senza registrazione, documenti o
            versamento. Ideale mentre aggiungi e migliori i giochi.
          </p>
        </div>
        <Link to="/demo" className="dash-btn primary">
          Entra in Demo
        </Link>
      </section>

      {!canPlay ? (
        <div className="rise-in status-box warn gate-banner" style={{ animationDelay: '40ms' }}>
          <strong>Non puoi ancora girare i rulli</strong>
          <p>{playBlockReason}</p>
          <div className="dash-cta-row">
            {kycStatus === 'none' ? (
              <Link to="/verifica" className="dash-btn primary">
                Verifica identità
              </Link>
            ) : null}
            {!hasDeposited ? (
              <Link to="/versamenti" className="dash-btn primary">
                Versamenti
              </Link>
            ) : null}
            <Link to="/demo" className="dash-btn">
              Oppure testa in Demo
            </Link>
          </div>
        </div>
      ) : null}

      <section
        id="slot-grid"
        className="rise-in mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        style={{ animationDelay: '70ms' }}
      >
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
                <span style={{ borderColor: theme.accent, color: theme.accentSoft }}>Gioca</span>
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
