import { useEffect, useRef, useState } from 'react'
import { BET_STEPS, clampBetIndex, nearestBetIndex } from '../game/bets'
import { formatEuro } from '../game/money'

type BetControlProps = {
  value: number
  disabled?: boolean
  onChange: (value: number) => void
}

export function BetControl({ value, disabled = false, onChange }: BetControlProps) {
  const [open, setOpen] = useState(false)
  const index = nearestBetIndex(value)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  function step(delta: number) {
    const next = clampBetIndex(index + delta)
    onChange(BET_STEPS[next])
  }

  return (
    <div className="bet-control" ref={rootRef}>
      <p className="bet-control-label">Puntata</p>
      <div className="bet-control-row">
        <button
          type="button"
          className="bet-lever"
          disabled={disabled || index <= 0}
          onClick={() => step(-1)}
          aria-label="Diminuisci puntata"
        >
          −
        </button>

        <button
          type="button"
          className="bet-value"
          disabled={disabled}
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={open}
        >
          {formatEuro(value)}
        </button>

        <button
          type="button"
          className="bet-lever"
          disabled={disabled || index >= BET_STEPS.length - 1}
          onClick={() => step(1)}
          aria-label="Aumenta puntata"
        >
          +
        </button>
      </div>

      {open && (
        <div className="bet-popover" role="listbox" aria-label="Scegli puntata">
          {BET_STEPS.map((stepValue) => (
            <button
              key={stepValue}
              type="button"
              role="option"
              aria-selected={stepValue === value}
              className={stepValue === value ? 'is-active' : ''}
              onClick={() => {
                onChange(stepValue)
                setOpen(false)
              }}
            >
              {formatEuro(stepValue)}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
