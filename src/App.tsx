import { useEffect, useRef, useState } from 'react'
import { Paytable } from './components/Paytable'
import { Reel } from './components/Reel'
import {
  BET_OPTIONS,
  STARTING_CREDITS,
  evaluateWin,
  pickSymbol,
  type SlotSymbol,
} from './game/symbols'

function initialReels(): SlotSymbol[] {
  return [pickSymbol(), pickSymbol(), pickSymbol()]
}

export default function App() {
  const [credits, setCredits] = useState(STARTING_CREDITS)
  const [bet, setBet] = useState<(typeof BET_OPTIONS)[number]>(25)
  const [reels, setReels] = useState<SlotSymbol[]>(initialReels)
  const [spinning, setSpinning] = useState([false, false, false])
  const [message, setMessage] = useState('Scegli la puntata e gira i rulli.')
  const [lastWin, setLastWin] = useState(0)
  const [busy, setBusy] = useState(false)
  const timers = useRef<number[]>([])

  useEffect(() => {
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  function clearTimers() {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
  }

  function resetBank() {
    if (busy) return
    setCredits(STARTING_CREDITS)
    setLastWin(0)
    setMessage('Crediti ripristinati. Buona fortuna!')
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
    setMessage('I rulli girano...')
    setSpinning([true, true, true])

    const result = [pickSymbol(), pickSymbol(), pickSymbol()]
    const stopDelays = [700, 1100, 1500]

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
                ? `Jackpot virtuale! +${win} crediti`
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
    <div className="relative mx-auto flex min-h-svh w-full max-w-3xl flex-col">
      <header className="rise-in px-4 pt-8 text-center sm:pt-12">
        <p className="mb-2 text-xs tracking-[0.35em] text-[var(--muted)] uppercase">
          Demo gratuita · crediti virtuali
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-black tracking-[0.12em] text-[var(--gold)] sm:text-6xl">
          FORTUNE SLOT
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-[var(--cream)]/80 sm:text-base">
          Tre rulli, una linea centrale. Nessun soldo reale: solo gioco per divertimento.
        </p>
      </header>

      <main className="rise-in flex flex-1 flex-col items-center justify-center px-4 py-8" style={{ animationDelay: '60ms' }}>
        <div className="w-full max-w-lg border border-[var(--gold)]/35 bg-[var(--panel)]/90 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-6">
          <div className="mb-4 flex items-end justify-between gap-3 border-b border-[var(--panel-edge)] pb-3">
            <div>
              <p className="text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">Crediti</p>
              <p className="font-[family-name:var(--font-display)] text-2xl text-[var(--gold-soft)] sm:text-3xl">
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
            className="mb-5 flex items-center justify-center gap-2 rounded-sm bg-black/35 py-5 sm:gap-3"
            role="group"
            aria-label="Rulli della slot"
          >
            {reels.map((symbol, index) => (
              <Reel
                key={`${symbol.id}-${index}-${spinning[index]}`}
                symbol={symbol}
                spinning={spinning[index]}
                delayMs={index * 80}
                highlight={highlightWin}
              />
            ))}
          </div>

          <p
            className="mb-5 min-h-10 text-center text-sm text-[var(--cream)]/90"
            aria-live="polite"
          >
            {message}
          </p>

          <div className="mb-5">
            <p className="mb-2 text-center text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">
              Puntata
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {BET_OPTIONS.map((value) => (
                <button
                  key={value}
                  type="button"
                  disabled={busy}
                  onClick={() => setBet(value)}
                  className={[
                    'min-w-16 border px-3 py-2 text-sm font-semibold transition',
                    bet === value
                      ? 'border-[var(--gold)] bg-[var(--gold)] text-[var(--ink)]'
                      : 'border-[var(--panel-edge)] bg-transparent text-[var(--cream)] hover:border-[var(--gold)]/70',
                    busy ? 'opacity-60' : '',
                  ].join(' ')}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="spin-btn flex-1 border border-[var(--crimson)] bg-[var(--crimson)] px-4 py-3 font-[family-name:var(--font-display)] text-lg tracking-[0.18em] text-[var(--cream)] uppercase transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!canSpin}
              onClick={spin}
            >
              {busy ? 'Girando...' : 'Gira'}
            </button>
            <button
              type="button"
              className="border border-[var(--panel-edge)] px-4 py-3 text-sm tracking-[0.12em] text-[var(--muted)] uppercase transition hover:border-[var(--gold)]/50 hover:text-[var(--cream)] disabled:opacity-50"
              disabled={busy}
              onClick={resetBank}
            >
              Ripristina crediti
            </button>
          </div>
        </div>
      </main>

      <Paytable />

      <footer className="px-4 pb-8 text-center text-xs text-[var(--muted)]">
        Fortune Slot è un prototipo dimostrativo. Non consente depositi, prelievi o scommesse con denaro reale.
      </footer>
    </div>
  )
}
