import { useMemo, type CSSProperties } from 'react'
import { formatEuro } from '../game/money'
import {
  getMotif,
  pickSpectacleVariant,
  tierTitle,
  type WinTier,
} from '../game/winSpectacle'

type WinSpectacleProps = {
  themeId: string
  amount: number
  tier: WinTier
  salt: number
  onDone?: () => void
}

function particlesForTier(tier: WinTier): number {
  if (tier >= 200) return 28
  if (tier >= 100) return 22
  if (tier >= 50) return 16
  if (tier >= 20) return 12
  if (tier >= 10) return 9
  return 6
}

export function WinSpectacle({ themeId, amount, tier, salt }: WinSpectacleProps) {
  const motif = getMotif(themeId)
  const variant = pickSpectacleVariant(themeId, tier, salt)
  const count = particlesForTier(tier)
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: ((i * 47 + variant * 13 + salt * 90) % 100) - 50,
        y: ((i * 31 + variant * 19) % 80) - 40,
        delay: (i % 8) * 0.05,
        spin: ((i * 40 + variant * 25) % 360) - 180,
        scale: 0.55 + ((i + variant) % 5) * 0.18,
      })),
    [count, salt, variant],
  )

  return (
    <div
      className={`win-spectacle motif-${motif.id} tier-t${tier} variant-${variant}`}
      style={{ '--ws-accent': motif.accent } as CSSProperties}
      aria-live="polite"
    >
      <div className="ws-veil" aria-hidden="true" />
      <div className="ws-stage" aria-hidden="true">
        <div className={`ws-hero shape-${motif.hero}`}>
          <span className="ws-hero-core" />
          <span className="ws-hero-ring" />
          <span className="ws-hero-ring delayed" />
        </div>
        {bits.map((bit) => (
          <span
            key={bit.id}
            className={`ws-bit shape-${motif.particle}`}
            style={
              {
                '--x': `${bit.x}vw`,
                '--y': `${bit.y}vh`,
                '--delay': `${bit.delay}s`,
                '--spin': `${bit.spin}deg`,
                '--scale': bit.scale,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="ws-banner">
        <p className="ws-kicker">
          {motif.label} · {tierTitle(tier)} · €{tier}+
        </p>
        <h3>+{formatEuro(amount)}</h3>
        <p className="ws-sub">Spettacolo 3D · variante {variant + 1}</p>
      </div>
    </div>
  )
}
