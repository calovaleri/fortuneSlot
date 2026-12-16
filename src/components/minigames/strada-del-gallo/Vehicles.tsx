/** Veicoli top-down cartooneschi (auto, camion, furgone, moto). */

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

function Car({ color }: { color: string }) {
  return (
    <svg className="cr-vehicle-svg" viewBox="0 0 64 110" width="48" height="82" aria-hidden>
      <ellipse cx="32" cy="104" rx="20" ry="4" fill="rgba(0,0,0,0.35)" />
      {/* Corpo */}
      <rect x="10" y="14" width="44" height="82" rx="12" fill={color} stroke="#0f172a" strokeWidth="1.2" />
      {/* Highlight carrozzeria */}
      <rect x="14" y="18" width="10" height="70" rx="4" fill="#fff" opacity="0.12" />
      {/* Tettuccio */}
      <rect x="16" y="36" width="32" height="36" rx="6" fill={color} stroke="#0f172a" strokeWidth="0.8" opacity="0.95" />
      {/* Parabrezza */}
      <path d="M18 38 L46 38 L42 52 L22 52 Z" fill="#7dd3fc" stroke="#0369a1" strokeWidth="0.6" opacity="0.9" />
      {/* Lunotto */}
      <path d="M22 58 L42 58 L46 70 L18 70 Z" fill="#38bdf8" opacity="0.75" />
      {/* Fanali anteriori */}
      <rect x="14" y="16" width="10" height="6" rx="2" fill="#fde68a" />
      <rect x="40" y="16" width="10" height="6" rx="2" fill="#fde68a" />
      {/* Fanali posteriori */}
      <rect x="14" y="88" width="10" height="5" rx="1.5" fill="#ef4444" />
      <rect x="40" y="88" width="10" height="5" rx="1.5" fill="#ef4444" />
      {/* Ruote */}
      <rect x="6" y="28" width="6" height="14" rx="2" fill="#1e293b" />
      <rect x="52" y="28" width="6" height="14" rx="2" fill="#1e293b" />
      <rect x="6" y="70" width="6" height="14" rx="2" fill="#1e293b" />
      <rect x="52" y="70" width="6" height="14" rx="2" fill="#1e293b" />
      {/* Linea cofano */}
      <path d="M20 28 H44" stroke="#0f172a" strokeWidth="0.8" opacity="0.35" />
    </svg>
  )
}

function Truck({ color }: { color: string }) {
  return (
    <svg className="cr-vehicle-svg" viewBox="0 0 70 130" width="52" height="96" aria-hidden>
      <ellipse cx="35" cy="124" rx="24" ry="4" fill="rgba(0,0,0,0.35)" />
      {/* Rimorchio */}
      <rect x="10" y="38" width="50" height="70" rx="4" fill={color} stroke="#0f172a" strokeWidth="1.2" />
      <path d="M14 48 H56 M14 62 H56 M14 76 H56 M14 90 H56" stroke="#0f172a" strokeWidth="0.7" opacity="0.25" />
      {/* Cabina */}
      <rect x="14" y="8" width="42" height="32" rx="8" fill={color} stroke="#0f172a" strokeWidth="1.2" />
      <path d="M18 12 L52 12 L48 28 L22 28 Z" fill="#7dd3fc" opacity="0.9" />
      <rect x="16" y="10" width="10" height="5" rx="1.5" fill="#fde68a" />
      <rect x="44" y="10" width="10" height="5" rx="1.5" fill="#fde68a" />
      <rect x="16" y="100" width="12" height="5" rx="1.5" fill="#ef4444" />
      <rect x="42" y="100" width="12" height="5" rx="1.5" fill="#ef4444" />
      <rect x="6" y="20" width="6" height="12" rx="2" fill="#1e293b" />
      <rect x="58" y="20" width="6" height="12" rx="2" fill="#1e293b" />
      <rect x="6" y="55" width="6" height="14" rx="2" fill="#1e293b" />
      <rect x="58" y="55" width="6" height="14" rx="2" fill="#1e293b" />
      <rect x="6" y="88" width="6" height="14" rx="2" fill="#1e293b" />
      <rect x="58" y="88" width="6" height="14" rx="2" fill="#1e293b" />
    </svg>
  )
}

function Van({ color }: { color: string }) {
  return (
    <svg className="cr-vehicle-svg" viewBox="0 0 60 100" width="46" height="76" aria-hidden>
      <ellipse cx="30" cy="95" rx="18" ry="3.5" fill="rgba(0,0,0,0.35)" />
      <rect x="8" y="10" width="44" height="78" rx="10" fill={color} stroke="#0f172a" strokeWidth="1.2" />
      <path d="M12 14 L48 14 L44 32 L16 32 Z" fill="#bae6fd" opacity="0.9" />
      <rect x="14" y="40" width="14" height="18" rx="2" fill="#38bdf8" opacity="0.55" />
      <rect x="32" y="40" width="14" height="18" rx="2" fill="#38bdf8" opacity="0.55" />
      <rect x="12" y="12" width="9" height="5" rx="1.5" fill="#fde68a" />
      <rect x="39" y="12" width="9" height="5" rx="1.5" fill="#fde68a" />
      <rect x="12" y="80" width="9" height="4" rx="1" fill="#ef4444" />
      <rect x="39" y="80" width="9" height="4" rx="1" fill="#ef4444" />
      <rect x="4" y="28" width="5" height="12" rx="2" fill="#1e293b" />
      <rect x="51" y="28" width="5" height="12" rx="2" fill="#1e293b" />
      <rect x="4" y="62" width="5" height="12" rx="2" fill="#1e293b" />
      <rect x="51" y="62" width="5" height="12" rx="2" fill="#1e293b" />
    </svg>
  )
}

function Bike({ color }: { color: string }) {
  return (
    <svg className="cr-vehicle-svg" viewBox="0 0 40 90" width="34" height="76" aria-hidden>
      <ellipse cx="20" cy="86" rx="12" ry="3" fill="rgba(0,0,0,0.3)" />
      <rect x="14" y="18" width="12" height="52" rx="5" fill={color} stroke="#0f172a" strokeWidth="1" />
      <circle cx="20" cy="14" r="8" fill="#1e293b" />
      <circle cx="20" cy="14" r="4" fill="#94a3b8" />
      <path d="M16 22 L24 22 L22 34 L18 34 Z" fill="#7dd3fc" opacity="0.85" />
      <rect x="16" y="8" width="8" height="3" rx="1" fill="#fde68a" />
      <rect x="16" y="66" width="8" height="3" rx="1" fill="#ef4444" />
      <ellipse cx="12" cy="40" rx="4" ry="10" fill="#0f172a" />
      <ellipse cx="28" cy="40" rx="4" ry="10" fill="#0f172a" />
    </svg>
  )
}
