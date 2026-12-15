import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SiteShell } from '../components/fortune/SiteShell'
import { useAccount } from '../context/AccountContext'
import { useCredits } from '../context/CreditsContext'
import { useHub } from '../context/HubContext'
import { formatEuro } from '../game/money'

const AMOUNTS = [10, 20, 50, 100]

export function DepositPage() {
  const { kycStatus, hasDeposited, deposits, recordDeposit } = useAccount()
  const { credits, addCredits } = useCredits()
  const { trackDepositToday, pushNotification } = useHub()
  const [amount, setAmount] = useState(20)
  const [custom, setCustom] = useState('')
  const [doneMsg, setDoneMsg] = useState('')
  const [error, setError] = useState('')

  const resolved = custom ? Number(custom) : amount

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setDoneMsg('')
    if (kycStatus === 'none') {
      setError('Prima completa la verifica identità.')
      return
    }
    if (!Number.isFinite(resolved) || resolved < 5) {
      setError('Importo minimo €5.')
      return
    }
    const limitCheck = trackDepositToday(resolved)
    if (!limitCheck.ok) {
      setError(limitCheck.reason ?? 'Limite deposito raggiunto.')
      return
    }
    recordDeposit({ amount: resolved, method: 'Simulazione carta', demo: true })
    addCredits(resolved)
    pushNotification({
      title: 'Versamento riuscito',
      body: `Hai caricato ${formatEuro(resolved)} di bonus non prelevabile.`,
      href: '/',
    })
    setDoneMsg(`Versamento simulato di ${formatEuro(resolved)} accreditato come bonus non prelevabile.`)
    setCustom('')
  }

  return (
    <SiteShell>
      <div className="page-shell">
      <main className="page-main rise-in">
        <p className="auth-kicker">Cassa</p>
        <h1>Versamenti</h1>
        <p className="auth-lead">
          Il versamento carica bonus di gioco. Saldo attuale: <strong>{formatEuro(credits)}</strong>
          . Nessun prelievo delle vincite.
        </p>

        {kycStatus === 'none' ? (
          <div className="status-box warn">
            <strong>Verifica richiesta</strong>
            <p>Invia i documenti prima di versare.</p>
            <Link to="/verifica" className="dash-btn primary">
              Verifica identità
            </Link>
          </div>
        ) : (
          <form className="auth-form panel-form" onSubmit={submit}>
            <p className="field-label">Scegli importo</p>
            <div className="amount-row">
              {AMOUNTS.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`amount-chip${amount === value && !custom ? ' is-on' : ''}`}
                  onClick={() => {
                    setAmount(value)
                    setCustom('')
                  }}
                >
                  {formatEuro(value)}
                </button>
              ))}
            </div>
            <label>
              Altro importo (€)
              <input
                type="number"
                min={5}
                step={1}
                value={custom}
                placeholder="es. 35"
                onChange={(e) => setCustom(e.target.value)}
              />
            </label>
            {error ? <p className="auth-error">{error}</p> : null}
            {doneMsg ? <p className="auth-ok">{doneMsg}</p> : null}
            <button type="submit" className="dash-btn primary">
              Simula versamento {formatEuro(Number.isFinite(resolved) ? resolved : 0)}
            </button>
            <p className="wizard-legal">
              Demo: nessun addebito reale. Quando colleghiamo Stripe, lo stesso flusso resterà bonus
              non prelevabile.
            </p>
          </form>
        )}

        <section className="history-block">
          <h2>Storico versamenti</h2>
          {!hasDeposited || deposits.length === 0 ? (
            <p className="dash-empty">Nessun versamento ancora.</p>
          ) : (
            <ul className="dash-ledger">
              {deposits.map((d) => (
                <li key={d.id}>
                  <div>
                    <strong>{d.method}</strong>
                    <span>
                      {new Date(d.at).toLocaleString('it-IT')}
                      {d.demo ? ' · demo' : ''}
                    </span>
                  </div>
                  <em>+{formatEuro(d.amount)}</em>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      </div>
    </SiteShell>
  )
}
