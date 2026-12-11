import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useCredits } from '../context/CreditsContext'
import { emptyGrid, evaluateGrid, spinGrid } from '../game/engine'
import type { Grid, SlotTheme } from '../game/types'
import { BET_OPTIONS, REEL_COUNT } from '../game/types'
import { ReelColumn } from './ReelColumn'

type SlotMachineProps = {
  theme: SlotTheme
}

export function SlotMachine({ theme }: SlotMachineProps) {
  const { credits, setCredits, resetCredits } = useCredits()
  const [bet, setBet] = useState<(typeof BET_OPTIONS)[number]>(25)
  const [grid, setGrid] = useState<Grid>(() => emptyGrid(theme))
  const [spinning, setSpinning] = useState(false)
  const [stoppedReels, setStoppedReels] = useState<number[]>([])
  const [message, setMessage] = useState('6 rulli × 3 linee. Gira quando vuoi.')
  const [lastWin, setLastWin] = useState(0)
  const [winRows, setWinRows] = useState<number[]>([])
  const [pendingWin, setPendingWin] = useState(0)
  const [pendingRows, setPendingRows] = useState<number[]>([])

  useEffect(() => {
    setGrid(emptyGrid(theme))
    setSpinning(false)
    setStoppedReels([])
    setLastWin(0)
    setWinRows([])
    setPendingWin(0)
    setPendingRows([])
    setMessage(`${theme.name} — ${theme.ambience}`)
  }, [theme])

  const stopDelays = useMemo(
    () => Array.from({ length: REEL_COUNT }, (_, i) => 900 + i * 280),
    [],
  )

  useEffect(() => {
    if (!spinning) return
    if (stoppedReels.length < REEL_COUNT) return

    setSpinning(false)
    setLastWin(pendingWin)
    setWinRows(pendingRows)
    if (pendingWin > 0) {
      setCredits((value) => value + pendingWin)
      setMessage(
        pendingWin >= bet * 40
          ? `Grande combinazione! +${pendingWin} crediti`
          : `Vincita sulle linee: +${pendingWin}`,
      )
    } else {
      setMessage('Nessuna linea premiata. Ritenta.')
    }
  }, [stoppedReels, spinning, pendingWin, pendingRows, bet, setCredits])

  const onReelStopped = useCallback((reelIndex: number) => {
    setStoppedReels((current) =>
      current.includes(reelIndex) ? current : [...current, reelIndex],
    )
  }, [])

  function spin() {
    if (spinning) return
    if (credits < bet) {
      setMessage('Crediti insufficienti. Riduci la puntata o ripristina i crediti.')
      return
    }

    const nextGrid = spinGrid(theme)
    const result = evaluateGrid(nextGrid, bet)

    setCredits((value) => value - bet)
    setGrid(nextGrid)
    setLastWin(0)
    setWinRows([])
    setPendingWin(result.totalWin)
    setPendingRows(result.lineWins.map((line) => line.row))
    setStoppedReels([])
    setSpinning(true)
    setMessage('I rulli stanno girando...')
  }

  const canSpin = !spinning && credits >= bet
  const letterSymbols = theme.symbols.filter((s) => s.kind === 'letter')
  const themeSymbols = theme.symbols.filter((s) => s.kind === 'theme')

  return (
    <div
      className="slot-shell w-full max-w-4xl border p-3 shadow-[0_24px_60px_rgba(0,0,0,0.5)] sm:p-5"
      style={
        {
          '--slot-accent': theme.accent,
          '--slot-accent-soft': theme.accentSoft,
          '--slot-panel': theme.panel,
          '--slot-glow': theme.glow,
          borderColor: 'color-mix(in srgb, var(--slot-accent) 42%, transparent)',
          background: 'color-mix(in srgb, var(--slot-panel) 94%, black)',
        } as CSSProperties
      }
    >
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3 border-b pb-3" style={{ borderColor: 'color-mix(in srgb, var(--slot-accent) 22%, transparent)' }}>
        <div>
          <p className="text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">Crediti</p>
          <p className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl" style={{ color: 'var(--slot-accent-soft)' }}>
            {credits}
          </p>
        </div>
        <div className="text-center">
          <p className="text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">Griglia</p>
          <p className="text-sm text-[var(--cream)]/80">6 × 3 · 3 payline</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">Ultima vincita</p>
          <p className="font-[family-name:var(--font-display)] text-2xl text-[var(--win)] sm:text-3xl">
            {lastWin}
          </p>
        </div>
      </div>

      <div className="reel-bank mb-4" role="group" aria-label={`Rulli ${theme.name}`}>
        {grid.map((column, reelIndex) => (
          <ReelColumn
            key={`${theme.id}-reel-${reelIndex}`}
            theme={theme}
            symbols={column}
            spinning={spinning}
            stopDelayMs={stopDelays[reelIndex]}
            highlightRows={!spinning ? winRows : []}
            reelIndex={reelIndex}
            onStopped={onReelStopped}
          />
        ))}
      </div>

      <p className="mb-4 min-h-10 text-center text-sm text-[var(--cream)]/90" aria-live="polite">
        {message}
      </p>

      <div className="mb-4">
        <p className="mb-2 text-center text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">Puntata</p>
        <div className="flex flex-wrap justify-center gap-2">
          {BET_OPTIONS.map((value) => {
            const active = bet === value
            return (
              <button
                key={value}
                type="button"
                disabled={spinning}
                onClick={() => setBet(value)}
                className="min-w-14 border px-3 py-2 text-sm font-semibold transition disabled:opacity-60"
                style={
                  active
                    ? { borderColor: 'var(--slot-accent)', background: 'var(--slot-accent)', color: '#07140f' }
                    : { borderColor: 'color-mix(in srgb, var(--slot-accent) 28%, transparent)', color: 'var(--cream)' }
                }
              >
                {value}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          className="flex-1 border px-4 py-3 font-[family-name:var(--font-display)] text-lg tracking-[0.18em] uppercase transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          style={{ borderColor: 'var(--slot-accent)', background: 'var(--slot-accent)', color: '#07140f' }}
          disabled={!canSpin}
          onClick={spin}
        >
          {spinning ? 'Rulli in moto...' : 'Gira'}
        </button>
        <button
          type="button"
          className="border px-4 py-3 text-sm tracking-[0.12em] text-[var(--muted)] uppercase transition hover:text-[var(--cream)] disabled:opacity-50"
          style={{ borderColor: 'color-mix(in srgb, var(--slot-accent) 28%, transparent)' }}
          disabled={spinning}
          onClick={() => {
            resetCredits()
            setLastWin(0)
            setWinRows([])
            setMessage('Crediti ripristinati.')
          }}
        >
          Ripristina crediti
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 font-[family-name:var(--font-display)] text-sm tracking-[0.18em] uppercase" style={{ color: 'var(--slot-accent)' }}>
            Lettere
          </h3>
          <ul className="space-y-1 text-sm">
            {letterSymbols.map((symbol) => (
              <li key={symbol.id} className="flex justify-between border-b border-white/5 py-1">
                <span className="font-semibold tracking-wider">{symbol.glyph}</span>
                <span className="text-[var(--muted)]">×{symbol.payouts.join('/')}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-2 font-[family-name:var(--font-display)] text-sm tracking-[0.18em] uppercase" style={{ color: 'var(--slot-accent)' }}>
            Simboli tema
          </h3>
          <ul className="space-y-1 text-sm">
            {themeSymbols.map((symbol) => (
              <li key={symbol.id} className="flex justify-between border-b border-white/5 py-1">
                <span>
                  <span className="mr-2" aria-hidden="true">{symbol.glyph}</span>
                  {symbol.label}
                </span>
                <span className="text-[var(--muted)]">×{symbol.payouts.join('/')}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
