import type { MiniGameId } from '../../../data/minigames'
import './thumbs.css'

type GameThumbProps = {
  id: MiniGameId
  className?: string
}

function uid(id: MiniGameId, name: string) {
  return `mgth-${id}-${name}`
}

function ThumbBlackjack() {
  const id: MiniGameId = 'blackjack'
  const night = uid(id, 'night')
  const glow = uid(id, 'glow')
  const floor = uid(id, 'floor')
  const soft = uid(id, 'soft')
  const card = uid(id, 'card')
  return (
    <svg className="mg-thumb" viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Blackjack">
      <defs>
        <radialGradient id={night} cx="50%" cy="42%" r="70%">
          <stop offset="0%" stopColor="#3b1d6e" />
          <stop offset="55%" stopColor="#1a0f32" />
          <stop offset="100%" stopColor="#07050f" />
        </radialGradient>
        <radialGradient id={glow} cx="50%" cy="45%" r="40%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#fbbf24" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={floor} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={card} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <filter id={soft} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <rect width="400" height="500" fill={`url(#${night})`} />
      <ellipse cx="200" cy="210" rx="150" ry="120" fill={`url(#${glow})`} />
      <g opacity="0.35" stroke="#c4b5fd" strokeWidth="1.2">
        <path d="M40 80 Q120 40 180 90" fill="none" />
        <path d="M260 60 Q320 100 360 70" fill="none" />
      </g>
      <g fill="#e9d5ff" opacity="0.55">
        <circle cx="62" cy="120" r="2.2" />
        <circle cx="330" cy="95" r="1.8" />
        <circle cx="90" cy="300" r="1.6" />
        <circle cx="310" cy="340" r="2" />
      </g>
      <ellipse cx="200" cy="390" rx="110" ry="22" fill="#000" opacity="0.45" filter={`url(#${soft})`} />
      <g transform="translate(110 130) rotate(-18)">
        <rect x="0" y="0" width="130" height="184" rx="14" fill={`url(#${card})`} stroke="#f8fafc" strokeWidth="3" />
        <text x="16" y="36" fill="#ef4444" fontSize="30" fontWeight="800" fontFamily="system-ui,sans-serif">
          A
        </text>
        <text x="14" y="62" fill="#ef4444" fontSize="24">
          ♥
        </text>
        <text x="46" y="112" fill="#ef4444" fontSize="62">
          ♥
        </text>
        <path d="M18 22 Q48 8 78 26" stroke="#fff" strokeWidth="6" fill="none" opacity="0.9" strokeLinecap="round" />
      </g>
      <g transform="translate(162 148) rotate(14)">
        <rect x="0" y="0" width="130" height="184" rx="14" fill={`url(#${card})`} stroke="#f8fafc" strokeWidth="3" />
        <text x="16" y="36" fill="#0f172a" fontSize="30" fontWeight="800" fontFamily="system-ui,sans-serif">
          K
        </text>
        <text x="14" y="62" fill="#0f172a" fontSize="24">
          ♠
        </text>
        <text x="46" y="112" fill="#0f172a" fontSize="62">
          ♠
        </text>
        <path d="M18 22 Q48 8 78 26" stroke="#fff" strokeWidth="6" fill="none" opacity="0.95" strokeLinecap="round" />
        <circle cx="104" cy="24" r="14" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.8" />
        <text x="104" y="25" textAnchor="middle" dominantBaseline="central" fill="#1a0a00" fontSize="16" fontWeight="700" fontFamily="Georgia,serif">
          7
        </text>
      </g>
      <rect width="400" height="500" fill={`url(#${floor})`} opacity="0.55" />
    </svg>
  )
}

