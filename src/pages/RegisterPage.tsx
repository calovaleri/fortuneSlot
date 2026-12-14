import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAccount } from '../context/AccountContext'

export function RegisterPage() {
  const { registered, register } = useAccount()
  const navigate = useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [accept, setAccept] = useState(false)
  const [error, setError] = useState('')

  if (registered) return <Navigate to="/" replace />

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !birthDate || !password) {
      setError('Compila tutti i campi obbligatori.')
      return
    }
    if (!accept) {
      setError('Devi accettare i termini per continuare.')
      return
    }
    const age = (Date.now() - new Date(birthDate).getTime()) / (365.25 * 24 * 3600 * 1000)
    if (!Number.isFinite(age) || age < 18) {
      setError('Devi avere almeno 18 anni.')
      return
    }
    register({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      birthDate,
      phone: phone.trim(),
    })
    navigate('/verifica')
  }

  return (
    <div className="auth-shell">
      <div className="auth-card rise-in">
        <p className="auth-kicker">Accesso obbligatorio</p>
        <h1>Registrati</h1>
        <p className="auth-lead">
          Per entrare in Fortune Hall serve un account. Poi verifica l’identità e fai un versamento
          per giocare.
        </p>

        <form className="auth-form" onSubmit={submit}>
          <div className="auth-row">
            <label>
              Nome *
              <input value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" />
            </label>
            <label>
              Cognome *
              <input value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" />
            </label>
          </div>
          <label>
            Email *
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>
          <div className="auth-row">
            <label>
              Data di nascita *
              <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
            </label>
            <label>
              Telefono
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
              />
            </label>
          </div>
          <label>
            Password *
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </label>
          <label className="auth-check">
            <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} />
            <span>
              Dichiaro di avere almeno 18 anni e di accettare i termini. Il saldo è bonus di gioco
              non prelevabile.
            </span>
          </label>
          {error ? <p className="auth-error">{error}</p> : null}
          <button type="submit" className="dash-btn primary">
            Crea account
          </button>
        </form>

        <p className="auth-demo-link">
          Vuoi solo testare le slot?{' '}
          <Link to="/demo">Apri la sezione Demo 1:1</Link>
        </p>
      </div>
    </div>
  )
}
