import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RequireRegistered } from './components/RequireRegistered'
import { AccountProvider } from './context/AccountContext'
import { CreditsProvider } from './context/CreditsContext'
import { HubProvider } from './context/HubContext'
import { DepositPage } from './pages/DepositPage'
import { HistoryPage } from './pages/HistoryPage'
import { LimitsPage } from './pages/LimitsPage'
import { Lobby } from './pages/Lobby'
import { NotificationsPage } from './pages/NotificationsPage'
import { ProfilePage } from './pages/ProfilePage'
import { PromosPage } from './pages/PromosPage'
import { RegisterPage } from './pages/RegisterPage'
import { SettingsPage } from './pages/SettingsPage'
import { SlotPage } from './pages/SlotPage'
import { SupportPage } from './pages/SupportPage'
import { VerifyPage } from './pages/VerifyPage'
import { WithdrawPage } from './pages/WithdrawPage'

function Protected({ children }: { children: React.ReactNode }) {
  return <RequireRegistered>{children}</RequireRegistered>
}

export default function App() {
  return (
    <AccountProvider>
      <CreditsProvider>
        <HubProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/registrati" element={<RegisterPage />} />
              <Route path="/" element={<Protected><Lobby /></Protected>} />
              <Route path="/verifica" element={<Protected><VerifyPage /></Protected>} />
              <Route path="/versamenti" element={<Protected><DepositPage /></Protected>} />
              <Route path="/prelievi" element={<Protected><WithdrawPage /></Protected>} />
              <Route path="/storico" element={<Protected><HistoryPage /></Protected>} />
              <Route path="/promozioni" element={<Protected><PromosPage /></Protected>} />
              <Route path="/limiti" element={<Protected><LimitsPage /></Protected>} />
              <Route path="/notifiche" element={<Protected><NotificationsPage /></Protected>} />
              <Route path="/profilo" element={<Protected><ProfilePage /></Protected>} />
              <Route path="/impostazioni" element={<Protected><SettingsPage /></Protected>} />
              <Route path="/supporto" element={<Protected><SupportPage /></Protected>} />
              <Route path="/slot/:slotId" element={<Protected><SlotPage /></Protected>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </HubProvider>
      </CreditsProvider>
    </AccountProvider>
  )
}
