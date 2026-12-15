import { SiteShell } from '../components/fortune/SiteShell'
import { useCredits } from '../context/CreditsContext'
import { formatEuro } from '../game/money'

export function WithdrawPage() {
  const { credits } = useCredits()

  return (
    <SiteShell>
      <div className="page-shell">
      <main className="page-main rise-in">
        <p className="auth-kicker">Cassa</p>
        <h1>Prelievi</h1>
        <p className="auth-lead">
          Saldo visualizzato: <strong>{formatEuro(credits)}</strong>
        </p>

        <div className="status-box warn">
          <strong>Prelievi non disponibili</strong>
          <p>
            Fortune Hall usa solo bonus di gioco non prelevabili. Questa pagina è presente per
            completezza del menu, ma non esegue alcun trasferimento di denaro.
          </p>
        </div>

        <form className="auth-form panel-form is-disabled" aria-disabled="true">
          <label>
            Importo da prelevare (€)
            <input type="number" disabled placeholder="Non disponibile" />
          </label>
          <label>
            IBAN
            <input type="text" disabled placeholder="Non disponibile" />
          </label>
          <button type="button" className="dash-btn" disabled>
            Richiedi prelievo
          </button>
        </form>
      </main>
      </div>
    </SiteShell>
  )
}