function ThumbCristallo() {
  const id: MiniGameId = 'cristallo-del-destino'
  const night = uid(id, 'night')
  const glow = uid(id, 'glow')
  const floor = uid(id, 'floor')
  const soft = uid(id, 'soft')
  const gem = uid(id, 'gem')
  return (
    <svg className="mg-thumb" viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cristallo del Destino">
      <defs>
        <radialGradient id={night} cx="50%" cy="42%" r="70%">
          <stop offset="0%" stopColor="#3b1d6e" />
          <stop offset="55%" stopColor="#1a0f32" />
          <stop offset="100%" stopColor="#07050f" />
        </radialGradient>
        <radialGradient id={glow} cx="50%" cy="45%" r="40%">
          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#67e8f9" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#67e8f9" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={floor} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={gem} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="35%" stopColor="#67e8f9" />
          <stop offset="70%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#5b21b6" />
        </linearGradient>
        <filter id={soft} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <rect width="400" height="500" fill={`url(#${night})`} />
      <ellipse cx="200" cy="210" rx="150" ry="120" fill={`url(#${glow})`} />
      <g fill="#e9d5ff" opacity="0.55">
        <circle cx="62" cy="120" r="2.2" />
        <circle cx="330" cy="95" r="1.8" />
        <circle cx="310" cy="340" r="2" />
      </g>
      <ellipse cx="200" cy="400" rx="100" ry="20" fill="#000" opacity="0.5" filter={`url(#${soft})`} />
      <polygon points="90,250 105,220 125,245 110,275" fill="#a78bfa" stroke="#ddd6fe" strokeWidth="1.5" />
      <polygon points="300,230 320,205 340,235 318,260" fill="#22d3ee" stroke="#a5f3fc" strokeWidth="1.5" />
      <polygon points="115,340 128,318 148,338 132,358" fill="#818cf8" stroke="#c7d2fe" strokeWidth="1" />
      <polygon points="285,345 298,322 318,342 302,365" fill="#f0abfc" stroke="#f5d0fe" strokeWidth="1" />
      <g transform="translate(200 210)">
        <polygon points="0,-118 78,-22 52,108 -52,108 -78,-22" fill={`url(#${gem})`} stroke="#e0f2fe" strokeWidth="3" />
        <polygon points="0,-118 32,-42 0,18 -32,-42" fill="#fff" opacity="0.55" />
        <polygon points="0,-40 60,12 38,88 0,52" fill="#4c1d95" opacity="0.18" />
        <path d="M-24 -74 Q0 -102 22 -62" stroke="#fff" strokeWidth="8" fill="none" opacity="0.98" strokeLinecap="round" />
        <circle cx="22" cy="-52" r="9" fill="#fff" opacity="0.98" />
        <circle cx="0" cy="22" r="24" fill="#0f172a" opacity="0.4" />
        <text x="0" y="24" textAnchor="middle" dominantBaseline="central" fill="#fde68a" fontSize="36" fontWeight="700" fontFamily="Georgia,serif">
          7
        </text>
      </g>
      <rect width="400" height="500" fill={`url(#${floor})`} opacity="0.55" />
    </svg>
  )
}

function ThumbGallo() {
  const id: MiniGameId = 'strada-del-gallo'
  const night = uid(id, 'night')
  const glow = uid(id, 'glow')
  const floor = uid(id, 'floor')
  const road = uid(id, 'road')
  return (
    <svg className="mg-thumb" viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="La Strada del Gallo">
      <defs>
        <radialGradient id={night} cx="50%" cy="42%" r="70%">
          <stop offset="0%" stopColor="#3b1d6e" />
          <stop offset="55%" stopColor="#1a0f32" />
          <stop offset="100%" stopColor="#07050f" />
        </radialGradient>
        <radialGradient id={glow} cx="50%" cy="45%" r="40%">
          <stop offset="0%" stopColor="#fb923c" stopOpacity="0.5" />
          <stop offset="70%" stopColor="#fb923c" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={floor} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={road} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a5f" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#${night})`} />
      <ellipse cx="200" cy="210" rx="150" ry="120" fill={`url(#${glow})`} />
      <path d="M40 500 L140 220 L260 220 L360 500 Z" fill={`url(#${road})`} />
      <path d="M190 230 L200 500" stroke="#f8fafc" strokeWidth="6" strokeDasharray="18 16" opacity="0.85" />
      <g transform="translate(200 300)">
        <ellipse cx="0" cy="0" rx="48" ry="18" fill="#334155" stroke="#94a3b8" strokeWidth="3" />
        <ellipse cx="0" cy="-2" rx="36" ry="12" fill="#1e293b" />
        <text x="0" y="2" textAnchor="middle" fill="#4ade80" fontSize="14" fontWeight="800" fontFamily="system-ui,sans-serif">
          1.43x
        </text>
      </g>
      <g transform="translate(200 155)">
        <ellipse cx="4" cy="68" rx="44" ry="14" fill="#000" opacity="0.45" />
        <ellipse cx="0" cy="24" rx="58" ry="50" fill="#ffffff" />
        <ellipse cx="-12" cy="4" rx="26" ry="20" fill="#ffffff" opacity="0.95" />
        <ellipse cx="32" cy="26" rx="22" ry="30" fill="#f1f5f9" transform="rotate(18)" />
        <circle cx="-6" cy="-36" r="32" fill="#ffffff" />
        <path d="M-22 -56 Q-10 -84 0 -60 Q10 -84 20 -56 Q6 -52 -22 -56" fill="#ef4444" />
        <path d="M-36 -36 L-62 -28 L-36 -22 Z" fill="#fbbf24" stroke="#f59e0b" strokeWidth="1" />
        <circle cx="-14" cy="-38" r="9" fill="#0f172a" />
        <circle cx="-11" cy="-40" r="3.2" fill="#fff" />
        <path d="M-20 62 L-26 84 M-20 62 L-14 84 M-20 62 L-20 84" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M18 62 L12 84 M18 62 L24 84 M18 62 L18 84" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M-36 -8 Q-8 -36 28 2" stroke="#fff" strokeWidth="6" fill="none" opacity="0.9" strokeLinecap="round" />
        {/* brand 7 on body */}
        <circle cx="8" cy="28" r="14" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.6" />
        <text x="8" y="29" textAnchor="middle" dominantBaseline="central" fill="#1a0a00" fontSize="16" fontWeight="700" fontFamily="Georgia,serif">
          7
        </text>
      </g>
      <rect width="400" height="500" fill={`url(#${floor})`} opacity="0.55" />
    </svg>
  )
}

