/** Cielo a gradiente + nuvole morbide in movimento. */

export function SkyGradient() {
  return (
    <div className="ali-sky-grad" aria-hidden>
      <div className="ali-sky-haze" />
    </div>
  )
}

function Cloud({ className, d, gid }: { className: string; d: string; gid: string }) {
  return (
    <svg className={className} viewBox="0 0 200 80" preserveAspectRatio="xMidYMid meet" aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
          <stop offset="55%" stopColor="#e8eef8" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#c7d2fe" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${gid})`} />
    </svg>
  )
}

export function SoftClouds() {
  return (
    <div className="ali-clouds-layer" aria-hidden>
      <Cloud
        className="ali-cloud c1"
        gid="aliCloudFill1"
        d="M20 50 C28 30 52 24 70 34 C78 18 108 16 120 34 C140 28 168 38 170 52 C176 66 150 70 130 64 C118 74 90 76 70 66 C50 76 24 70 20 50 Z"
      />
      <Cloud
        className="ali-cloud c2"
        gid="aliCloudFill2"
        d="M30 48 C40 32 62 28 78 38 C90 22 120 24 132 40 C150 34 172 44 168 56 C164 70 136 68 118 62 C100 72 70 70 52 60 C36 68 22 60 30 48 Z"
      />
      <Cloud
        className="ali-cloud c3"
        gid="aliCloudFill3"
        d="M24 52 C34 36 58 30 76 40 C88 26 118 28 130 42 C148 36 170 48 164 58 C158 70 132 66 114 60 C96 70 66 68 48 58 C32 66 16 62 24 52 Z"
      />
      <Cloud
        className="ali-cloud c4"
        gid="aliCloudFill4"
        d="M18 46 C30 28 58 22 78 34 C92 18 126 20 140 38 C158 30 182 42 176 54 C170 68 140 64 120 58 C100 70 68 68 48 56 C30 64 10 58 18 46 Z"
      />
      <Cloud
        className="ali-cloud c5"
        gid="aliCloudFill5"
        d="M26 50 C38 34 60 30 76 40 C88 26 116 28 128 42 C144 36 164 46 160 56 C156 68 132 64 114 58 C98 68 70 66 52 56 C36 64 16 60 26 50 Z"
      />
      <Cloud
        className="ali-cloud c6"
        gid="aliCloudFill6"
        d="M22 48 C34 32 56 28 72 38 C86 24 114 26 126 40 C142 34 162 44 158 54 C154 66 130 62 112 56 C96 66 68 64 50 54 C34 62 12 58 22 48 Z"
      />
    </div>
  )
}
