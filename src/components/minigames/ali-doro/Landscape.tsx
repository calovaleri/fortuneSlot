/**
 * Montagne texture + prato con ciuffi + alberi.
 * Parallasse via --ali-alt.
 */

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
        {/* Neve sulle creste reali (~325/90, ~545/70, ~775/90) */}
        <path d="M300 115 C325 88 355 88 380 120 L360 128 C345 108 325 108 310 122 Z" fill="#f8fafc" opacity="0.7" />
        <path d="M510 95 C545 68 580 72 610 118 L585 125 C565 95 540 92 520 112 Z" fill="#ffffff" opacity="0.65" />
        <path d="M740 115 C775 88 810 92 835 130 L815 135 C795 110 770 108 750 122 Z" fill="#e2e8f0" opacity="0.6" />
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
        {/* Facce in ombra — curve, non wedge geometrici */}
        <path
          d="M320 205 C350 160 380 155 405 210 C390 195 360 200 340 220 C330 215 325 210 320 205 Z"
          fill="#0f172a"
          opacity="0.4"
        />
        <path
          d="M630 165 C670 110 720 115 755 195 C730 170 690 175 660 200 C645 185 635 175 630 165 Z"
          fill="#0f172a"
          opacity="0.42"
        />
        <path
          d="M900 200 C940 155 985 160 1015 230 C990 210 955 215 925 240 C910 225 905 210 900 200 Z"
          fill="#0f172a"
          opacity="0.38"
        />
        {/* Hatch roccioso grande e visibile */}
        <g stroke="#94a3b8" strokeWidth="1.6" fill="none" opacity="0.35" strokeLinecap="round">
          <path d="M200 270 C230 245 250 240 280 255" />
          <path d="M220 295 C255 265 280 260 310 275" />
          <path d="M240 320 C280 290 310 285 345 300" />
          <path d="M480 250 C520 220 550 215 585 235" />
          <path d="M500 280 C545 245 580 240 620 260" />
          <path d="M530 310 C575 275 615 270 655 290" />
          <path d="M780 245 C820 215 855 210 890 230" />
          <path d="M800 275 C845 240 885 235 925 255" />
          <path d="M830 305 C880 270 920 265 960 285" />
        </g>
        {/* Cresta chiara */}
        <path d="M350 165 C380 135 415 140 440 180" fill="none" stroke="#cbd5e1" strokeWidth="2.2" opacity="0.4" />
        <path d="M670 125 C710 90 755 100 785 165" fill="none" stroke="#e2e8f0" strokeWidth="2" opacity="0.35" />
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
        {/* Rocce grandi irregolari (non pattern a scaglie) */}
        <path d="M160 290 C175 250 205 245 230 255 C245 270 240 295 220 310 C195 318 165 310 160 290 Z" fill="#1e293b" opacity="0.55" />
        <path d="M250 305 C265 275 295 270 320 290 C330 310 315 330 290 335 C265 338 245 325 250 305 Z" fill="#0f172a" opacity="0.5" />
        <path d="M430 265 C460 215 520 210 555 250 C560 275 535 295 500 300 C465 302 430 290 430 265 Z" fill="#1e293b" opacity="0.55" />
        <path d="M560 290 C580 255 620 250 650 275 C655 300 630 320 595 322 C570 320 550 310 560 290 Z" fill="#0f172a" opacity="0.48" />
        <path d="M770 285 C800 235 860 230 895 270 C900 295 870 315 835 318 C795 320 760 310 770 285 Z" fill="#1e293b" opacity="0.52" />
        <path d="M920 305 C945 275 985 270 1010 295 C1015 320 985 340 950 338 C925 335 910 325 920 305 Z" fill="#0f172a" opacity="0.48" />
        {/* Facce illuminate / ombra lungo le creste */}
        <path d="M200 255 C230 220 280 225 310 265 L280 275 C250 245 220 248 200 255 Z" fill="#64748b" opacity="0.28" />
        <path d="M480 210 C520 175 575 180 610 235 L575 245 C545 205 505 200 480 210 Z" fill="#64748b" opacity="0.25" />
        <path d="M810 235 C850 200 905 205 940 260 L905 268 C875 230 835 225 810 235 Z" fill="#64748b" opacity="0.25" />
        <g stroke="#94a3b8" strokeWidth="1.6" fill="none" opacity="0.38" strokeLinecap="round">
          <path d="M175 285 C200 260 225 255 250 270" />
          <path d="M195 310 C230 280 265 275 295 295" />
          <path d="M455 255 C495 225 535 220 575 245" />
          <path d="M485 290 C530 255 575 250 620 275" />
          <path d="M795 275 C840 245 880 240 920 265" />
          <path d="M825 310 C870 275 915 270 960 295" />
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
      <SkyGradient />
      <SoftClouds />
      <LayeredMountains />
      <MeadowAndTrees />
    </div>
  )
}
