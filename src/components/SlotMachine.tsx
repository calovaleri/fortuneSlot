import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useCredits } from '../context/CreditsContext'
import {
  BET_OPTIONS,
  evaluateWin,
  pickSymbol,
  type SlotSymbol,
  type SlotTheme,
} from '../game/symbols'
import { Reel } from './Reel'

type SlotMachineProps = {
  theme: SlotTheme
}

function initialReels(theme: SlotTheme): SlotSymbol[] {
  return [
    pickSymbol(theme.symbols),
    pickSymbol(theme.symbols),
    pickSymbol(theme.symbols),
  ]
}

export function SlotMachine({ theme }: SlotMachineProps) {
  const { credits, setCredits, resetCredits } = useCredits()
  const [bet, setBet] = useState<(typeof BET_OPTIONS)[number]>(25)
  const [reels, setReels] = useState<SlotSymbol[]>(() => initialReels(theme))
  const [spinning, setSpinning] = useState([false, false, false])
  const [message, setMessage] = useState('Scegli la puntata e lancia i rulli.')
  const [lastWin, setLastWin] = useState(0)
  const [busy, setBusy] = useState(false)
  const timers = useRef<number[]>([])

  useEffect(() => {
    setReels(initialReels(theme))
    setSpinning([false, false, false])
    setLastWin(0)
    setMessage(`Benvenuto in ${theme.name}.`)
    setBusy(false)
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id))
      timers.current = []
    }
  }, [theme])

  function clearTimers() {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
  }

  function spin() {
    if (busy) return
    if (credits < bet) {
      setMessage('Crediti insufficienti. Riduci la puntata o ripristina i crediti.')
      return
    }

    clearTimers()
    setBusy(true)
    setLastWin(0)
    setCredits((value) => value - bet)
    setMessage('Animazione in corso...')
    setSpinning([true, true, true])

    const result = [
      pickSymbol(theme.symbols),
      pickSymbol(theme.symbols),
      pickSymbol(theme.symbols),
    ]
    const stopDelays = [750, 1200, 1650]

    stopDelays.forEach((delay, index) => {
      const id = window.setTimeout(() => {
        setReels((current) => {
          const next = [...current]
          next[index] = result[index]
          return next
        })
        setSpinning((current) => {
          const next = [...current]
          next[index] = false
          return next
        })

        if (index === stopDelays.length - 1) {
          const win = evaluateWin(result, bet)
          setLastWin(win)
          if (win > 0) {
            setCredits((value) => value + win)
            setMessage(
              win >= bet * 15
                ? `Grande vincita virtuale! +${win}`
                : `Vincita! +${win} crediti`,
            )
          } else {
            setMessage('Nessuna combinazione. Ritenta.')
          }
          setBusy(false)
        }
      }, delay)
      timers.current.push(id)
    })
  }

  const canSpin = !busy && credits >= bet
  const highlightWin = lastWin > 0 && !busy

  return (
    <div
      className={`slot-shell animation-${theme.animation} w-full max-w-lg border p-4 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-6`}
      style={
        {
          '--slot-accent': theme.accent,
          '--slot-accent-soft': theme.accentSoft,
          '--slot-panel': theme.panel,
          '--slot-glow': theme.glow,
          borderColor: 'color-mix(in srgb, var(--slot-accent) 40%, transparent)',
          background: 'color-mix(in srgb, var(--slot-panel) 92%, black)',
        } as CSSProperties
      }
    >
      <div className="mb-4 flex items-end justify-between gap-3 border-b pb-3" style={{ borderColor: 'color-mix(in srgb, var(--slot-accent) 25%, transparent)' }}>
        <div>
          <p className="text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">Crediti</p>
          <p className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl" style={{ color: 'var(--slot-accent-soft)' }}>
            {credits}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">Ultima vincita</p>
          <p className="font-[family-name:var(--font-display)] text-2xl text-[var(--win)] sm:text-3xl">
            {lastWin}
          </p>
        </div>
      </div>

      <div
        className="reel-stage mb-5 flex items-center justify-center gap-2 py-5 sm:gap-3"
        role="group"
        aria-label={`Rulli ${theme.name}`}
      >
        {reels.map((symbol, index) => (
          <Reel
            key={`${theme.id}-${index}`}
            symbol={symbol}
            spinning={spinning[index]}
            animation={theme.animation}
            highlight={highlightWin}
            index={index}
          />
        ))}
      </div>

      <p className="mb-5 min-h-10 text-center text-sm text-[var(--cream)]/90" aria-live="polite">
        {message}
      </p>

      <div className="mb-5">
        <p className="mb-2 text-center text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">
          Puntata
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {BET_OPTIONS.map((value) => {
            const active = bet === value
            return (
              <button
                key={value}
                type="button"
                disabled={busy}
                onClick={() => setBet(value)}
                className="min-w-16 border px-3 py-2 text-sm font-semibold transition disabled:opacity-60"
                style={
                  active
                    ? {
                        borderColor: 'var(--slot-accent)',
                        background: 'var(--slot-accent)',
                        color: '#07140f',
                      }
                    : {
                        borderColor: 'color-mix(in srgb, var(--slot-accent) 30%, transparent)',
                        color: 'var(--cream)',
                      }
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
          className="spin-btn flex-1 border px-4 py-3 font-[family-name:var(--font-display)] text-lg tracking-[0.18em] uppercase transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          style={{
            borderColor: 'var(--slot-accent)',
            background: 'var(--slot-accent)',
            color: '#07140f',
          }}
          disabled={!canSpin}
          onClick={spin}
        >
          {busy ? 'Animando...' : 'Gira'}
        </button>
        <button
          type="button"
          className="border px-4 py-3 text-sm tracking-[0.12em] text-[var(--muted)] uppercase transition hover:text-[var(--cream)] disabled:opacity-50"
          style={{ borderColor: 'color-mix(in srgb, var(--slot-accent) 30%, transparent)' }}
          disabled={busy}
          onClick={() => {
            resetCredits()
            setLastWin(0)
            setMessage('Crediti ripristinati.')
          }}
        >
          Ripristina crediti
        </button>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
        {theme.symbols.map((symbol) => (
          <li
            key={symbol.id}
            className="flex items-center justify-between border-b py-2 text-sm"
            style={{ borderColor: 'color-mix(in srgb, var(--slot-accent) 18%, transparent)' }}
          >
            <span className="flex items-center gap-2">
              <span aria-hidden="true">{symbol.emoji}</span>
              <span>{symbol.label}</span>
            </span>
            <span className="font-semibold" style={{ color: 'var(--slot-accent-soft)' }}>
              ×{symbol.payout}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
