import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { PlayShell } from '../components/play/PlayShell'
import { SlotGameInfo } from '../components/play/SlotGameInfo'
import '../components/fortune/toro-slot.css'
import { SlotMachine } from '../components/SlotMachine'
import { useCredits } from '../context/CreditsContext'
import { catalogIdForSlot } from '../game/catalog'
import { ENV_ART } from '../game/letterStyles'
import { getTheme } from '../game/themes'
import { recordRecentPlay } from '../hooks/useGameLibrary'

export function SlotPage() {
  const { slotId } = useParams()
  const theme = slotId ? getTheme(slotId) : undefined
  const { credits } = useCredits()

  useEffect(() => {
    window.scrollTo(0, 0)
    if (slotId) recordRecentPlay(catalogIdForSlot(slotId))
  }, [slotId])

  if (!theme) {
    return <Navigate to="/" replace />
  }

  const cover = ENV_ART[theme.id]

  return (
    <PlayShell
      title={theme.name}
      subtitle={theme.ambience}
      exitTo="/#slot-grid"
      balance={credits}
      preloadSrc={cover}
      info={<SlotGameInfo theme={theme} />}
    >
      <div
        className="play-slot-stage"
        style={{
          backgroundImage: theme.backdrop,
          backgroundAttachment: 'scroll',
          borderRadius: '0.75rem',
          minHeight: 'min(72svh, 48rem)',
          padding: '0.35rem 0.15rem 0.75rem',
        }}
      >
        <SlotMachine theme={theme} />
      </div>
    </PlayShell>
  )
}
