/** Layer alta quota: fascia atmosferica + spazio cosmico (stelle, nebulose, pianeti). */

export function AtmosphereBand() {
  return (
    <div className="ali-atmo-band" aria-hidden>
      <svg className="ali-atmo-svg" viewBox="0 0 1200 280" preserveAspectRatio="none">
        <defs>
          <linearGradient id="aliAtmoGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0b1220" stopOpacity="0" />
            <stop offset="35%" stopColor="#1e3a8a" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#7c3aed" stopOpacity="0.45" />
            <stop offset="72%" stopColor="#38bdf8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#f0abfc" stopOpacity="0.15" />
          </linearGradient>
          <radialGradient id="aliAtmoBloom" cx="50%" cy="60%" r="55%">
            <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.55" />
            <stop offset="45%" stopColor="#818cf8" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="280" fill="url(#aliAtmoGlow)" />
        <ellipse cx="600" cy="200" rx="520" ry="90" fill="url(#aliAtmoBloom)" />
        <path
          d="M0 168 C180 140 360 190 540 155 C720 120 900 175 1200 148 L1200 280 L0 280 Z"
          fill="#38bdf8"
          opacity="0.12"
        />
      </svg>
    </div>
  )
}

function starField(seed: number, count: number, w = 1200, h = 800) {
  const pts: Array<{ x: number; y: number; r: number; o: number }> = []
  let s = seed
  const rnd = () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
  for (let i = 0; i < count; i += 1) {
    pts.push({
      x: rnd() * w,
      y: rnd() * h,
      r: 0.5 + rnd() * 1.8,
      o: 0.35 + rnd() * 0.65,
    })
  }
  return pts
}

const STARS_A = starField(42, 90)
const STARS_B = starField(99, 55)

export function CosmicSpace() {
  return (
    <div className="ali-space" aria-hidden>
      <svg className="ali-space-svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="aliSpaceBg" cx="40%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="40%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
          <radialGradient id="aliNebulaA" cx="30%" cy="40%" r="45%">
            <stop offset="0%" stopColor="#c084fc" stopOpacity="0.55" />
            <stop offset="40%" stopColor="#6366f1" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="aliNebulaB" cx="75%" cy="55%" r="40%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#2563eb" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="aliNebulaC" cx="55%" cy="20%" r="35%">
            <stop offset="0%" stopColor="#f472b6" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#f472b6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="aliPlanetBody" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="35%" stopColor="#f59e0b" />
            <stop offset="70%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#451a03" />
          </radialGradient>
          <radialGradient id="aliPlanetHi" cx="30%" cy="28%" r="45%">
            <stop offset="0%" stopColor="#fff7ed" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#fff7ed" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="aliRing" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0" />
            <stop offset="30%" stopColor="#fbbf24" stopOpacity="0.7" />
            <stop offset="70%" stopColor="#f59e0b" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="1200" height="800" fill="url(#aliSpaceBg)" />
        <ellipse cx="320" cy="280" rx="380" ry="220" fill="url(#aliNebulaA)" />
        <ellipse cx="920" cy="420" rx="320" ry="200" fill="url(#aliNebulaB)" />
        <ellipse cx="640" cy="120" rx="280" ry="160" fill="url(#aliNebulaC)" />

        {STARS_A.map((p, i) => (
          <circle key={`a${i}`} cx={p.x} cy={p.y} r={p.r} fill="#e2e8f0" opacity={p.o} />
        ))}
        {STARS_B.map((p, i) => (
          <circle
            key={`b${i}`}
            className="ali-star-twinkle"
            cx={p.x}
            cy={p.y}
            r={p.r * 1.2}
            fill="#fef9c3"
            opacity={p.o}
            style={{ animationDelay: `${(i % 7) * 0.35}s` }}
          />
        ))}

        {/* Pianeta dorato con anello */}
        <g transform="translate(980 160)">
          <ellipse cx="0" cy="8" rx="78" ry="14" fill="url(#aliRing)" opacity="0.85" />
          <circle cx="0" cy="0" r="42" fill="url(#aliPlanetBody)" />
          <circle cx="0" cy="0" r="42" fill="url(#aliPlanetHi)" />
          <path
            d="M-30 -8 C-10 -18 15 -14 32 -4"
            fill="none"
            stroke="#78350f"
            strokeWidth="3"
            opacity="0.35"
          />
          <path
            d="M-28 10 C-5 4 18 8 30 16"
            fill="none"
            stroke="#92400e"
            strokeWidth="2.5"
            opacity="0.3"
          />
          <ellipse cx="0" cy="8" rx="78" ry="14" fill="none" stroke="#fde68a" strokeWidth="1.2" opacity="0.35" />
        </g>

        {/* Pianeta lontano freddo */}
        <g transform="translate(160 520)">
          <circle cx="0" cy="0" r="28" fill="#312e81" />
          <circle cx="-6" cy="-6" r="28" fill="#a5b4fc" opacity="0.25" />
          <circle cx="-8" cy="-10" r="6" fill="#e0e7ff" opacity="0.35" />
        </g>

        {/* Galassia remota */}
        <g transform="translate(200 140)" opacity="0.55">
          <ellipse cx="0" cy="0" rx="55" ry="18" fill="#c4b5fd" opacity="0.35" />
          <ellipse cx="0" cy="0" rx="38" ry="10" fill="#ddd6fe" opacity="0.45" transform="rotate(-25)" />
          <circle cx="0" cy="0" r="5" fill="#f5f3ff" />
        </g>
      </svg>
    </div>
  )
}
