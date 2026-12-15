import { Link } from 'react-router-dom'
import { GameLibrary } from '../components/games/GameLibrary'
import { SiteShell } from '../components/fortune/SiteShell'
import '../components/fortune/fortune-hero.css'
import '../components/fortune/fortune-lab.css'
import { useAccount } from '../context/AccountContext'
import { useCredits } from '../context/CreditsContext'
import { formatEuro } from '../game/money'

export function Lobby() {
  const { credits } = useCredits()
  const { canPlay, kycStatus, hasDeposited, playBlockReason } = useAccount()

  return (
    <SiteShell>
      <div className="relative mx-auto flex w-full max-w-6xl flex-col px-4 pb-6 pt-2">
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
              <h1 className="fortune-hero-title">
                <span className="fortune-hero-title-line">FORTUNE</span>
                <span className="fortune-hero-title-line">HALL</span>
              </h1>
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

        <section className="rise-in fortune-lab-card" style={{ animationDelay: '30ms' }}>
          <div className="fortune-lab-main">
            <div className="fortune-lab-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M9 3h6" />
                <path d="M10 3v6.2L5.8 18.2A2.4 2.4 0 0 0 7.9 21.5h8.2a2.4 2.4 0 0 0 2.1-3.3L14 9.2V3" />
                <path d="M8.2 15.2h7.6" />
              </svg>
            </div>
            <div className="fortune-lab-copy">
              <p className="fortune-lab-kicker">Laboratorio</p>
              <h2>Demo Hall</h2>
              <p>
                Casino 1:1 temporaneo per testare tutte le slot senza registrazione, documenti o
                versamento. Ideale mentre aggiungi e migliori i giochi.
              </p>
            </div>
          </div>
          <Link to="/demo" className="fortune-lab-cta">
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

        <div id="slot-grid" className="mt-8 rise-in" style={{ animationDelay: '70ms' }}>
          <GameLibrary defaultKind="slot" title="Scegli un gioco" />
        </div>
      </div>
    </SiteShell>
  )
}
