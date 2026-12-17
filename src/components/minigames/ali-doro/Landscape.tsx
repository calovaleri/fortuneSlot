/**
 * Montagne texture + prato con ciuffi + alberi.
 * Parallasse via --ali-alt.
 */

import { AtmosphereBand, CosmicSpace } from './SpaceLayer'
import { SkyGradient, SoftClouds } from './SkyClouds'

function Tree({ x, scale = 1 }: { x: number; scale?: number }) {
  return (
    <g transform={`translate(${x} 0) scale(${scale})`}>
      <path d="M-5 -4 C-6 -22 -4 -38 -3 -50 L3 -50 C4 -38 6 -22 5 -4 Z" fill="#3f2a14" />
      <path d="M-1 -10 C-1.5 -28 -1 -42 0 -48" fill="none" stroke="#2a1a0c" strokeWidth="1.2" opacity="0.55" />
      <path d="M2 -12 C2.5 -28 2 -40 1.5 -46" fill="none" stroke="#5c3d1e" strokeWidth="0.8" opacity="0.45" />
      <path
        d="M0 -48 C-20 -52 -32 -40 -28 -26 C-36 -28 -42 -18 -36 -10 C-28 -4 -10 -6 0 -4 C12 -6 30 -4 36 -12 C42 -20 34 -30 26 -28 C30 -42 16 -52 0 -48 Z"
        fill="#14532d"
      />
      <path
        d="M-6 -62 C-20 -66 -30 -54 -26 -42 C-20 -36 -6 -38 0 -36 C10 -38 22 -36 24 -46 C26 -58 12 -64 -6 -62 Z"
        fill="#166534"
      />
      <path
        d="M0 -76 C-12 -80 -18 -70 -14 -58 C-8 -52 2 -54 8 -56 C14 -60 16 -70 8 -76 C4 -80 2 -78 0 -76 Z"
        fill="#15803d"
      />
      <path
        d="M-2 -86 C-10 -90 -12 -80 -8 -72 C-4 -68 4 -70 6 -76 C8 -84 2 -88 -2 -86 Z"
        fill="#22c55e"
      />
      <ellipse cx="-10" cy="-46" rx="7" ry="4.5" fill="#4ade80" opacity="0.3" />
      <ellipse cx="8" cy="-66" rx="5.5" ry="3.5" fill="#86efac" opacity="0.32" />
      <path d="M-12 -52 Q-2 -58 8 -52" fill="none" stroke="#4ade80" strokeWidth="0.9" opacity="0.35" />
    </g>
  )
}

function GrassTuft({ x, y, s = 1, tone = '#14532d' }: { x: number; y: number; s?: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={tone} strokeLinecap="round">
      <path d="M0 0 C-1.5 -12 -2 -22 1 -32" strokeWidth="2.4" />
      <path d="M0 0 C-6 -10 -11 -20 -10 -30" strokeWidth="2" opacity="0.95" />
      <path d="M0 0 C5 -11 9 -21 8 -31" strokeWidth="2.1" opacity="0.95" />
      <path d="M0 0 C1 -14 3 -24 2 -34" strokeWidth="1.7" opacity="0.8" />
      <path d="M0 0 C-8 -6 -13 -12 -16 -18" strokeWidth="1.6" opacity="0.7" />
      <path d="M0 0 C7 -7 12 -13 15 -19" strokeWidth="1.5" opacity="0.65" />
      <path d="M0 0 C-3 -8 -4 -14 -2 -20" stroke="#22c55e" strokeWidth="1.2" opacity="0.55" />
    </g>
  )
}

