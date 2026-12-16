/**
 * Montagne a 4 strati + prato con alberi.
 * Parallasse via --ali-alt (0→1) impostato dal parent.
 * Gradienti definiti in ogni SVG (scope sicuro cross-browser).
 */

import { SkyGradient, SoftClouds } from './SkyClouds'

function Tree({ x, scale = 1 }: { x: number; scale?: number }) {
  const s = scale
  return (
    <g transform={`translate(${x} 0) scale(${s})`}>
      <rect x="-4" y="-28" width="8" height="32" rx="1.5" fill="#3f2a14" />
      <ellipse cx="0" cy="-48" rx="22" ry="26" fill="#14532d" />
      <ellipse cx="-8" cy="-58" rx="14" ry="16" fill="#166534" />
      <ellipse cx="9" cy="-56" rx="13" ry="15" fill="#15803d" />
      <ellipse cx="0" cy="-68" rx="11" ry="13" fill="#22c55e" />
      <ellipse cx="-4" cy="-40" rx="8" ry="6" fill="#4ade80" opacity="0.35" />
    </g>
  )
}

export function LayeredMountains() {
  return (
    <div className="ali-mountains-stack" aria-hidden>
      {/* Layer 1 — lontano, foschia */}
      <svg
        className="ali-mtn l1"
        viewBox="0 0 1200 420"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden
      >
        <defs>
          <linearGradient id="aliMtnFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c9cbf" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#3d4f6f" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <path
          d="M0 420 L0 250 C80 210 140 160 220 190 C300 120 380 90 460 150 C540 70 620 100 700 160 C780 90 860 130 940 180 C1020 120 1100 160 1200 200 L1200 420 Z"
          fill="url(#aliMtnFar)"
        />
      </svg>

      {/* Layer 2 — medio */}
      <svg
        className="ali-mtn l2"
        viewBox="0 0 1200 420"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden
      >
        <defs>
          <linearGradient id="aliMtnMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5b6e8c" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        <path
          d="M0 420 L0 280 C100 240 180 180 280 210 C360 140 450 120 540 180 C630 110 720 140 820 200 C920 130 1020 170 1200 230 L1200 420 Z"
          fill="url(#aliMtnMid)"
        />
        <path
          d="M300 210 L340 150 L380 210"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="2"
          opacity="0.25"
        />
        <path
          d="M620 160 L670 95 L720 170"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="2"
          opacity="0.2"
        />
      </svg>

      {/* Layer 3 — vicino, creste + texture */}
      <svg
        className="ali-mtn l3"
        viewBox="0 0 1200 420"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden
      >
        <defs>
          <linearGradient id="aliMtnNear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="55%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        <path
          d="M0 420 L0 300 C90 270 160 220 250 250 C340 190 430 170 520 230 C600 175 690 195 780 250 C870 200 960 230 1050 270 C1120 250 1160 260 1200 280 L1200 420 Z"
          fill="url(#aliMtnNear)"
        />
        <path d="M200 260 L230 210 L260 265" fill="#0f172a" opacity="0.35" />
        <path d="M480 235 L520 175 L560 245" fill="#0f172a" opacity="0.4" />
        <path d="M820 255 L860 195 L900 265" fill="#0f172a" opacity="0.35" />
        <g opacity="0.55" fill="#14532d">
          <ellipse cx="240" cy="248" rx="8" ry="14" />
          <ellipse cx="520" cy="228" rx="7" ry="12" />
          <ellipse cx="850" cy="248" rx="9" ry="15" />
          <ellipse cx="980" cy="262" rx="6" ry="11" />
        </g>
      </svg>

      {/* Layer 4 — colline verdi primo piano */}
      <svg
        className="ali-mtn l4"
        viewBox="0 0 1200 420"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden
      >
        <defs>
          <linearGradient id="aliHills" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#166534" />
            <stop offset="100%" stopColor="#052e16" />
          </linearGradient>
        </defs>
        <path
          d="M0 420 L0 340 C120 310 240 300 360 320 C500 290 640 300 780 330 C920 300 1060 320 1200 345 L1200 420 Z"
          fill="url(#aliHills)"
        />
      </svg>
    </div>
  )
}

export function MeadowAndTrees() {
  return (
    <div className="ali-meadow" aria-hidden>
      <svg
        className="ali-meadow-svg"
        viewBox="0 0 1200 220"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id="aliGrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="40%" stopColor="#16a34a" />
            <stop offset="100%" stopColor="#14532d" />
          </linearGradient>
        </defs>
        <path
          d="M0 220 L0 90 C140 50 280 70 420 55 C560 40 700 75 840 50 C980 30 1100 60 1200 45 L1200 220 Z"
          fill="url(#aliGrass)"
        />
        <g stroke="#166534" strokeWidth="1.4" fill="none" opacity="0.45">
          {Array.from({ length: 28 }, (_, i) => {
            const x = 30 + i * 42
            return (
              <path
                key={i}
                d={`M${x} 110 Q${x - 4} 96 ${x} 88 M${x} 110 Q${x + 5} 95 ${x + 2} 86`}
              />
            )
          })}
        </g>
        <g transform="translate(0 118)">
          <Tree x={200} scale={1.05} />
          <Tree x={320} scale={0.85} />
          <Tree x={440} scale={1.1} />
          <Tree x={560} scale={0.95} />
          <Tree x={700} scale={1.15} />
          <Tree x={820} scale={0.8} />
          <Tree x={940} scale={1.05} />
          <Tree x={1080} scale={0.9} />
        </g>
      </svg>
    </div>
  )
}

export function AliLandscape() {
  return (
    <div className="ali-parallax" aria-hidden>
      <SkyGradient />
      <SoftClouds />
      <LayeredMountains />
      <MeadowAndTrees />
    </div>
  )
}
