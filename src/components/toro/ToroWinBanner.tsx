import { useEffect, useState } from 'react'
import Confetti from 'react-confetti'
import { formatEuro } from '../../game/money'

type ToroWinBannerProps = {
  kind: 'big' | 'mega'
  amount: number
  durationMs: number
  onDone?: () => void
}

export function ToroWinBanner({ kind, amount, durationMs, onDone }: ToroWinBannerProps) {
  const [size, setSize] = useState({ w: 360, h: 420 })

  useEffect(() => {
    const measure = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    measure()
    window.addEventListener('resize', measure)
    const t = window.setTimeout(() => onDone?.(), durationMs)
    return () => {
      window.removeEventListener('resize', measure)
      window.clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dismiss once per banner mount
  }, [durationMs, kind, amount])

  return (
    <div className={`toro-win-banner kind-${kind}`} aria-live="polite">
      <div className="toro-win-veil" aria-hidden="true" />
      <div className="toro-win-confetti" aria-hidden="true">
        <Confetti
          width={size.w}
          height={size.h}
          numberOfPieces={kind === 'mega' ? 220 : 140}
          recycle={false}
          gravity={kind === 'mega' ? 0.28 : 0.35}
          tweenDuration={kind === 'mega' ? 5000 : 3000}
          colors={['#e2a43a', '#f6df9a', '#ffe29a', '#fff4d0', '#c9892d']}
        />
      </div>
      <div className="toro-win-title-wrap">
        <p className="toro-win-kicker">{kind === 'mega' ? 'ECCEZIONALE' : 'GRANDE VINCITA'}</p>
        <h3 className="toro-win-title">{kind === 'mega' ? 'MEGA WIN' : 'BIG WIN'}</h3>
        <p className="toro-win-amount">+{formatEuro(amount)}</p>
      </div>
    </div>
  )
}
