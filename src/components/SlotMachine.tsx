import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useCredits } from '../context/CreditsContext'
import { resolveArt } from '../game/artMap'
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
import { SymbolGlyph } from './SymbolGlyph'

type SlotMachineProps = {
  theme: SlotTheme
}

type FxMode = 'none' | 'win' | 'bigwin' | 'freespins' | 'expand' | 'scatter'

const LINE_NUMBERS_LEFT = [1, 2, 3, 4, 5]
const LINE_NUMBERS_RIGHT = [6, 7, 8, 9, 10]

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
    setMessage(`${theme.name} — stile Book premium`)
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
          setMessage(big ? `BIG WIN! +${outcome.totalWin}` : `Vincita: +${outcome.totalWin}`)
        } else if (outcome.freeSpinsTriggered) {
          setMessage('Free spins attivati dal Libro!')
        } else {
          setMessage('Nessuna linea. Cerca i Libri.')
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

    if (!inFree) setCredits((value) => value - bet)
    else {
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
    setMessage(inFree ? `Free spin… resta ${Math.max(0, freeSpins - 1)}` : 'I rulli stanno girando...')

    if (outcome.scatterCount >= 2) {
      setFx('scatter')
      clearFxSoon(900)
    }
  }, [spinning, freeSpins, credits, bet, theme, expandingSymbol, setCredits, clearFxSoon])

  useEffect(() => {
    if (spinning || autoSpinLeft <= 0 || freeSpins <= 0) return
    const t = window.setTimeout(() => spin(), 1400)
    return () => window.clearTimeout(t)
  }, [spinning, autoSpinLeft, freeSpins, spin, lastWin, fx])

  const canSpin = !spinning && (freeSpins > 0 || credits >= bet)
  const letterSymbols = theme.symbols.filter((s) => s.kind === 'letter')
  const themeSymbols = theme.symbols.filter((s) => s.kind === 'theme')
  const book = theme.symbols.find((s) => s.kind === 'book')!
  const bookArt = resolveArt(theme.id, 'book')

  return (
    <div
      className={`slot-shell book-shell temple-shell ${freeSpins > 0 ? 'in-freespins' : ''}`}
      style={
        {
          '--slot-accent': theme.accent,
          '--slot-accent-soft': theme.accentSoft,
          '--slot-panel': theme.panel,
          '--slot-glow': theme.glow,
        } as CSSProperties
      }
    >
      <SlotFX mode={fx} themeId={theme.id} expandingSymbol={expandingSymbol} amount={fxAmount} />

      <div className="temple-logo">
        <div className="temple-wing" aria-hidden="true" />
        <h2>{theme.name}</h2>
        <div className="temple-wing mirror" aria-hidden="true" />
      </div>

      <div className="hud-row">
        <div>
          <p className="hud-label">Crediti</p>
          <p className="hud-value">{credits}</p>
        </div>
        <div className="text-center">
          <p className="hud-label">Free spins</p>
          <p className="hud-value" style={{ color: freeSpins ? 'var(--slot-accent)' : undefined }}>
            {freeSpins}
          </p>
          {expandingSymbol && freeSpins > 0 && (
            <div className="mt-1 flex justify-center">
              <SymbolGlyph symbol={expandingSymbol} themeId={theme.id} compact />
            </div>
          )}
        </div>
        <div className="text-right">
          <p className="hud-label">Vincita</p>
          <p className="hud-value win">{lastWin}</p>
        </div>
      </div>

      <div className="temple-frame">
        <div className="payline-rail left" aria-hidden="true">
          {LINE_NUMBERS_LEFT.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>

        <div className="reel-bank book-reels" role="group" aria-label={`Rulli ${theme.name}`}>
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

        <div className="payline-rail right" aria-hidden="true">
          {LINE_NUMBERS_RIGHT.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>

      <p className="status-line" aria-live="polite">
        {message}
      </p>

      <div className="bet-row">
        {BET_OPTIONS.map((value) => {
          const active = bet === value
          return (
            <button
              key={value}
              type="button"
              disabled={spinning || freeSpins > 0}
              onClick={() => setBet(value)}
              className={`bet-chip ${active ? 'is-active' : ''}`}
            >
              {value}
            </button>
          )
        })}
      </div>

      <div className="action-row">
        <button type="button" className="spin-book" disabled={!canSpin} onClick={spin}>
          {spinning ? 'Girando...' : freeSpins > 0 ? 'Free spin' : 'Gira'}
        </button>
        <button
          type="button"
          className="reset-btn"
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
          Ripristina
        </button>
      </div>

      <div className="paytable-premium">
        <div>
          <h3>Lettere</h3>
          <ul>
            {letterSymbols.map((symbol) => (
              <li key={symbol.id}>
                <SymbolGlyph symbol={symbol} themeId={theme.id} compact />
                <span>×{symbol.payouts.join('/')}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Simboli</h3>
          <ul>
            {themeSymbols.map((symbol) => (
              <li key={symbol.id}>
                <SymbolGlyph symbol={symbol} themeId={theme.id} compact />
                <span>×{symbol.payouts.join('/')}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Libro</h3>
          <div className="book-help">
            {bookArt ? <img src={bookArt} alt="" /> : null}
            <p>
              <strong>{book.label}</strong>: wild + scatter. 3+ libri = 10 free spins con simbolo
              espandente.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
