import { Link } from 'react-router-dom'
import './site-chrome.css'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-grid">
        <div>
          <h3>Gioco Responsabile</h3>
          <p>18+ · Imposta limiti in account. Il gioco deve restare un divertimento.</p>
          <Link to="/limiti">Vai ai limiti</Link>
        </div>
        <div>
          <h3>Termini & Privacy</h3>
          <p>Condizioni d’uso, privacy e informative di servizio.</p>
          <Link to="/supporto">Leggi in Supporto</Link>
        </div>
        <div>
          <h3>Contatti</h3>
          <p>Assistenza account, versamenti e segnalazioni.</p>
          <Link to="/supporto">Apri Supporto</Link>
        </div>
      </div>

      <div className="site-footer-bottom">
        <div className="site-footer-social" aria-label="Social">
          <span title="X">𝕏</span>
          <span title="Instagram">IG</span>
          <span title="YouTube">YT</span>
          <span title="Telegram">TG</span>
        </div>
        <div className="site-footer-pay" aria-label="Metodi di pagamento">
          <span>VISA</span>
          <span>MC</span>
          <span>PayPal</span>
          <span>SEPA</span>
        </div>
      </div>
    </footer>
  )
}