export function LayeredMountains() {
  return (
    <div className="ali-mountains-stack" aria-hidden>
      {/* L1 — foschia; neve attaccata alle cime del path */}
      <svg className="ali-mtn l1" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <defs>
          <linearGradient id="aliMtnFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a8bdd8" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#7a90b0" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#4a5f7c" stopOpacity="0.75" />
          </linearGradient>
        </defs>
        <path
          d="M0 420 L0 250 C60 215 110 165 185 180 C250 120 325 90 400 140 C470 80 545 70 620 130 C700 75 775 90 850 150 C930 100 1005 120 1080 170 C1140 140 1180 155 1200 180 L1200 420 Z"
          fill="url(#aliMtnFar)"
        />
      </svg>

      {/* L2 — creste, ombre di faccia, hatch rocce */}
      <svg className="ali-mtn l2" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <defs>
          <linearGradient id="aliMtnMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6d829e" />
            <stop offset="40%" stopColor="#3f536e" />
            <stop offset="100%" stopColor="#1a2436" />
          </linearGradient>
        </defs>
        <path
          d="M0 420 L0 280 C85 245 155 190 245 215 C330 150 420 125 510 180 C600 115 690 140 780 200 C880 135 980 160 1200 230 L1200 420 Z"
          fill="url(#aliMtnMid)"
        />
        {/* Neve sulle cime L2 (picchi del path: ~380/150, ~640/115, ~930/135) */}
        <path
          d="M350 155 L380 148 L410 168 L395 172 L380 158 L365 170 Z"
          fill="#f8fafc"
          opacity="0.85"
        />
        <path
          d="M600 130 L640 112 L680 145 L660 148 L640 125 L620 142 Z"
          fill="#ffffff"
          opacity="0.8"
        />
        <path
          d="M890 155 L930 138 L970 175 L950 178 L930 150 L910 170 Z"
          fill="#e2e8f0"
          opacity="0.75"
        />
        {/* Ombra di versante allineata alle creste */}
        <path
          d="M380 150 L410 170 L430 230 L400 245 L380 200 Z"
          fill="#0f172a"
          opacity="0.35"
        />
        <path
          d="M640 115 L680 145 L710 220 L675 235 L640 180 Z"
          fill="#0f172a"
          opacity="0.38"
        />
        <path
          d="M930 140 L970 175 L995 235 L960 248 L930 195 Z"
          fill="#0f172a"
          opacity="0.32"
        />
        {/* Hatch roccioso sulle facce */}
        <g stroke="#94a3b8" strokeWidth="1.7" fill="none" opacity="0.4" strokeLinecap="round">
          <path d="M200 270 C230 245 250 240 280 255" />
          <path d="M220 295 C255 265 280 260 310 275" />
          <path d="M400 200 C420 185 445 190 465 210" />
          <path d="M480 250 C520 220 550 215 585 235" />
          <path d="M500 280 C545 245 580 240 620 260" />
          <path d="M660 170 C690 150 720 155 745 180" />
          <path d="M780 245 C820 215 855 210 890 230" />
          <path d="M800 275 C845 240 885 235 925 255" />
          <path d="M950 185 C975 165 1000 170 1020 195" />
        </g>
      </svg>

      {/* L3 — vicino, pattern rocce + cliff + pini */}
      <svg className="ali-mtn l3" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <defs>
          <linearGradient id="aliMtnNear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#556379" />
            <stop offset="35%" stopColor="#2a3548" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
        </defs>
        <path
          d="M0 420 L0 300 C75 270 145 220 235 250 C320 195 410 175 500 230 C580 180 670 195 760 250 C850 205 940 230 1030 270 C1100 250 1155 260 1200 280 L1200 420 Z"
          fill="url(#aliMtnNear)"
        />
        {/* Rocce grandi con bordo chiaro (leggibili a distanza) */}
        <path d="M155 285 C175 240 220 235 255 260 C270 285 255 315 220 325 C180 330 150 310 155 285 Z" fill="#334155" stroke="#94a3b8" strokeWidth="1.4" opacity="0.85" />
        <path d="M270 300 C290 265 335 260 365 290 C375 315 350 340 315 345 C280 348 260 325 270 300 Z" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" opacity="0.8" />
        <path d="M420 255 C460 200 540 195 585 250 C590 280 555 305 510 310 C455 312 415 285 420 255 Z" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" opacity="0.85" />
        <path d="M580 285 C605 245 660 240 695 275 C700 305 665 330 620 332 C585 330 565 310 580 285 Z" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" opacity="0.8" />
        <path d="M760 275 C800 220 880 215 920 270 C925 300 880 325 830 328 C780 330 745 305 760 275 Z" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" opacity="0.85" />
        <path d="M940 300 C970 265 1020 260 1050 295 C1055 325 1015 350 970 348 C940 345 925 325 940 300 Z" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" opacity="0.8" />
        {/* Hatch sulle rocce — tratti corti e densi */}
        <g stroke="#e2e8f0" strokeWidth="2" fill="none" opacity="0.55" strokeLinecap="round">
          <path d="M170 270 C190 255 210 252 230 262" />
          <path d="M175 290 C198 272 220 270 245 285" />
          <path d="M185 310 C210 292 235 290 260 305" />
          <path d="M290 285 C315 268 340 266 360 282" />
          <path d="M300 310 C328 290 355 288 380 305" />
          <path d="M445 235 C480 212 520 210 555 235" />
          <path d="M455 260 C495 235 535 232 575 258" />
          <path d="M465 285 C510 258 550 255 590 280" />
          <path d="M600 270 C630 250 660 248 685 268" />
          <path d="M610 295 C645 272 675 270 700 292" />
          <path d="M785 250 C825 225 870 222 910 248" />
          <path d="M795 275 C840 248 885 245 925 272" />
          <path d="M805 300 C850 272 895 270 940 298" />
          <path d="M960 285 C990 268 1015 266 1040 285" />
          <path d="M970 310 C1000 290 1025 288 1050 308" />
        </g>
        {/* Pini cresta */}
        <g fill="#14532d" opacity="0.75">
          {[
            [220, 248],
            [245, 244],
            [268, 250],
            [505, 228],
            [528, 224],
            [555, 230],
            [840, 252],
            [865, 248],
            [890, 254],
            [1005, 268],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <path d={`M${cx} ${cy - 10} L${cx - 6} ${cy + 4} L${cx + 6} ${cy + 4} Z`} />
              <path d={`M${cx} ${cy - 18} L${cx - 4.5} ${cy - 4} L${cx + 4.5} ${cy - 4} Z`} />
              <rect x={cx - 1.2} y={cy + 2} width="2.4" height="6" fill="#3f2a14" />
            </g>
          ))}
        </g>
      </svg>

      {/* L4 — colline */}
      <svg className="ali-mtn l4" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <defs>
          <linearGradient id="aliHills" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a8a42" />
            <stop offset="50%" stopColor="#0d5228" />
            <stop offset="100%" stopColor="#052e16" />
          </linearGradient>
        </defs>
        <path
          d="M0 420 L0 340 C110 310 230 295 360 320 C500 290 640 300 780 330 C920 300 1060 320 1200 345 L1200 420 Z"
          fill="url(#aliHills)"
        />
        <g stroke="#14532d" strokeWidth="1.3" fill="none" opacity="0.45">
          {Array.from({ length: 22 }, (_, i) => {
            const x = 30 + i * 54
            return (
              <path
                key={i}
                d={`M${x} 355 Q${x + 6} 342 ${x + 2} 330 M${x + 14} 358 Q${x + 20} 344 ${x + 16} 332`}
              />
            )
          })}
        </g>
      </svg>
    </div>
  )
}