function ThumbAliDoro() {
  const id: MiniGameId = 'ali-doro'
  const sky = uid(id, 'sky')
  const floor = uid(id, 'floor')
  const eagle = uid(id, 'eagle')
  return (
    <svg className="mg-thumb" viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ali d'Oro">
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="50%" stopColor="#ea580c" />
          <stop offset="100%" stopColor="#431407" />
        </linearGradient>
        <linearGradient id={floor} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={eagle} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="40%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#${sky})`} />
      <ellipse cx="200" cy="180" rx="140" ry="90" fill="#fbbf24" opacity="0.25" />
      <path d="M0 420 L80 300 L140 380 L220 260 L300 360 L360 290 L400 400 L400 500 L0 500 Z" fill="#1c1917" opacity="0.85" />
      <path d="M0 450 L60 360 L120 420 L200 320 L280 400 L340 340 L400 430 L400 500 L0 500 Z" fill="#292524" />
      <path d="M80 340 Q140 220 210 160" stroke="#fde68a" strokeWidth="8" fill="none" opacity="0.55" strokeLinecap="round" />
      <path d="M80 340 Q140 220 210 160" stroke="#fff" strokeWidth="2.5" fill="none" opacity="0.4" strokeLinecap="round" />
      <g transform="translate(230 150) rotate(-12)">
        <path d="M0 0 C-90 -40 -130 10 -150 40 C-100 20 -50 30 0 20 Z" fill={`url(#${eagle})`} stroke="#fef3c7" strokeWidth="2" />
        <path d="M0 0 C90 -35 130 15 155 45 C100 22 50 32 0 20 Z" fill={`url(#${eagle})`} stroke="#fef3c7" strokeWidth="2" />
        <ellipse cx="0" cy="28" rx="28" ry="40" fill={`url(#${eagle})`} />
        <circle cx="8" cy="-8" r="18" fill="#fde68a" />
        <circle cx="14" cy="-10" r="4" fill="#0f172a" />
        <circle cx="15" cy="-11" r="1.5" fill="#fbbf24" />
        <path d="M22 -8 L42 -4 L22 2 Z" fill="#ea580c" />
        <path d="M-100 0 Q-60 -25 -20 5" stroke="#fff" strokeWidth="4" fill="none" opacity="0.55" strokeLinecap="round" />
        <circle cx="-72" cy="2" r="14" fill="#fef3c7" stroke="#b45309" strokeWidth="1.5" />
        <text x="-72" y="3" textAnchor="middle" dominantBaseline="central" fill="#78350f" fontSize="16" fontWeight="700" fontFamily="Georgia,serif">
          7
        </text>
      </g>
      <rect width="400" height="500" fill={`url(#${floor})`} opacity="0.4" />
    </svg>
  )
}

