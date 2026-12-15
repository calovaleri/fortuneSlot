import { simulateAllMinigames, type MiniSimReport } from './miniMath'
import { MINI_RTP_RANGE } from './minigameConfig'

const n = 100_000
const reports = simulateAllMinigames(n)

function inRange(r: MiniSimReport, key: keyof typeof MINI_RTP_RANGE): boolean {
  const range = MINI_RTP_RANGE[key]
  const rtp = r.rtpPercent / 100
  return rtp >= range.min && rtp <= range.max
}

const checks: Array<{ ok: boolean; label: string }> = [
  {
    ok: inRange(
      reports.find((r) => r.game === 'ali-doro' && r.notes.includes('auto-cash@2'))!,
      'aliDoro',
    ),
    label: 'Ali d’Oro 96.5–97.5%',
  },
  {
    ok: reports
      .filter((r) => r.game === 'caduta-doro')
      .every((r) => r.rtpPercent >= 97 && r.rtpPercent <= 99),
    label: 'Caduta d’Oro 97–99%',
  },
  {
    ok: reports
      .filter((r) => r.game === 'cristallo-del-destino')
      .every((r) => r.rtpPercent >= 95.5 && r.rtpPercent <= 96.5),
    label: 'Cristallo 95.5–96.5%',
  },
  {
    ok: reports
      .filter((r) => r.game === 'strada-del-gallo')
      .every((r) => r.rtpPercent >= 97 && r.rtpPercent <= 98),
    label: 'Gallo 97–98%',
  },
]

const failed = checks.filter((c) => !c.ok)
if (failed.length || reports.some((r) => r.warning && r.rtpPercent > 99)) {
  console.error(`\n❌ Target non raggiunti:`, failed.map((f) => f.label))
  throw new Error('RTP fuori range')
}
console.info('\n✅ Tutti i minigiochi nel range RTP target')
checks.forEach((c) => console.info(`  ✅ ${c.label}`))