export function MeadowAndTrees() {
  const tufts: Array<[number, number, number, string]> = []
  for (let i = 0; i < 36; i++) {
    const x = 25 + i * 33 + (i % 3) * 4
    const y = 108 + (i % 4) * 10 + (i % 2) * 4
    const s = 0.75 + (i % 5) * 0.1
    const tones = ['#14532d', '#166534', '#15803d', '#0f766e']
    tufts.push([x, y, s, tones[i % tones.length]!])
  }
  for (let i = 0; i < 16; i++) {
    tufts.push([60 + i * 70, 155 + (i % 3) * 8, 0.7 + (i % 3) * 0.1, '#14532d'])
  }

  return (
    <div className="ali-meadow" aria-hidden>
      <svg className="ali-meadow-svg" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="aliGrass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="30%" stopColor="#22c55e" />
            <stop offset="65%" stopColor="#15803d" />
            <stop offset="100%" stopColor="#14532d" />
          </linearGradient>
          <linearGradient id="aliGrassShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#052e16" stopOpacity="0" />
            <stop offset="100%" stopColor="#052e16" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <path
          d="M0 220 L0 92 C120 52 260 70 400 55 C540 40 680 75 820 50 C960 28 1080 60 1200 45 L1200 220 Z"
          fill="url(#aliGrass)"
        />
        <path
          d="M0 220 L0 155 C250 145 550 165 850 150 C1050 140 1150 155 1200 148 L1200 220 Z"
          fill="url(#aliGrassShade)"
        />
        <g stroke="#166534" strokeWidth="1.2" fill="none" opacity="0.42">
          {Array.from({ length: 48 }, (_, i) => {
            const x = 12 + i * 25
            const y = 95 + (i % 6) * 5
            return (
              <path
                key={i}
                d={`M${x} ${y} Q${x - 4} ${y - 14} ${x + 1} ${y - 24} M${x} ${y} Q${x + 5} ${y - 12} ${x + 4} ${y - 22}`}
              />
            )
          })}
        </g>
        {tufts.map(([x, y, s, tone], i) => (
          <GrassTuft key={i} x={x} y={y} s={s} tone={tone} />
        ))}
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
      <CosmicSpace />
      <SkyGradient />
      <AtmosphereBand />
      <SoftClouds />
      <LayeredMountains />
      <MeadowAndTrees />
      <div className="ali-speed-lines" aria-hidden>
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} style={{ ['--i' as string]: i }} />
        ))}
      </div>
    </div>
  )
}
