import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { AliDoro } from '../components/minigames/AliDoro'
import { CadutaDoro } from '../components/minigames/CadutaDoro'
import { CristalloDelDestino } from '../components/minigames/CristalloDelDestino'
import { LaStradaDelGallo } from '../components/minigames/LaStradaDelGallo'
import { SiteShell } from '../components/fortune/SiteShell'
import { catalogIdForMini } from '../game/catalog'
import { getMiniGame, type MiniGameId } from '../data/minigames'
import { recordRecentPlay } from '../hooks/useGameLibrary'
import '../components/minigames/minigames.css'

const GAMES: Record<MiniGameId, () => React.ReactElement> = {
  'cristallo-del-destino': () => <CristalloDelDestino />,
  'caduta-doro': () => <CadutaDoro />,
  'strada-del-gallo': () => <LaStradaDelGallo />,
  'ali-doro': () => <AliDoro />,
}

export function MiniGamePlay() {
  const { gameId } = useParams()
  const meta = gameId ? getMiniGame(gameId) : undefined

  useEffect(() => {
    if (gameId && meta) recordRecentPlay(catalogIdForMini(gameId))
  }, [gameId, meta])

  if (!meta || !gameId || !(gameId in GAMES)) {
    return <Navigate to="/mini-giochi" replace />
  }
  const Play = GAMES[gameId as MiniGameId]

  return (
    <SiteShell>
      <div className="page-shell mg-page">
      <main className="page-main rise-in mg-play-wrap">
        <Play />
      </main>
      </div>
    </SiteShell>
  )
}
