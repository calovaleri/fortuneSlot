import { useState } from 'react'
import { SiteShell } from '../components/fortune/SiteShell'
import { useHub } from '../context/HubContext'
import { formatEuro } from '../game/money'

export function LimitsPage() {
  const { limits, updateLimits, depositedToday, lostToday, sessionExpired, resetSession } = useHub()
  const [maxBet, setMaxBet] = useState(String(limits.maxBet))
  const [dailyDepositLimit, setDailyDepositLimit] = useState(String(limits.dailyDepositLimit))
  const [dailyLossLimit, setDailyLossLimit] = useState(String(limits.dailyLossLimit))
  const [sessionMinutes, setSessionMinutes] = useState(String(limits.sessionMinutes))
  const [saved, setSaved] = useState(false)

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    updateLimits({
      maxBet: Math.max(0.2, Number(maxBet) || limits.maxBet),
      dailyDepositLimit: Math.max(5, Number(dailyDepositLimit) || limits.dailyDepositLimit),
      dailyLossLimit: Math.max(5, Number(dailyLossLimit) || limits.dailyLossLimit),
      sessionMinutes: Math.max(15, Number(sessionMinutes) || limits.sessionMinutes),
    })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1800)
  }

  return (
    <SiteShell>
      <div className="page-shell">
      <main className="page-main rise-in">
        <p className="auth-kicker">Gioco responsabile</p>
        <h1>Limiti di gioco</h1>
        <p className="auth-lead">
          Imposta tetti su puntata, depositi e perdite giornaliere. Vale su questo dispositivo.
        </p>

        <ul className="dash-stats">
          <li>
            <span>Depositato oggi</span>
            <strong>
              {formatEuro(depositedToday)} / {formatEuro(limits.dailyDepositLimit)}
            </strong>
          </li>
          <li>
            <span>Perdita netta oggi</span>
            <strong>
              {formatEuro(lostToday)} / {formatEuro(limits.dailyLossLimit)}
            </strong>
          </li>
          <li>
            <span>Sessione</span>
            <strong>{sessionExpired ? 'Scaduta' : `Attiva · ${limits.sessionMinutes} min`}</strong>
          </li>
        </ul>

        {sessionExpired ? (
          <div className="status-box warn">
            <strong>Sessione scaduta</strong>
            <p>Hai raggiunto il limite tempo. Puoi avviare una nuova sessione.</p>
            <button type="button" className="dash-btn primary" onClick={resetSession}>
              Nuova sessione
            </button>
          </div>
        ) : null}

        <form className="auth-form panel-form" style={{ marginTop: '1.25rem' }} onSubmit={save}>
          <label>
            Puntata massima (€)
            <input value={maxBet} onChange={(e) => setMaxBet(e.target.value)} type="number" min={0.2} step={0.2} />
          </label>
          <label>
            Deposito giornaliero max (€)
            <input
              value={dailyDepositLimit}
              onChange={(e) => setDailyDepositLimit(e.target.value)}
              type="number"
              min={5}
            />
          </label>
          <label>
            Perdita giornaliera max (€)
            <input
              value={dailyLossLimit}
              onChange={(e) => setDailyLossLimit(e.target.value)}
              type="number"
              min={5}
            />
          </label>
          <label>
            Durata sessione (minuti)
            <input
              value={sessionMinutes}
              onChange={(e) => setSessionMinutes(e.target.value)}
              type="number"
              min={15}
            />
          </label>
          {saved ? <p className="auth-ok">Limiti salvati.</p> : null}
          <button type="submit" className="dash-btn primary">
            Salva limiti
          </button>
        </form>
      </main>
      </div>
    </SiteShell>
  )
}
