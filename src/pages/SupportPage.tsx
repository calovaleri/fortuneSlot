import { SiteShell } from '../components/fortune/SiteShell'

export function SupportPage() {
  return (
    <SiteShell>
      <div className="page-shell">
      <main className="page-main rise-in">
        <p className="auth-kicker">Assistenza</p>
        <h1>Supporto</h1>
        <p className="auth-lead">
          Prototipo dimostrativo. Per ora non c’è chat live: qui trovi le risposte principali.
        </p>
        <ul className="faq-list">
          <li>
            <strong>Perché non gira la slot?</strong>
            <span>Serve registrazione, documenti inviati e almeno un versamento. Controlla anche Limiti e sessione.</span>
          </li>
          <li>
            <strong>Posso prelevare?</strong>
            <span>No. Il saldo è bonus di gioco non prelevabile.</span>
          </li>
          <li>
            <strong>Il versamento è reale?</strong>
            <span>In questa demo è simulato in locale. Stripe si potrà collegare dopo.</span>
          </li>
          <li>
            <strong>Dove vedo le giocate?</strong>
            <span>Nella sezione Storico. Le notifiche arrivano in Notifiche.</span>
          </li>
          <li>
            <strong>Come attivo una promo?</strong>
            <span>Apri Promozioni e riscatta l’offerta o inserisci un codice.</span>
          </li>
        </ul>
      </main>
      </div>
    </SiteShell>
  )
}
