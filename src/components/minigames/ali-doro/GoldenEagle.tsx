/** Aquila d'oro — sprite WebP cartoonesco 3D/glossy + scia dorata animata. */

type GoldenEagleProps = {
  flying: boolean
  altitude?: number
}

export function GoldenEagle({ flying, altitude = 0 }: GoldenEagleProps) {
  const size = flying ? (altitude > 0.7 ? 108 : 128) : 118
  return (
    <div className={`ali-eagle-wrap ${flying ? 'is-flying' : 'is-idle'}`} aria-hidden>
      <svg
        className="ali-eagle-trail-svg"
        viewBox="0 0 100 30"
        width={size * 0.95}
        height={size * 0.28}
      >
        <defs>
          <linearGradient id="aliTrailGrad" x1="0" y1="0.5" x2="1" y2="0.5">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0" />
            <stop offset="35%" stopColor="#fbbf24" stopOpacity="0.5" />
            <stop offset="75%" stopColor="#f5d76e" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#fff7d6" stopOpacity="1" />
          </linearGradient>
          <filter id="aliTrailBlur" x="-20%" y="-80%" width="140%" height="260%">
            <feGaussianBlur stdDeviation="1.5" />
          </filter>
        </defs>
        <path
          className="ali-trail-ribbon"
          d="M2 17 C20 7, 36 23, 52 11 C64 4, 78 18, 96 15"
          fill="none"
          stroke="url(#aliTrailGrad)"
          strokeWidth="4.2"
          strokeLinecap="round"
          filter="url(#aliTrailBlur)"
        />
        <path
          className="ali-trail-ribbon"
          d="M10 17 C26 12, 42 19, 58 12 C70 8, 84 16, 96 15"
          fill="none"
          stroke="#fff7d6"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.8"
        />
        <circle className="ali-trail-spark s1" cx="28" cy="12" r="1.9" fill="#fde68a" />
        <circle className="ali-trail-spark s2" cx="44" cy="17" r="1.35" fill="#fff7d6" />
        <circle className="ali-trail-spark s3" cx="60" cy="10" r="1.55" fill="#fbbf24" />
        <circle className="ali-trail-spark s1" cx="76" cy="15" r="1.15" fill="#ffe9a0" />
      </svg>

      <span
        className={`ali-eagle-svg ali-eagle-sprite ${flying ? 'is-flying' : ''}`}
        style={{ width: size, height: size * 0.56 }}
      >
        <span className="ali-eagle-ground-shadow" />
        <img
          className="ali-eagle-img"
          src="/images/minigames/eagle.webp"
          alt=""
          width={size}
          height={Math.round(size * 0.56)}
          loading="eager"
          decoding="async"
          draggable={false}
        />
      </span>
    </div>
  )
}
