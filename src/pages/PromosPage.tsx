import { useState } from 'react'
import { SiteShell } from '../components/fortune/SiteShell'
import { useAccount } from '../context/AccountContext'
import { useCredits } from '../context/CreditsContext'
import { PROMO_OFFERS, useHub } from '../context/HubContext'
import { formatEuro } from '../game/money'

export function PromosPage() {
  const { hasDeposited } = useAccount()
  const { addCredits } = useCredits()
  const { claimedPromoIds, claimPromo } = useHub()
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const claim = (promoId: string) => {
    setError('')
    setMessage('')
    if (!hasDeposited && promoId !== 'welcome') {
      setError('Serve almeno un versamento per questa promo.')
      return
    }
    if (promoId === 'welcome' && !hasDeposited) {
      setError('Il benvenuto si sblocca dopo il primo versamento.')
      return
    }
    if (claimedPromoIds.includes(promoId)) {
      setError('Promo già riscattata.')
      return
    }
    const amount = claimPromo(promoId)
    if (amount == null) {
      setError('Promo non disponibile.')
      return
    }
    addCredits(amount)
    setMessage(`Bonus accreditato: +${formatEuro(amount)}`)
  }

  const redeemCode = (e: React.FormEvent) => {
    e.preventDefault()
    const match = PROMO_OFFERS.find(
      (p) => p.code && p.code.toLowerCase() === code.trim().toLowerCase(),
    )
    if (!match) {
      setError('Codice non valido.')
      setMessage('')
      return
    }
    claim(match.id)
    setCode('')
  }

  return (
    <SiteShell>
      <div className="page-shell">
      <main className="page-main rise-in">
        <p className="auth-kicker">Offerte</p>
        <h1>Promozioni</h1>
        <p className="auth-lead">Bonus virtuali non prelevabili. Una sola volta per promo.</p>

        <div className="promo-grid">
          {PROMO_OFFERS.map((promo) => {
            const claimed = claimedPromoIds.includes(promo.id)
            return (
              <article key={promo.id} className="promo-card">
                <h2>{promo.title}</h2>
                <p>{promo.blurb}</p>
                <strong>+{formatEuro(promo.bonusEur)}</strong>
                {promo.code ? <span className="promo-code">Codice {promo.code}</span> : null}
                <button
                  type="button"
                  className="dash-btn primary"
                  disabled={claimed}
                  onClick={() => claim(promo.id)}
                >
                  {claimed ? 'Riscattata' : 'Riscatta'}
                </button>
              </article>
            )
          })}
        </div>

        <form className="auth-form panel-form" style={{ marginTop: '1.5rem' }} onSubmit={redeemCode}>
          <label>
            Hai un codice?
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="es. WEEKEND"
            />
          </label>
          <button type="submit" className="dash-btn primary">
            Applica codice
          </button>
        </form>

        {error ? <p className="auth-error">{error}</p> : null}
        {message ? <p className="auth-ok">{message}</p> : null}
      </main>
      </div>
    </SiteShell>
  )
}
