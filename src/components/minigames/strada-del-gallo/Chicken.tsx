/** Gallina — sprite WebP cartoonesco 3D/glossy (public/images/minigames/chicken.webp). */

type ChickenProps = {
  hit?: boolean
  win?: boolean
  size?: number
}

export function Chicken({ hit, win, size = 110 }: ChickenProps) {
  return (
    <span
      className={`cr-chicken-svg cr-chicken-sprite ${hit ? 'is-hit' : ''} ${win ? 'is-win' : ''}`}
      style={{ width: size, height: size * 1.22 }}
      aria-hidden
    >
      <span className="cr-chicken-ground-shadow" />
      <img
        className="cr-chicken-img"
        src="/images/minigames/chicken.webp"
        alt=""
        width={size}
        height={Math.round(size * 1.22)}
        loading="eager"
        decoding="async"
        draggable={false}
      />
    </span>
  )
}
