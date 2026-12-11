import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CreditsProvider } from './context/CreditsContext'
import { Lobby } from './pages/Lobby'
import { SlotPage } from './pages/SlotPage'

export default function App() {
  return (
    <CreditsProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Lobby />} />
          <Route path="/slot/:slotId" element={<SlotPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </CreditsProvider>
  )
}