function ThumbCaduta() {
  const id: MiniGameId = 'caduta-doro'
  const night = uid(id, 'night')
  const glow = uid(id, 'glow')
  const floor = uid(id, 'floor')
  const soft = uid(id, 'soft')
  const ball = uid(id, 'ball')
  return (
    <svg className="mg-thumb" viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Caduta d'Oro">
      <defs>
        <radialGradient id={night} cx="50%" cy="42%" r="70%">
          <stop offset="0%" stopColor="#3b1d6e" />
          <stop offset="55%" stopColor="#1a0f32" />
          <stop offset="100%" stopColor="#07050f" />
        </radialGradient>
        <radialGradient id={glow} cx="50%" cy="45%" r="40%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#fbbf24" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={floor} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={ball} x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="40%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <filter id={soft} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <rect width="400" height="500" fill={`url(#${night})`} />
      <ellipse cx="200" cy="210" rx="150" ry="120" fill={`url(#${glow})`} />
      <g fill="#f59e0b" stroke="#fef3c7" strokeWidth="1">
        {[0, 1, 2, 3, 4, 5].map((row) =>
          Array.from({ length: row + 3 }, (_, i) => {
            const x = 200 - ((row + 2) * 22) / 2 + i * 22
            const y = 120 + row * 36
            return <circle key={`${row}-${i}`} cx={x} cy={y} r="5" />
          }),
        )}
      </g>
      <path d="M200 70 Q230 150 185 230 Q160 280 210 340" stroke="#fde68a" strokeWidth="6" fill="none" opacity="0.45" strokeLinecap="round" />
      <g transform="translate(200 175)">
        <circle cx="4" cy="28" r="28" fill="#000" opacity="0.35" filter={`url(#${soft})`} />
        <circle cx="0" cy="0" r="34" fill={`url(#${ball})`} stroke="#fef9c3" strokeWidth="2" />
        <ellipse cx="-10" cy="-12" rx="12" ry="8" fill="#fff" opacity="0.75" />
        <text x="0" y="2" textAnchor="middle" dominantBaseline="central" fill="#78350f" fontSize="26" fontWeight="700" fontFamily="Georgia,serif">
          7
        </text>
      </g>
      <g fontFamily="system-ui,sans-serif" fontWeight="800" fontSize="13" textAnchor="middle">
        <rect x="48" y="400" width="58" height="36" rx="6" fill="#7f1d1d" />
        <text x="77" y="423" fill="#fca5a5">
          x0.2
        </text>
        <rect x="118" y="400" width="58" height="36" rx="6" fill="#1e3a8a" />
        <text x="147" y="423" fill="#93c5fd">
          x1
        </text>
        <rect x="188" y="400" width="58" height="36" rx="6" fill="#166534" />
        <text x="217" y="423" fill="#86efac">
          x5
        </text>
        <rect x="258" y="400" width="58" height="36" rx="6" fill="#854d0e" />
        <text x="287" y="423" fill="#fde68a">
          x10
        </text>
      </g>
      <rect width="400" height="500" fill={`url(#${floor})`} opacity="0.55" />
    </svg>
  )
}

const THUMBS: Record<MiniGameId, () => React.ReactElement> = {
  blackjack: ThumbBlackjack,
  'cristallo-del-destino': ThumbCristallo,
  'strada-del-gallo': ThumbGallo,
  'ali-doro': ThumbAliDoro,
  'caduta-doro': ThumbCaduta,
}

export function GameThumb({ id, className }: GameThumbProps) {
  const Thumb = THUMBS[id]
  if (!Thumb) return null
  if (!className) return <Thumb />
  return (
    <div className={className} style={{ width: '100%', height: '100%' }}>
      <Thumb />
    </div>
  )
}

export function isMiniGameThumbId(id: string): id is MiniGameId {
  return id in THUMBS
}

export function miniIdFromCatalogId(catalogId: string): MiniGameId | null {
  if (!catalogId.startsWith('mini:')) return null
  const raw = catalogId.slice(5)
  return isMiniGameThumbId(raw) ? raw : null
}
