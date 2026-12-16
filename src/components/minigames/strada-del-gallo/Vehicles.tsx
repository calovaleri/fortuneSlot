/** Veicoli top-down lucidi: auto, camion, furgone, moto — ombra + dettagli. */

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

function Shadow({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#000" opacity="0.32" />
}

function Car({ color }: { color: string }) {
  return (
    <svg className="cr-vehicle-svg" viewBox="0 0 70 120" width="56" height="96" aria-hidden>
      <Shadow cx={35} cy={114} rx={24} ry={5} />
      <rect x="12" y="12" width="46" height="90" rx="14" fill={color} stroke="#0f172a" strokeWidth="1.3" />
      <rect x="16" y="16" width="12" height="78" rx="5" fill="#fff" opacity="0.18" />
      <rect x="18" y="38" width="34" height="40" rx="7" fill={color} stroke="#0f172a" strokeWidth="0.9" />
      {/* Parabrezza + riflesso */}
      <path d="M20 40 L50 40 L46 56 L24 56 Z" fill="#7dd3fc" stroke="#0369a1" strokeWidth="0.7" />
      <path d="M24 42 L34 42 L32 52 L26 52 Z" fill="#fff" opacity="0.45" />
      <path d="M24 62 L46 62 L50 76 L20 76 Z" fill="#38bdf8" opacity="0.8" />
      {/* Fanali */}
      <rect x="16" y="14" width="12" height="7" rx="2.5" fill="#fde68a" stroke="#ca8a04" strokeWidth="0.5" />
      <rect x="42" y="14" width="12" height="7" rx="2.5" fill="#fde68a" stroke="#ca8a04" strokeWidth="0.5" />
      <rect x="16" y="94" width="12" height="6" rx="2" fill="#ef4444" />
      <rect x="42" y="94" width="12" height="6" rx="2" fill="#ef4444" />
      {/* Ruote */}
      <rect x="6" y="30" width="7" height="16" rx="2.5" fill="#0f172a" />
      <rect x="57" y="30" width="7" height="16" rx="2.5" fill="#0f172a" />
      <rect x="6" y="74" width="7" height="16" rx="2.5" fill="#0f172a" />
      <rect x="57" y="74" width="7" height="16" rx="2.5" fill="#0f172a" />
      {/* Targa */}
      <rect x="26" y="86" width="18" height="6" rx="1" fill="#f8fafc" stroke="#64748b" strokeWidth="0.5" />
      <path d="M22 28 H48" stroke="#0f172a" strokeWidth="0.8" opacity="0.3" />
    </svg>
  )
}

function Truck({ color }: { color: string }) {
  return (
    <svg className="cr-vehicle-svg" viewBox="0 0 76 140" width="60" height="110" aria-hidden>
      <Shadow cx={38} cy={134} rx={28} ry={5} />
      <rect x="12" y="42" width="52" height="76" rx="5" fill={color} stroke="#0f172a" strokeWidth="1.3" />
      <path d="M16 52 H60 M16 68 H60 M16 84 H60 M16 100 H60" stroke="#0f172a" strokeWidth="0.8" opacity="0.22" />
      <rect x="16" y="46" width="10" height="64" rx="3" fill="#fff" opacity="0.12" />
      <rect x="16" y="8" width="44" height="36" rx="9" fill={color} stroke="#0f172a" strokeWidth="1.3" />
      <path d="M20 12 L56 12 L52 30 L24 30 Z" fill="#7dd3fc" />
      <path d="M24 14 L34 14 L32 26 L26 26 Z" fill="#fff" opacity="0.45" />
      <rect x="18" y="10" width="11" height="6" rx="2" fill="#fde68a" />
      <rect x="47" y="10" width="11" height="6" rx="2" fill="#fde68a" />
      <rect x="18" y="108" width="14" height="6" rx="2" fill="#ef4444" />
      <rect x="44" y="108" width="14" height="6" rx="2" fill="#ef4444" />
      <rect x="28" y="100" width="20" height="6" rx="1" fill="#f8fafc" stroke="#64748b" strokeWidth="0.5" />
      {[22, 60, 96].map((y) => (
        <g key={y}>
          <rect x="6" y={y} width="7" height="14" rx="2.5" fill="#0f172a" />
          <rect x="63" y={y} width="7" height="14" rx="2.5" fill="#0f172a" />
        </g>
      ))}
    </svg>
  )
}

function Van({ color }: { color: string }) {
  return (
    <svg className="cr-vehicle-svg" viewBox="0 0 66 108" width="52" height="86" aria-hidden>
      <Shadow cx={33} cy={102} rx={22} ry={4.5} />
      <rect x="10" y="10" width="46" height="84" rx="11" fill={color} stroke="#0f172a" strokeWidth="1.3" />
      <rect x="14" y="14" width="10" height="72" rx="4" fill="#fff" opacity="0.14" />
      <path d="M14 14 L52 14 L48 34 L18 34 Z" fill="#bae6fd" />
      <path d="M18 16 L30 16 L28 30 L20 30 Z" fill="#fff" opacity="0.4" />
      <rect x="16" y="42" width="14" height="20" rx="2.5" fill="#38bdf8" opacity="0.6" />
      <rect x="36" y="42" width="14" height="20" rx="2.5" fill="#38bdf8" opacity="0.6" />
      <rect x="14" y="12" width="10" height="5" rx="1.5" fill="#fde68a" />
      <rect x="42" y="12" width="10" height="5" rx="1.5" fill="#fde68a" />
      <rect x="14" y="86" width="10" height="5" rx="1.5" fill="#ef4444" />
      <rect x="42" y="86" width="10" height="5" rx="1.5" fill="#ef4444" />
      <rect x="24" y="78" width="18" height="5" rx="1" fill="#f8fafc" stroke="#64748b" strokeWidth="0.5" />
      <rect x="4" y="30" width="6" height="14" rx="2" fill="#0f172a" />
      <rect x="56" y="30" width="6" height="14" rx="2" fill="#0f172a" />
      <rect x="4" y="66" width="6" height="14" rx="2" fill="#0f172a" />
      <rect x="56" y="66" width="6" height="14" rx="2" fill="#0f172a" />
    </svg>
  )
}

function Bike({ color }: { color: string }) {
  return (
    <svg className="cr-vehicle-svg" viewBox="0 0 44 98" width="40" height="88" aria-hidden>
      <Shadow cx={22} cy={93} rx={14} ry={3.5} />
      <rect x="15" y="20" width="14" height="56" rx="6" fill={color} stroke="#0f172a" strokeWidth="1.1" />
      <rect x="17" y="24" width="5" height="48" rx="2" fill="#fff" opacity="0.2" />
      <circle cx="22" cy="14" r="9" fill="#1e293b" />
      <circle cx="22" cy="14" r="4.5" fill="#94a3b8" />
      <path d="M17 24 L27 24 L25 36 L19 36 Z" fill="#7dd3fc" />
      <path d="M19 25 L23 25 L22 33 L20 33 Z" fill="#fff" opacity="0.4" />
      <rect x="17" y="8" width="10" height="3.5" rx="1" fill="#fde68a" />
      <rect x="17" y="72" width="10" height="3.5" rx="1" fill="#ef4444" />
      <ellipse cx="12" cy="44" rx="5" ry="12" fill="#0f172a" />
      <ellipse cx="32" cy="44" rx="5" ry="12" fill="#0f172a" />
    </svg>
  )
}
