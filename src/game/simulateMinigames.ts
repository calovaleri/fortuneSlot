import { simulateAllMinigames } from './miniMath'

const n = 100_000
const reports = simulateAllMinigames(n)
const bad = reports.filter((r) => r.warning)
if (bad.length) {
  console.error(`\n❌ ${bad.length} warning(s) — ricalibrare`)
  throw new Error('RTP fuori range')
}
console.info('\n✅ Tutti i minigiochi nel range RTP target')
