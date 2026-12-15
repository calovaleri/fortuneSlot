import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SiteShell } from '../components/fortune/SiteShell'
import { useAccount } from '../context/AccountContext'
import { useHub } from '../context/HubContext'

export function VerifyPage() {
  const { kycStatus, kycDocName, submitKyc } = useAccount()
  const { pushNotification } = useHub()
  const [docName, setDocName] = useState('')
  const [selfieName, setSelfieName] = useState('')
  const [error, setError] = useState('')
  const done = kycStatus !== 'none'

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!docName || !selfieName) {
      setError('Carica documento e selfie per continuare.')
      return
    }
    submitKyc({ docName, selfieName })
    pushNotification({
      title: 'Identità verificata',
      body: 'Documenti ricevuti. Puoi procedere con un versamento.',
      href: '/versamenti',
    })
  }

  return (
    <SiteShell>
      <div className="page-shell">
      <main className="page-main rise-in">
        <p className="auth-kicker">KYC</p>
        <h1>Verifica identità</h1>
        <p className="auth-lead">
          Per giocare devi inviare un documento d’identità e un selfie. In demo i file restano solo
          sul tuo dispositivo (nome file salvato in locale).
        </p>

        {done ? (
          <div className="status-box ok">
            <strong>Documenti ricevuti</strong>
            <p>
              Stato: approvato (demo). Documento: {kycDocName || 'ok'}. Ora puoi passare ai
              versamenti.
            </p>
            <Link to="/versamenti" className="dash-btn primary">
              Vai ai versamenti
            </Link>
          </div>
        ) : (
          <form className="auth-form panel-form" onSubmit={submit}>
            <label>
              Documento (CI / passaporto) *
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setDocName(e.target.files?.[0]?.name ?? '')}
              />
              {docName ? <span className="file-chip">{docName}</span> : null}
            </label>
            <label>
              Selfie *
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setSelfieName(e.target.files?.[0]?.name ?? '')}
              />
              {selfieName ? <span className="file-chip">{selfieName}</span> : null}
            </label>
            {error ? <p className="auth-error">{error}</p> : null}
            <button type="submit" className="dash-btn primary">
              Invia documenti
            </button>
          </form>
        )}
      </main>
      </div>
    </SiteShell>
  )
}
