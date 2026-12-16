/** Cielo + nuvole multi-lobo Bezier con highlight/ombra (non ovali flat). */

export function SkyGradient() {
  return (
    <div className="ali-sky-grad" aria-hidden>
      <div className="ali-sky-haze" />
    </div>
  )
}

type CloudSpec = {
  className: string
  gid: string
  body: string
  lobes: string[]
  highlight: string
  shade: string
  wisps: string[]
}

function SoftCloud({ className, gid, body, lobes, highlight, shade, wisps }: CloudSpec) {
  return (
    <svg className={className} viewBox="0 0 260 110" preserveAspectRatio="xMidYMid meet" aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0.2" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="35%" stopColor="#ffffff" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`${gid}Hi`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${gid}Sh`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748b" stopOpacity="0" />
          <stop offset="100%" stopColor="#334155" stopOpacity="0.38" />
        </linearGradient>
      </defs>
      <path d={body} fill={`url(#${gid})`} />
      {lobes.map((d, i) => (
        <path key={i} d={d} fill="#ffffff" opacity={0.55 - i * 0.08} />
      ))}
      <path d={highlight} fill={`url(#${gid}Hi)`} />
      <path d={shade} fill={`url(#${gid}Sh)`} />
      {wisps.map((d, i) => (
        <path key={`w${i}`} d={d} fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.18" strokeLinecap="round" />
      ))}
    </svg>
  )
}

const CLOUDS: CloudSpec[] = [
  {
    className: 'ali-cloud c1',
    gid: 'aliC1',
    body: 'M30 68 C18 52 28 34 52 36 C58 18 88 14 110 30 C128 12 162 16 178 38 C200 30 228 44 222 64 C230 82 198 92 172 82 C150 98 112 100 86 86 C58 98 28 88 30 68 Z',
    lobes: [
      'M70 40 C82 24 108 22 122 38 C108 30 88 30 70 40 Z',
      'M130 36 C142 22 168 24 178 40 C164 32 144 32 130 36 Z',
    ],
    highlight: 'M48 38 C78 22 120 20 158 36 C120 26 82 28 48 38 Z',
    shade: 'M40 74 C80 88 130 90 180 76 C130 88 85 88 40 74 Z',
    wisps: ['M55 48 C70 42 90 44 105 50', 'M125 46 C145 40 165 44 180 52'],
  },
  {
    className: 'ali-cloud c2',
    gid: 'aliC2',
    body: 'M36 64 C24 48 40 30 64 34 C76 16 110 14 128 34 C148 18 180 24 190 46 C210 40 236 54 228 70 C222 86 190 88 168 78 C144 92 104 90 78 78 C54 90 30 80 36 64 Z',
    lobes: ['M88 36 C100 22 124 22 136 38 C120 30 102 30 88 36 Z'],
    highlight: 'M55 36 C85 20 125 20 155 36 C120 26 85 28 55 36 Z',
    shade: 'M48 70 C90 82 140 82 185 70 C140 80 95 80 48 70 Z',
    wisps: ['M60 46 C80 40 100 42 118 48'],
  },
  {
    className: 'ali-cloud c3',
    gid: 'aliC3',
    body: 'M22 66 C12 50 26 32 50 36 C62 18 96 16 114 34 C134 18 166 22 176 44 C196 38 220 52 212 68 C206 84 174 86 152 76 C128 90 88 88 62 76 C40 88 18 80 22 66 Z',
    lobes: [
      'M78 34 C90 20 114 20 126 36 C110 28 92 28 78 34 Z',
      'M140 38 C152 26 172 28 180 42 C166 34 150 34 140 38 Z',
    ],
    highlight: 'M42 38 C72 22 112 20 148 36 C110 26 75 28 42 38 Z',
    shade: 'M34 72 C78 86 130 86 178 72 C130 84 82 84 34 72 Z',
    wisps: ['M50 48 C70 42 95 44 115 52', 'M130 50 C150 44 170 48 185 56'],
  },
  {
    className: 'ali-cloud c4',
    gid: 'aliC4',
    body: 'M18 62 C8 44 28 26 56 30 C70 12 108 10 128 30 C150 12 188 18 200 42 C220 36 248 52 238 68 C230 84 194 86 170 76 C144 92 100 90 72 76 C46 90 14 78 18 62 Z',
    lobes: ['M95 32 C110 16 140 16 152 36 C135 26 112 26 95 32 Z'],
    highlight: 'M40 34 C80 16 130 14 170 34 C125 22 85 24 40 34 Z',
    shade: 'M30 68 C80 84 140 84 195 68 C140 80 85 80 30 68 Z',
    wisps: ['M55 44 C85 36 115 38 140 48'],
  },
  {
    className: 'ali-cloud c5',
    gid: 'aliC5',
    body: 'M28 64 C18 48 34 30 58 34 C72 16 104 14 122 34 C140 20 170 26 180 46 C198 40 222 54 214 68 C208 82 178 84 158 74 C136 88 98 86 74 74 C52 86 24 78 28 64 Z',
    lobes: ['M85 34 C98 20 122 22 132 38 C116 30 98 30 85 34 Z'],
    highlight: 'M48 36 C78 22 115 22 145 36 C110 28 80 28 48 36 Z',
    shade: 'M38 70 C78 82 125 82 170 70 C125 80 82 80 38 70 Z',
    wisps: ['M58 48 C78 42 100 44 118 52'],
  },
  {
    className: 'ali-cloud c6',
    gid: 'aliC6',
    body: 'M24 60 C14 44 32 26 56 30 C70 12 102 10 120 30 C138 16 168 22 178 44 C196 38 218 52 210 66 C204 80 174 82 154 72 C130 86 92 84 68 72 C46 84 20 74 24 60 Z',
    lobes: [
      'M80 32 C92 18 116 18 128 34 C112 26 94 26 80 32 Z',
      'M135 36 C148 24 168 26 176 40 C162 32 146 32 135 36 Z',
    ],
    highlight: 'M44 34 C74 18 115 16 150 34 C112 24 78 26 44 34 Z',
    shade: 'M32 66 C74 80 125 80 172 66 C125 78 80 78 32 66 Z',
    wisps: ['M52 46 C72 40 95 42 112 50', 'M125 48 C145 42 165 46 180 54'],
  },
]

export function SoftClouds() {
  return (
    <div className="ali-clouds-layer" aria-hidden>
      {CLOUDS.map((c) => (
        <SoftCloud key={c.gid} {...c} />
      ))}
    </div>
  )
}
