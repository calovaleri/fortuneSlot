import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { AliDoro } from '../components/minigames/AliDoro'
import { Blackjack } from '../components/minigames/Blackjack'
import { CadutaDoro } from '../components/minigames/CadutaDoro'
import { CristalloDelDestino } from '../components/minigames/CristalloDelDestino'
import { LaStradaDelGallo } from '../components/minigames/LaStradaDelGallo'
import { PlayShell } from '../components/play/PlayShell'
import { catalogIdForMini } from '../game/catalog'
import { getMiniGame, type MiniGameId } from '../data/minigames'
import { recordRecentPlay } from '../hooks/useGameLibrary'
import { useMiniGameBalance } from '../hooks/useMiniGameBalance'
import '../components/minigames/minigames.css'

const GAMES: Record<MiniGameId, () => React.ReactElement> = {
  'cristallo-del-destino': () => <CristalloDelDestino />,
  'caduta-doro': () => <CadutaDoro />,
  'strada-del-gallo': () => <LaStradaDelGallo />,
  'ali-doro': () => <AliDoro />,
  blackjack: () => <Blackjack />,
}

export function MiniGamePlay() {
  const { gameId } = useParams()
  const meta = gameId ? getMiniGame(gameId) : undefined
  const { balance, demoMode } = useMiniGameBalance()

  useEffect(() => {
    if (gameId && meta) recordRecentPlay(catalogIdForMini(gameId))
  }, [gameId, meta])

  useEffect(() => {
    if (!gameId) return
    void import('../game/miniMath').then((m) => m.runDevMiniMathCheck(gameId))
  }, [gameId])

  if (!meta || !gameId || !(gameId in GAMES)) {
    return <Navigate to="/mini-giochi" replace />
  }
  const Play = GAMES[gameId as MiniGameId]

  return (
    <PlayShell
      variant="mini"
      title={meta.title}
      subtitle="Mini-gioco"
      exitTo="/mini-giochi"
      balance={balance}
      balanceLabel={demoMode ? 'Saldo mini (demo)' : 'Saldo mini'}
      preloadSrc={meta.cover}
      info={
        <div>
          <p>{meta.blurb}</p>
          <p style={{ marginTop: '0.75rem' }}>
            Badge: <strong>{meta.badge}</strong>. Usa i controlli in basso (mobile) o a sinistra
            (desktop) per puntare e giocare.
          </p>
        </div>
      }
    >
      <div className="mg-play-wrap">
        <Play />
      </div>
    </PlayShell>
  )
}
