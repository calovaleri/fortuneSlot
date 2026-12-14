import { useEffect, useState } from 'react'

/** Count-up non bloccante per il contatore Vincita */
export function useCountUp(target: number, active: boolean, durationMs = 700) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!active || target <= 0) {
      setValue(target)
      return
    }
    let frame = 0
    const start = performance.now()
    const from = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      const eased = 1 - Math.pow(1 - t, 3)
      const next = Number((from + (target - from) * eased).toFixed(2))
      setValue(Math.max(0, next))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, active, durationMs])

  return value
}
