import { MAX_BET, MIN_BET } from './slotConfig'

/** Puntate da €0,10 a €100 con step sensati */
export function buildBetSteps(): number[] {
  const steps: number[] = []
  for (let v = MIN_BET; v < 1; v += 0.1) steps.push(Number(v.toFixed(2)))
  for (let v = 1; v < 5; v += 0.5) steps.push(Number(v.toFixed(2)))
  for (let v = 5; v < 20; v += 1) steps.push(v)
  for (let v = 20; v < 50; v += 2.5) steps.push(Number(v.toFixed(2)))
  for (let v = 50; v <= MAX_BET; v += 5) steps.push(v)
  return steps
}

export const BET_STEPS = buildBetSteps()

export function clampBetIndex(index: number): number {
  return Math.max(0, Math.min(BET_STEPS.length - 1, index))
}

export function nearestBetIndex(value: number): number {
  let best = 0
  let bestDist = Infinity
  BET_STEPS.forEach((step, index) => {
    const dist = Math.abs(step - value)
    if (dist < bestDist) {
      best = index
      bestDist = dist
    }
  })
  return best
}
