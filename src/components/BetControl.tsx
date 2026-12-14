import { Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { formatEuro } from '../game/money'
import { MAX_BET, MIN_BET } from '../game/types'

type BetControlProps = {
  value: number
  disabled?: boolean
  onChange: (value: number) => void
  min?: number
  max?: number
  /** Saldo disponibile: MAX non supera questo */
  balance?: number
  onClickSound?: () => void
}

function clampBet(raw: number, min: number, max: number) {
  if (!Number.isFinite(raw)) return min
  return Math.min(max, Math.max(min, Number(raw.toFixed(2))))
}

function smartStep(value: number): number {
  if (value < 1) return 0.1
  if (value <= 10) return 0.5
  return 1
}

export function BetControl({
  value,
  disabled = false,
  onChange,
  min = MIN_BET,
  max = MAX_BET,
  balance,
  onClickSound,
}: BetControlProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [pulse, setPulse] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const effectiveMax = clampBet(
    balance != null ? Math.min(max, Math.max(min, balance)) : max,
    min,
    max,
  )

  useEffect(() => {
    if (!editing) return
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [editing])

  useEffect(() => {
    if (disabled) setEditing(false)
  }, [disabled])

  function bump(next: number) {
    const clamped = clampBet(next, min, effectiveMax)
    if (clamped === value) return
    onClickSound?.()
    onChange(clamped)
    setPulse(true)
    window.setTimeout(() => setPulse(false), 220)
  }

  function increaseBet() {
    if (disabled || value >= effectiveMax) return
    bump(value + smartStep(value))
  }

  function decreaseBet() {
    if (disabled || value <= min) return
    const step = smartStep(Math.max(min, value - 0.01))
    bump(value - step)
  }

  function setHalf() {
    if (disabled) return
    bump(value / 2)
  }

  function setDouble() {
    if (disabled) return
    bump(value * 2)
  }

  function setMin() {
    if (disabled) return
    bump(min)
  }

  function setMaxBet() {
    if (disabled) return
    bump(effectiveMax)
  }

  function commitDraft() {
    const parsed = Number(String(draft).replace(',', '.'))
    bump(parsed)
    setEditing(false)
    setDraft('')
  }

  function startEdit() {
    if (disabled) return
    onClickSound?.()
    setDraft(String(value))
    setEditing(true)
  }

  const atMin = value <= min
  const atMax = value >= effectiveMax

  return (
    <div className="bet-control bet-control-pro">
      <p className="bet-control-label">Puntata</p>
      <div className="bet-control-row">
        <button
          type="button"
          className="bet-lever"
          disabled={disabled || atMin}
          onClick={decreaseBet}
          aria-label="Diminuisci puntata"
        >
          <Minus size={22} strokeWidth={2.5} aria-hidden />
        </button>

        {editing ? (
          <input
            ref={inputRef}
            className={`bet-value bet-value-input${pulse ? ' is-pulse' : ''}`}
            type="number"
            inputMode="decimal"
            min={min}
            max={effectiveMax}
            step={0.1}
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
            className={`bet-value${pulse ? ' is-pulse' : ''}`}
            disabled={disabled}
            onClick={startEdit}
            title="Clicca per inserire un importo"
            aria-label={`Puntata ${formatEuro(value)}. Clicca per modificare`}
          >
            {formatEuro(value)}
          </button>
        )}

        <button
          type="button"
          className="bet-lever"
          disabled={disabled || atMax}
          onClick={increaseBet}
          aria-label="Aumenta puntata"
        >
          <Plus size={22} strokeWidth={2.5} aria-hidden />
        </button>
      </div>

      <div className="bet-quick-row" role="group" aria-label="Puntate rapide">
        <button type="button" className="bet-quick" disabled={disabled || atMin} onClick={setMin}>
          MIN
        </button>
        <button type="button" className="bet-quick" disabled={disabled || atMin} onClick={setHalf}>
          ½
        </button>
        <button type="button" className="bet-quick" disabled={disabled || atMax} onClick={setDouble}>
          ×2
        </button>
        <button type="button" className="bet-quick" disabled={disabled || atMax} onClick={setMaxBet}>
          MAX
        </button>
      </div>
    </div>
  )
}
