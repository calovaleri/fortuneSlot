import { Navigate, useLocation } from 'react-router-dom'
import { useAccount } from '../context/AccountContext'

/** Blocca l’app finché non c’è registrazione */
export function RequireRegistered({ children }: { children: React.ReactNode }) {
  const { registered } = useAccount()
  const location = useLocation()

  if (!registered) {
    return <Navigate to="/registrati" replace state={{ from: location.pathname }} />
  }

  return children
}
