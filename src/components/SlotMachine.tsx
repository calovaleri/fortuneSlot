import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useCredits } from '../context/CreditsContext'
import {
  chooseExpandingSymbol,
  emptyGrid,
  resolveSpin,
  type SpinOutcome,
} from '../game/engine'
import type { Grid, SlotSymbol, SlotTheme } from '../game/types'
import { BET_OPTIONS, REEL_COUNT } from '../game/types'
import { ReelColumn } from './ReelColumn'
import { SlotFX } from './SlotFX'

type SlotMachineProps = {
  theme: SlotTheme
}

type FxMode = 'none' | 'win' | 'bigwin' | 'freespins' | 'expand' | 'scatter'

export function SlotMachine({ theme }: SlotMachineProps) {
  const { credits, setCredits, resetCredits } = useCredits()
  const [bet, setBet] = useState<(typeof BET_OPTIONS)[number]>(25)
  const [grid, setGrid] = useState<Grid>(() => emptyGrid(theme))
  const [spinning, setSpinning] = useState(false)
  const [stoppedReels, setStoppedReels] = useState<number[]>([])
  const [message, setMessage] = useState('5 rulli · 10 linee · Libro = wild + scatter')
  const [lastWin, setLastWin] = useState(0)
  const [highlight, setHighlight] = useState<Array<{ reel: number; row: number }>>([])
  const [expandedReels, setExpandedReels] = useState<number[]>([])
  const [expandingAnim, setExpandingAnim] = useState(false)
  const [pending, setPending] = useState<SpinOutcome | null>(null)
  const [freeSpins, setFreeSpins] = useState(0)
  const [expandingSymbol, setExpandingSymbol] = useState<SlotSymbol | null>(null)
  const [fx, setFx] = useState<FxMode>('none')
  const [fxAmount, setFxAmount] = useState(0)
  const [autoSpinLeft, setAutoSpinLeft] = useState(0)

  useEffect(() => {
    setGrid(emptyGrid(theme))
    setSpinning(false)
    setStoppedReels([])
    setLastWin(0)
    setHighlight([])
    setExpandedReels([])
    setExpandingAnim(false)
    setPending(null)
    setFreeSpins(0)
    setExpandingSymbol(null)
    setFx('none')
    setAutoSpinLeft(0)
    setMessage(`${theme.name} — stile Book: libri, free spin, espansioni`)
  }, [theme])

  const stopDelays = useMemo(
    () => Array.from({ length: REEL_COUNT }, (_, i) => 800 + i * 320),
    [],
  )

  const clearFxSoon = useCallback((ms = 1800) => {
    window.setTimeout(() => setFx('none'), ms)
  }, [])

  const finishSpin = useCallback(
    (outcome: SpinOutcome) => {
      const applyResult = () => {
        setGrid(outcome.displayGrid)
        setExpandedReels(outcome.expandedReels)
        setLastWin(outcome.totalWin)
        setHighlight(outcome.lineWins.flatMap((w) => w.positions))

        if (outcome.totalWin > 0) {
          setCredits((value) => value + outcome.totalWin)
          const big = outcome.totalWin >= bet * 20
          setFx(big ? 'bigwin' : 'win')
          setFxAmount(outcome.totalWin)
          clearFxSoon(big ? 2400 : 1600)
          setMessage(
            big
              ? `BIG WIN Book-style! +${outcome.totalWin}`
              : `Linee premiate: +${outcome.totalWin}`,
          )
        } else if (outcome.freeSpinsTriggered) {
          setMessage('Free spins attivati dal Libro!')
        } else {
          setMessage('Nessuna linea. Il Libro può cambiare tutto.')
        }

        if (outcome.freeSpinsTriggered > 0) {
          const special = chooseExpandingSymbol(theme)
          setExpandingSymbol(special)
          setFreeSpins((n) => n + outcome.freeSpinsTriggered)
          setFx('freespins')
          clearFxSoon(2200)
          window.setTimeout(() => {
            setFx('expand')
            clearFxSoon(2000)
          }, 900)
          setAutoSpinLeft((n) => n + outcome.freeSpinsTriggered)
        }
      }

      if (outcome.expandedReels.length > 0) {
        setGrid(outcome.baseGrid)
        setExpandedReels(outcome.expandedReels)
        setExpandingAnim(true)
        setFx('expand')
        clearFxSoon(1400)
        window.setTimeout(() => {
          setExpandingAnim(false)
          applyResult()
        }, 900)
      } else {
        applyResult()
      }
    },
    [bet, clearFxSoon, setCredits, theme],
  )

  useEffect(() => {
    if (!spinning || !pending) return
    if (stoppedReels.length < REEL_COUNT) return
    setSpinning(false)
    finishSpin(pending)
    setPending(null)
  }, [stoppedReels, spinning, pending, finishSpin])

  const onReelStopped = useCallback((reelIndex: number) => {
    setStoppedReels((current) =>
      current.includes(reelIndex) ? current : [...current, reelIndex],
    )
  }, [])

  const spin = useCallback(() => {
    if (spinning) return

    const inFree = freeSpins > 0
    if (!inFree && credits < bet) {
      setMessage('Crediti insufficienti.')
      return
    }

    if (!inFree) {
      setCredits((value) => value - bet)
    } else {
      setFreeSpins((n) => Math.max(0, n - 1))
      setAutoSpinLeft((n) => Math.max(0, n - 1))
    }

    const outcome = resolveSpin(theme, bet, {
      expandingSymbol: inFree ? expandingSymbol : null,
    })

    setPending(outcome)
    setGrid(outcome.baseGrid)
    setLastWin(0)
    setHighlight([])
    setExpandedReels([])
    setExpandingAnim(false)
    setStoppedReels([])
    setSpinning(true)
    setMessage(inFree ? `Free spin… resta ${Math.max(0, freeSpins - 1)}` : 'I rulli Book stanno girando...')

    if (outcome.scatterCount >= 2) {
      setFx('scatter')
      clearFxSoon(900)
    }
  }, [
    spinning,
    freeSpins,
    credits,
    bet,
    theme,
    expandingSymbol,
    setCredits,
    clearFxSoon,
  ])

  // Auto-continue free spins
  useEffect(() => {
    if (spinning || autoSpinLeft <= 0 || freeSpins <= 0) return
    const t = window.setTimeout(() => spin(), 1400)
    return () => window.clearTimeout(t)
  }, [spinning, autoSpinLeft, freeSpins, spin, lastWin, fx])

  const canSpin = !spinning && (freeSpins > 0 || credits >= bet)
  const letterSymbols = theme.symbols.filter((s) => s.kind === 'letter')
  const themeSymbols = theme.symbols.filter((s) => s.kind === 'theme')
  const book = theme.symbols.find((s) => s.kind === 'book')!

  return (
    <div
      className={`slot-shell book-shell ${freeSpins > 0 ? 'in-freespins' : ''} ${fx !== 'none' ? 'has-fx' : ''}`}
      style={
        {
          '--slot-accent': theme.accent,
          '--slot-accent-soft': theme.accentSoft,
          '--slot-panel': theme.panel,
          '--slot-glow': theme.glow,
          borderColor: 'color-mix(in srgb, var(--slot-accent) 48%, transparent)',
          background: 'color-mix(in srgb, var(--slot-panel) 94%, black)',
        } as CSSProperties
      }
    >
      <SlotFX mode={fx} themeId={theme.id} expandingSymbol={expandingSymbol} amount={fxAmount} />

      <div className="mb-3 flex flex-wrap items-end justify-between gap-3 border-b pb-3" style={{ borderColor: 'color-mix(in srgb, var(--slot-accent) 22%, transparent)' }}>
        <div>
          <p className="text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">Crediti</p>
          <p className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl" style={{ color: 'var(--slot-accent-soft)' }}>
            {credits}
          </p>
        </div>
        <div className="text-center">
          <p className="text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">Free spins</p>
          <p className="font-[family-name:var(--font-display)] text-xl" style={{ color: freeSpins ? 'var(--slot-accent)' : 'var(--muted)' }}>
            {freeSpins}
          </p>
          {expandingSymbol && freeSpins > 0 && (
            <div className="mt-1 flex justify-center">
              <span className="paytable-thumb" aria-label="Simbolo espandente">
                {theme.id === 'book-of-toro' && expandingSymbol.kind !== 'letter' ? (
                  <img
                    src={
                      expandingSymbol.id === 'cape'
                        ? '/symbols/toro/toro-paw.jpg'
                        : expandingSymbol.id === 'horn'
                          ? '/symbols/toro/toro-head.jpg'
                          : expandingSymbol.id === 'arena'
                            ? '/symbols/toro/toro-charge.jpg'
                            : expandingSymbol.id === 'matador'
                              ? '/symbols/toro/toro-leap.jpg'
                              : expandingSymbol.id === 'book'
                                ? '/symbols/toro/toro-book.jpg'
                                : '/symbols/toro/toro-king.jpg'
                    }
                    alt=""
                  />
                ) : (
                  <span className="text-lg">{expandingSymbol.glyph}</span>
                )}
              </span>
            </div>
          )}
        </div>
        <div className="text-right">
          <p className="text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">Ultima vincita</p>
          <p className="font-[family-name:var(--font-display)] text-2xl text-[var(--win)] sm:text-3xl">
            {lastWin}
          </p>
        </div>
      </div>

      <div className="reel-bank book-reels mb-4" role="group" aria-label={`Rulli ${theme.name}`}>
        {grid.map((column, reelIndex) => {
          const rows = highlight.filter((h) => h.reel === reelIndex).map((h) => h.row)
          return (
            <ReelColumn
              key={`${theme.id}-reel-${reelIndex}`}
              theme={theme}
              symbols={column}
              spinning={spinning}
              stopDelayMs={stopDelays[reelIndex]}
              highlightCells={!spinning ? rows : []}
              expanded={!expandingAnim && expandedReels.includes(reelIndex)}
              expanding={expandingAnim && expandedReels.includes(reelIndex)}
              reelIndex={reelIndex}
              onStopped={onReelStopped}
            />
          )
        })}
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
                disabled={spinning || freeSpins > 0}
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
          className="spin-book flex-1 border px-4 py-3 font-[family-name:var(--font-display)] text-lg tracking-[0.18em] uppercase transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          style={{ borderColor: 'var(--slot-accent)', background: 'var(--slot-accent)', color: '#07140f' }}
          disabled={!canSpin}
          onClick={spin}
        >
          {spinning ? 'Girando...' : freeSpins > 0 ? 'Free spin' : 'Gira'}
        </button>
        <button
          type="button"
          className="border px-4 py-3 text-sm tracking-[0.12em] text-[var(--muted)] uppercase transition hover:text-[var(--cream)] disabled:opacity-50"
          style={{ borderColor: 'color-mix(in srgb, var(--slot-accent) 28%, transparent)' }}
          disabled={spinning}
          onClick={() => {
            resetCredits()
            setLastWin(0)
            setFreeSpins(0)
            setExpandingSymbol(null)
            setAutoSpinLeft(0)
            setMessage('Crediti ripristinati.')
          }}
        >
          Ripristina crediti
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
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
            Simboli
          </h3>
          <ul className="space-y-1 text-sm">
            {themeSymbols.map((symbol) => (
              <li key={symbol.id} className="flex items-center justify-between gap-2 border-b border-white/5 py-1">
                <span className="paytable-thumb" aria-label={symbol.label}>
                  {theme.id === 'book-of-toro' ? (
                    <img
                      src={
                        symbol.id === 'cape'
                          ? '/symbols/toro/toro-paw.jpg'
                          : symbol.id === 'horn'
                            ? '/symbols/toro/toro-head.jpg'
                          : symbol.id === 'arena'
                            ? '/symbols/toro/toro-charge.jpg'
                          : symbol.id === 'matador'
                            ? '/symbols/toro/toro-leap.jpg'
                            : '/symbols/toro/toro-king.jpg'
                      }
                      alt=""
                    />
                  ) : (
                    <span aria-hidden="true">{symbol.glyph}</span>
                  )}
                </span>
                <span className="text-[var(--muted)]">×{symbol.payouts.join('/')}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-2 font-[family-name:var(--font-display)] text-sm tracking-[0.18em] uppercase" style={{ color: 'var(--slot-accent)' }}>
            Libro
          </h3>
          <p className="text-sm text-[var(--cream)]/85">
            {theme.id === 'book-of-toro' ? (
              <img className="paytable-book inline-block" src="/symbols/toro/toro-book.jpg" alt="" />
            ) : (
              <span className="mr-2 text-xl" aria-hidden="true">{book.glyph}</span>
            )}{' '}
            Wild + scatter. 3+ libri = 10 free spins con simbolo espandente.
          </p>
        </div>
      </div>
    </div>
  )
}
