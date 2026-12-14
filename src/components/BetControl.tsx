import { useEffect, useRef, useState } from 'react'
import { BET_STEPS, clampBetIndex, nearestBetIndex } from '../game/bets'
import { formatEuro } from '../game/money'
import { MAX_BET, MIN_BET } from '../game/types'

type BetControlProps = {
  value: number
  disabled?: boolean
  onChange: (value: number) => void
  min?: number
  max?: number
}

function clampBet(raw: number, min: number, max: number) {
  if (!Number.isFinite(raw)) return min
  return Math.min(max, Math.max(min, Number(raw.toFixed(2))))
}

export function BetControl({
  value,
  disabled = false,
  onChange,
  min = MIN_BET,
  max = MAX_BET,
}: BetControlProps) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const index = nearestBetIndex(value)
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  useEffect(() => {
    if (!editing) return
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [editing])

  useEffect(() => {
    if (disabled) {
      setEditing(false)
      setOpen(false)
    }
  }, [disabled])

  function step(delta: number) {
    const next = clampBetIndex(index + delta)
    onChange(clampBet(BET_STEPS[next], min, max))
  }

  function commitDraft() {
    const parsed = Number(draft.replace(',', '.'))
    const next = clampBet(parsed, min, max)
    onChange(next)
    setEditing(false)
    setDraft('')
  }

  function startEdit() {
    if (disabled) return
    setOpen(false)
    setDraft(String(value))
    setEditing(true)
  }

  return (
    <div className="bet-control" ref={rootRef}>
      <p className="bet-control-label">Puntata</p>
      <div className="bet-control-row">
        <button
          type="button"
          className="bet-lever"
          disabled={disabled || index <= 0 || value <= min}
          onClick={() => step(-1)}
          aria-label="Diminuisci puntata"
        >
          −
        </button>

        {editing ? (
          <input
            ref={inputRef}
            className="bet-value bet-value-input"
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={0.2}
            value={draft}
            aria-label="Puntata personalizzata"
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commitDraft}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                commitDraft()
              }
              if (event.key === 'Escape') {
                setEditing(false)
                setDraft('')
              }
            }}
          />
        ) : (
          <button
            type="button"
            className="bet-value"
            disabled={disabled}
            onClick={startEdit}
            onDoubleClick={() => {
              if (!disabled) setOpen(true)
            }}
            title="Clicca per inserire un importo"
            aria-label={`Puntata ${formatEuro(value)}. Clicca per modificare`}
          >
            {formatEuro(value)}
          </button>
        )}

        <button
          type="button"
          className="bet-lever"
          disabled={disabled || index >= BET_STEPS.length - 1 || value >= max}
          onClick={() => step(1)}
          aria-label="Aumenta puntata"
        >
          +
        </button>
      </div>

      {open && !editing && (
        <div className="bet-popover" role="listbox" aria-label="Scegli puntata">
          {BET_STEPS.filter((stepValue) => stepValue >= min && stepValue <= max).map((stepValue) => (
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
