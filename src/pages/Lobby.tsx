import { ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GameLibrary } from '../components/games/GameLibrary'
import { SiteShell } from '../components/fortune/SiteShell'
import '../components/fortune/fortune-hero.css'
import '../components/fortune/fortune-lab.css'
import { useAccount } from '../context/AccountContext'
import { useCredits } from '../context/CreditsContext'
import { formatEuro } from '../game/money'
import './lobby-select.css'

export function Lobby() {
  const { credits } = useCredits()
  const { canPlay, kycStatus, hasDeposited, playBlockReason } = useAccount()

  return (
    <SiteShell>
      <div className="lobby-select">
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
            <p className="fortune-hero-kicker">25 mondi</p>
            <div className="fortune-hero-title-wrap">
              <div className="fortune-hero-glow" aria-hidden="true" />
              <h1 className="fortune-hero-title">
                <span className="fortune-hero-title-line">FORTUNE</span>
                <span className="fortune-hero-title-line">HALL</span>
              </h1>
            </div>
            <p className="fortune-hero-sub">Scegli un mondo e gioca.</p>
            <div className="fortune-hero-actions">
              <span className="fortune-hero-balance">
                Saldo: <strong>{formatEuro(credits)}</strong>
              </span>
              <Link to="/mini-giochi" className="fortune-hero-cta-mini">
                Mini-Giochi
              </Link>
              <Link to="/demo" className="fortune-hero-demo">
                Demo
              </Link>
            </div>
          </div>
        </section>

        <Link to="/mini-giochi" className="lobby-mini-shortcut" aria-label="Vai ai Mini-Giochi">
          <span>Mini-Giochi</span>
          <em>Apri in 1 tap</em>
        </Link>

        <section className="lobby-lab-slim lobby-lab-slim--desktop-only">
          <div>
            <p>Demo Hall</p>
            <span>Prova le slot senza registrazione</span>
          </div>
          <Link to="/demo">Entra</Link>
        </section>

        {!canPlay ? (
          <div className="lobby-gate" role="status">
            <ShieldAlert size={20} aria-hidden />
            <div className="lobby-gate-copy">
              <strong>Non puoi ancora girare i rulli</strong>
              <p>{playBlockReason}</p>
              <div className="lobby-gate-links">
                {!hasDeposited ? <Link to="/versamenti">Versamenti</Link> : null}
                <Link to="/demo">Testa in Demo</Link>
              </div>
            </div>
            {kycStatus === 'none' ? (
              <Link to="/verifica" className="lobby-gate-cta">
                Verifica identità
              </Link>
            ) : !hasDeposited ? (
              <Link to="/versamenti" className="lobby-gate-cta">
                Versamenti
              </Link>
            ) : (
              <Link to="/demo" className="lobby-gate-cta">
                Demo
              </Link>
            )}
          </div>
        ) : null}

        <div id="slot-grid" className="lobby-library">
          <GameLibrary defaultKind="slot" title="Slot" />
        </div>
      </div>
    </SiteShell>
  )
}
