/** Veicoli top-down cartooneschi 3D: gradienti, riflessi, ombre soft. */

import { useId } from 'react'

export type VehicleKind = 0 | 1 | 2 | 3

type VehicleProps = {
  color: string
  kind: VehicleKind
}

export function Vehicle({ color, kind }: VehicleProps) {
  if (kind === 1) return <Truck color={color} />
  if (kind === 2) return <Van color={color} />
  if (kind === 3) return <Bike color={color} />
  return <Car color={color} />
}

/** Lighten (amount>0) or darken (amount<0) a hex color. */
function shade(hex: string, amount: number): string {
  const raw = hex.replace('#', '')
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((c) => c + c)
          .join('')
      : raw.padEnd(6, '0').slice(0, 6)
  const num = Number.parseInt(full, 16)
  if (Number.isNaN(num)) return hex
  let r = (num >> 16) & 255
  let g = (num >> 8) & 255
  let b = num & 255
  if (amount >= 0) {
    r = Math.round(r + (255 - r) * amount)
    g = Math.round(g + (255 - g) * amount)
    b = Math.round(b + (255 - b) * amount)
  } else {
    const t = 1 + amount
    r = Math.max(0, Math.round(r * t))
    g = Math.max(0, Math.round(g * t))
    b = Math.max(0, Math.round(b * t))
  }
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

function SoftShadow({
  cx,
  cy,
  rx,
  ry,
  uid,
}: {
  cx: number
  cy: number
  rx: number
  ry: number
  uid: string
}) {
  return (
    <>
      <defs>
        <filter id={`vSh-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.8" />
        </filter>
      </defs>
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill="#000"
        opacity="0.48"
        filter={`url(#vSh-${uid})`}
      />
    </>
  )
}

function BodyPaint({
  uid,
  color,
  x,
  y,
  w,
  h,
  rx,
}: {
  uid: string
  color: string
  x: number
  y: number
  w: number
  h: number
  rx: number
}) {
  const light = shade(color, 0.55)
  const mid = shade(color, 0.08)
  const dark = shade(color, -0.42)
  const edge = shade(color, -0.62)
  return (
    <>
      <defs>
        <linearGradient id={`vBody-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={light} />
          <stop offset="22%" stopColor={mid} />
          <stop offset="72%" stopColor={dark} />
          <stop offset="100%" stopColor={edge} />
        </linearGradient>
        <linearGradient id={`vSide-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000" stopOpacity="0.28" />
          <stop offset="18%" stopColor="#000" stopOpacity="0" />
          <stop offset="82%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={`vShine-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="35%" stopColor="#fff" stopOpacity="0.38" />
          <stop offset="55%" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={`url(#vBody-${uid})`} stroke="#0f172a" strokeWidth="1.35" />
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={`url(#vSide-${uid})`} />
      <rect
        x={x + w * 0.12}
        y={y + 2}
        width={w * 0.22}
        height={h - 4}
        rx={Math.min(rx, 4)}
        fill={`url(#vShine-${uid})`}
      />
    </>
  )
}

function Windshield({
  uid,
  d,
  glass = '#7dd3fc',
}: {
  uid: string
  d: string
  glass?: string
}) {
  return (
    <>
      <defs>
        <linearGradient id={`vGlass-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="35%" stopColor={glass} />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
        <linearGradient id={`vRefl-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="40%" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#vGlass-${uid})`} stroke="#0c4a6e" strokeWidth="0.7" />
      <path d={d} fill={`url(#vRefl-${uid})`} />
    </>
  )
}

function Headlights({
  uid,
  x1,
  x2,
  y,
  w = 12,
  h = 7,
}: {
  uid: string
  x1: number
  x2: number
  y: number
  w?: number
  h?: number
}) {
  const id = `vLamp-${uid}`
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="45%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
      </defs>
      <rect x={x1} y={y} width={w} height={h} rx={2.5} fill={`url(#${id})`} stroke="#a16207" strokeWidth="0.45" />
      <rect x={x1 + 2} y={y + 1} width={w * 0.35} height={h * 0.35} rx={1} fill="#fff" opacity="0.7" />
      <rect x={x2} y={y} width={w} height={h} rx={2.5} fill={`url(#${id})`} stroke="#a16207" strokeWidth="0.45" />
      <rect x={x2 + 2} y={y + 1} width={w * 0.35} height={h * 0.35} rx={1} fill="#fff" opacity="0.7" />
    </>
  )
}

function Taillights({ x1, x2, y, w = 12, h = 6 }: { x1: number; x2: number; y: number; w?: number; h?: number }) {
  return (
    <>
      <rect x={x1} y={y} width={w} height={h} rx={2} fill="#ef4444" />
      <rect x={x1 + 1} y={y + 1} width={w * 0.4} height={2} rx={1} fill="#fecaca" opacity="0.7" />
      <rect x={x2} y={y} width={w} height={h} rx={2} fill="#ef4444" />
      <rect x={x2 + 1} y={y + 1} width={w * 0.4} height={2} rx={1} fill="#fecaca" opacity="0.7" />
    </>
  )
}

function Wheel({ x, y, w = 7, h = 16 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={2.5} fill="#0f172a" />
      <rect x={x + 1.2} y={y + 2} width={w * 0.35} height={h - 4} rx={1} fill="#334155" />
      <rect x={x + 1} y={y + h * 0.35} width={w - 2} height={2} rx={0.5} fill="#64748b" opacity="0.5" />
    </>
  )
}

function Plate({ x, y, w = 18, h = 6 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={1} fill="#f8fafc" stroke="#64748b" strokeWidth="0.5" />
      <rect x={x + 1} y={y + 1} width={3} height={h - 2} rx={0.4} fill="#1d4ed8" opacity="0.85" />
      <path
        d={`M${x + 5} ${y + h / 2} H${x + w - 2}`}
        stroke="#94a3b8"
        strokeWidth="1.2"
        strokeDasharray="2 1.5"
        opacity="0.7"
      />
    </>
  )
}

function Car({ color }: { color: string }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg className="cr-vehicle-svg" viewBox="-4 -2 78 132" width="56" height="96" overflow="visible" aria-hidden>
      <SoftShadow cx={35} cy={118} rx={28} ry={7} uid={uid} />
      <BodyPaint uid={uid} color={color} x={12} y={12} w={46} h={90} rx={14} />
      {/* Roof inset */}
      <rect x={18} y={38} width={34} height={40} rx={7} fill={shade(color, -0.2)} stroke="#0f172a" strokeWidth="0.8" opacity="0.55" />
      <Windshield uid={`${uid}f`} d="M20 40 L50 40 L46 56 L24 56 Z" />
      <Windshield uid={`${uid}r`} d="M24 62 L46 62 L50 76 L20 76 Z" glass="#38bdf8" />
      {/* Specular dash on windshield */}
      <path d="M26 43 L36 43 L34 50 L28 50 Z" fill="#fff" opacity="0.55" />
      <path d="M28 65 L38 65 L36 72 L30 72 Z" fill="#fff" opacity="0.35" />
      <Headlights uid={uid} x1={16} x2={42} y={14} />
      <Taillights x1={16} x2={42} y={94} />
      <Wheel x={6} y={30} />
      <Wheel x={57} y={30} />
      <Wheel x={6} y={74} />
      <Wheel x={57} y={74} />
      <Plate x={26} y={86} />
      {/* Bumper */}
      <rect x={18} y={20} width={34} height={4} rx={1.5} fill={shade(color, -0.45)} opacity="0.7" />
      <rect x={18} y={98} width={34} height={3.5} rx={1.5} fill={shade(color, -0.5)} opacity="0.75" />
    </svg>
  )
}

function Truck({ color }: { color: string }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg className="cr-vehicle-svg" viewBox="-4 -2 84 152" width="60" height="110" overflow="visible" aria-hidden>
      <SoftShadow cx={38} cy={138} rx={32} ry={7} uid={uid} />
      {/* Cargo bed */}
      <BodyPaint uid={`${uid}bed`} color={color} x={12} y={42} w={52} h={76} rx={5} />
      <path d="M16 52 H60 M16 68 H60 M16 84 H60 M16 100 H60" stroke="#0f172a" strokeWidth="0.9" opacity="0.28" />
      {/* Cab */}
      <BodyPaint uid={`${uid}cab`} color={shade(color, 0.08)} x={16} y={8} w={44} h={36} rx={9} />
      <Windshield uid={uid} d="M20 12 L56 12 L52 30 L24 30 Z" />
      <path d="M26 14 L36 14 L34 24 L28 24 Z" fill="#fff" opacity="0.55" />
      <Headlights uid={uid} x1={18} x2={47} y={10} w={11} h={6} />
      <Taillights x1={18} x2={44} y={108} w={14} h={6} />
      <Plate x={28} y={100} w={20} />
      {[22, 60, 96].map((y) => (
        <g key={y}>
          <Wheel x={6} y={y} h={14} />
          <Wheel x={63} y={y} h={14} />
        </g>
      ))}
    </svg>
  )
}

function Van({ color }: { color: string }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg className="cr-vehicle-svg" viewBox="-4 -2 74 120" width="52" height="86" overflow="visible" aria-hidden>
      <SoftShadow cx={33} cy={106} rx={26} ry={6.5} uid={uid} />
      <BodyPaint uid={uid} color={color} x={10} y={10} w={46} h={84} rx={11} />
      <Windshield uid={uid} d="M14 14 L52 14 L48 34 L18 34 Z" glass="#bae6fd" />
      <path d="M20 16 L32 16 L30 28 L22 28 Z" fill="#fff" opacity="0.5" />
      {/* Side windows with glass gradient */}
      <defs>
        <linearGradient id={`vWin-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <rect x={16} y={42} width={14} height={20} rx={2.5} fill={`url(#vWin-${uid})`} stroke="#0c4a6e" strokeWidth="0.5" />
      <rect x={36} y={42} width={14} height={20} rx={2.5} fill={`url(#vWin-${uid})`} stroke="#0c4a6e" strokeWidth="0.5" />
      <path d="M18 44 H26" stroke="#fff" strokeWidth="1.5" opacity="0.45" />
      <path d="M38 44 H46" stroke="#fff" strokeWidth="1.5" opacity="0.45" />
      <Headlights uid={uid} x1={14} x2={42} y={12} w={10} h={5} />
      <Taillights x1={14} x2={42} y={86} w={10} h={5} />
      <Plate x={24} y={78} />
      <Wheel x={4} y={30} w={6} h={14} />
      <Wheel x={56} y={30} w={6} h={14} />
      <Wheel x={4} y={66} w={6} h={14} />
      <Wheel x={56} y={66} w={6} h={14} />
    </svg>
  )
}

function Bike({ color }: { color: string }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg className="cr-vehicle-svg" viewBox="-4 -2 52 110" width="40" height="88" overflow="visible" aria-hidden>
      <SoftShadow cx={22} cy={97} rx={18} ry={5} uid={uid} />
      <BodyPaint uid={uid} color={color} x={15} y={20} w={14} h={56} rx={6} />
      {/* Helmet */}
      <defs>
        <radialGradient id={`vHelm-${uid}`} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="55%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
      </defs>
      <circle cx={22} cy={14} r={9} fill={`url(#vHelm-${uid})`} />
      <circle cx={22} cy={14} r={4.5} fill="#94a3b8" />
      <ellipse cx={20} cy={11} rx={3} ry={1.5} fill="#fff" opacity="0.35" />
      <Windshield uid={uid} d="M17 24 L27 24 L25 36 L19 36 Z" />
      <path d="M19 25 L23 25 L22 32 L20 32 Z" fill="#fff" opacity="0.5" />
      <rect x={17} y={8} width={10} height={3.5} rx={1} fill="#fde68a" />
      <rect x={18} y={8.4} width={3} height={1.2} rx={0.4} fill="#fff" opacity="0.65" />
      <rect x={17} y={72} width={10} height={3.5} rx={1} fill="#ef4444" />
      {/* Wheels with rim highlight */}
      <ellipse cx={12} cy={44} rx={5} ry={12} fill="#0f172a" />
      <ellipse cx={11} cy={44} rx={2} ry={8} fill="#334155" />
      <ellipse cx={32} cy={44} rx={5} ry={12} fill="#0f172a" />
      <ellipse cx={33} cy={44} rx={2} ry={8} fill="#334155" />
    </svg>
  )
}
