import { Volume2, VolumeX } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../context/AccountContext'
import { useCredits } from '../context/CreditsContext'
import { useDemo } from '../context/DemoContext'
import { useHub } from '../context/HubContext'
import { resolveArt } from '../game/artMap'
import {
  chooseExpandingSymbol,
  emptyGrid,
  resolveSpin,
  type SpinOutcome,
} from '../game/engine'
import {
  EVENT_CATALOG,
  THEME_EVENTS,
  THEME_FRAMES,
  rollSideEvent,
  type TriggeredEvent,
} from '../game/events'
import { formatEuro } from '../game/money'
import {
  playCoinDrop,
  playReelStart,
  playSpinClick,
  playWinChime,
  stopReelLoop,
  vibrateWin,
} from '../game/sounds'
import { useSlotAudio } from '../hooks/useSlotAudio'
import type { Grid, SlotSymbol, SlotTheme } from '../game/types'
import { MAX_BET, MIN_BET, REEL_COUNT } from '../game/types'
import { topWinTier, type WinTier } from '../game/winSpectacle'
import { BetControl } from './BetControl'
import { ReelColumn } from './ReelColumn'
import { SlotFX } from './SlotFX'
import { SymbolGlyph } from './SymbolGlyph'
import { EventIcon } from './toro/EventIcon'
import { PaylineGlow } from './toro/PaylineGlow'
import { ToroWinValue } from './toro/ToroWinValue'
import { useCountUp } from './toro/useCountUp'
import {
  getProgressiveWinTier,
  winCountUpMs,
  WinOverlay,
  type ProgressiveWinTier,
} from './toro/WinOverlay'
import { WinSpectacle } from './WinSpectacle'
import { ENV_ART } from '../game/letterStyles'
import './fortune/slot-premium.css'
import './fortune/toro-slot.css'
import './fortune/smeraldo-slot.css'

function delay(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function allReels(spinning: boolean) {
  return Array.from({ length: REEL_COUNT }, () => spinning)
}

type SlotMachineProps = {
  theme: SlotTheme
}

type FxMode =
  | 'none'
  | 'win'
  | 'bigwin'
  | 'freespins'
  | 'expand'
  | 'scatter'
  | 'event'

const LINE_NUMBERS_LEFT = [1, 2, 3, 4, 5]
const LINE_NUMBERS_RIGHT = [6, 7, 8, 9, 10]

export function SlotMachine({ theme }: SlotMachineProps) {
  const live = useCredits()
  const demo = useDemo()
  const { isDemo, demoCredits, setDemoCredits } = demo
  const credits = isDemo ? demoCredits : live.credits
  const setCredits = isDemo ? setDemoCredits : live.setCredits
  const { canPlay, playBlockReason, kycStatus, hasDeposited, registered } = useAccount()
  const {
    addSpin,
    limits,
    sessionExpired,
    canTakeLoss,
    trackSpinLoss,
    pushNotification,
    settings,
  } = useHub()
  const gatesOff = isDemo
  const soundOn = settings.sound
  const {
    muted: audioMuted,
    volume: audioVolume,
    setVolume: setAudioVolume,
    toggleMute,
    playClick,
    playSpin,
    stopSpin,
    playReelStop,
    playWinSmall,
    playWinBig,
    playWinMega,
    playSpecial,
  } = useSlotAudio(theme.id, soundOn)
  const BET_KEY = 'fortune-hall-last-bet-v1'
  const [bet, setBet] = useState(() => {
    try {
      const raw = localStorage.getItem(BET_KEY)
      const n = raw == null ? 1 : Number(raw)
      if (Number.isFinite(n) && n >= MIN_BET && n <= MAX_BET) return Number(n.toFixed(2))
    } catch {
      // ignore
    }
    return 1
  })

  useEffect(() => {
    try {
      localStorage.setItem(BET_KEY, String(bet))
    } catch {
      // ignore
    }
  }, [bet])

  const applyBet = useCallback(
    (value: number) => {
      const capped = gatesOff ? value : Math.min(value, limits.maxBet)
      setBet(Number(Math.max(MIN_BET, Math.min(MAX_BET, capped)).toFixed(2)))
    },
    [gatesOff, limits.maxBet],
  )
  const [turbo, setTurbo] = useState(false)
  const [grid, setGrid] = useState<Grid>(() => emptyGrid(theme))
  const [spinning, setSpinning] = useState(false)
  const [reelSpinning, setReelSpinning] = useState<boolean[]>(() => allReels(false))
  const [stoppedReels, setStoppedReels] = useState<number[]>([])
  const stopSeqRef = useRef(0)
  const [message, setMessage] = useState('Saldo in euro · non prelevabile')
  const [lastWin, setLastWin] = useState(0)
  const [highlight, setHighlight] = useState<Array<{ reel: number; row: number }>>([])
  const [expandedReels, setExpandedReels] = useState<number[]>([])
  const [expandingAnim, setExpandingAnim] = useState(false)
  const [pending, setPending] = useState<SpinOutcome | null>(null)
  const [pendingEvent, setPendingEvent] = useState<TriggeredEvent>(null)
  const [freeSpins, setFreeSpins] = useState(0)
  const [expandingSymbol, setExpandingSymbol] = useState<SlotSymbol | null>(null)
  const [fx, setFx] = useState<FxMode>('none')
  const [fxAmount, setFxAmount] = useState(0)
  const [fxEventLabel, setFxEventLabel] = useState('')
  const [autoSpinLeft, setAutoSpinLeft] = useState(0)
  const [auroraLeft, setAuroraLeft] = useState(0)
  const [paytableOpen, setPaytableOpen] = useState(false)
  const [spectacle, setSpectacle] = useState<{
    tier: WinTier
    amount: number
    salt: number
  } | null>(null)
  const [toroLines, setToroLines] = useState<SpinOutcome['lineWins']>([])
  const [toroPulse, setToroPulse] = useState(false)
  const [toroCountUp, setToroCountUp] = useState(false)
  const [toroCountMs, setToroCountMs] = useState(700)
  const [winFxLock, setWinFxLock] = useState(false)
  const [toroWinFx, setToroWinFx] = useState<{ winAmount: number; betAmount: number } | null>(
    null,
  )

  const frame = THEME_FRAMES[theme.id] ?? 'temple'
  const roomEvents = THEME_EVENTS[theme.id] ?? ['book_expand']
  const inBonus = freeSpins > 0
  const turboActive = turbo && !inBonus

  useEffect(() => {
    setGrid(emptyGrid(theme))
    stopSeqRef.current += 1
    setSpinning(false)
    setReelSpinning(allReels(false))
    setStoppedReels([])
    setLastWin(0)
    setHighlight([])
    setExpandedReels([])
    setExpandingAnim(false)
    setPending(null)
    setPendingEvent(null)
    setFreeSpins(0)
    setExpandingSymbol(null)
    setFx('none')
    setAutoSpinLeft(0)
    setAuroraLeft(0)
    setPaytableOpen(false)
    setTurbo(false)
    setSpectacle(null)
    setToroLines([])
    setToroPulse(false)
    setToroCountUp(false)
    setToroCountMs(700)
    setWinFxLock(false)
    setToroWinFx(null)
    stopReelLoop()
    setMessage(
      isDemo
        ? `${theme.name} · DEMO 1:1 · gate disattivati`
        : `${theme.name} · eventi speciali attivi`,
    )
  }, [theme, isDemo])

  useEffect(() => () => stopReelLoop(), [])

  useEffect(() => {
    if (!import.meta.env.DEV) return
    void import('../game/simulateRtp').then((m) => m.runDevSlotMathCheck(theme.id))
  }, [theme.id])

  useEffect(() => {
    if (inBonus && turbo) setTurbo(false)
  }, [inBonus, turbo])

  const isToro = theme.id === 'book-of-toro'
  const isSmeraldo = theme.id === 'book-of-jungle'
  /** Premium UX su tutte le Book-slot; skin extra Toro/Smeraldo */
  const isPremium = true
  const premiumClass = [
    'slot-premium',
    isToro ? 'toro-premium' : '',
    isSmeraldo ? 'smeraldo-premium' : '',
  ]
    .filter(Boolean)
    .join(' ')
  const displayedWin = useCountUp(lastWin, isPremium && toroCountUp, toroCountMs)
  const envArt = ENV_ART[theme.id]
  const megaAt = isToro ? 50 : 20

  const clearToroWinFx = useCallback(() => {
    setWinFxLock(false)
    setToroWinFx(null)
    setToroPulse(false)
    setToroCountUp(false)
  }, [])
  const stopDelays = useMemo(
    () =>
      Array.from({ length: REEL_COUNT }, (_, i) =>
        turboActive ? 220 + i * 90 : 800 + i * 320,
      ),
    [turboActive],
  )

  /** Stop sequenziale Toro: base 1000ms, poi +250ms per rullo */
  const runToroSequentialStops = useCallback(
    async (seq: number) => {
      const baseMs = turboActive ? 500 : 1000
      const gapMs = turboActive ? 140 : 250
      await delay(baseMs)
      if (stopSeqRef.current !== seq) return
      for (let i = 0; i < REEL_COUNT; i += 1) {
        setReelSpinning((prev) => {
          const next = [...prev]
          next[i] = false
          return next
        })
        if (i < REEL_COUNT - 1) {
          await delay(gapMs)
          if (stopSeqRef.current !== seq) return
        }
      }
    },
    [turboActive],
  )

  const clearFxSoon = useCallback(
    (ms = 1800) => {
      window.setTimeout(() => setFx('none'), turboActive ? Math.max(400, ms * 0.45) : ms)
    },
    [turboActive],
  )

  const showEventFx = useCallback(
    (label: string) => {
      setFxEventLabel(label)
      setFx('event')
      clearFxSoon(1600)
    },
    [clearFxSoon],
  )

  const finishSpin = useCallback(
    (outcome: SpinOutcome, sideEvent: TriggeredEvent) => {
      const expandWait = turboActive ? 320 : 900

      const applyResult = () => {
        setGrid(outcome.displayGrid)
        setExpandedReels(outcome.expandedReels)
        let win = outcome.totalWin

        if (sideEvent?.id === 'multiplier_storm' && win > 0) {
          win = Number((win * sideEvent.mult).toFixed(2))
          showEventFx(`Tempesta ×${sideEvent.mult}`)
        }
        if (sideEvent?.id === 'tide_surge' && win > 0) {
          win = Number((win * sideEvent.mult).toFixed(2))
          showEventFx(`Marea ×${sideEvent.mult}`)
        }

        if (auroraLeft > 0 && win > 0) {
          win = Number((win * 1.5).toFixed(2))
          setAuroraLeft((n) => Math.max(0, n - 1))
        }

        if (sideEvent?.id === 'coin_rain') {
          win = Number((win + sideEvent.amount).toFixed(2))
          showEventFx(`Pioggia d’Oro +${formatEuro(sideEvent.amount)}`)
        }
        if (sideEvent?.id === 'duel_strike') {
          win = Number((win + sideEvent.amount).toFixed(2))
          showEventFx(
            sideEvent.amount > 0
              ? `Duello vinto +${formatEuro(sideEvent.amount)}`
              : 'Duello mancato',
          )
        }
        if (sideEvent?.id === 'jackpot_tease') {
          win = Number((win + sideEvent.amount).toFixed(2))
          showEventFx(`Teaser +${formatEuro(sideEvent.amount)}`)
        }
        if (sideEvent?.id === 'ember_burst') {
          win = Number((win + sideEvent.amount).toFixed(2))
          showEventFx(`Scoppio +${formatEuro(sideEvent.amount)}`)
        }

        setLastWin(win)
        setHighlight(outcome.lineWins.flatMap((w) => w.positions))

        const wasFree = Boolean(expandingSymbol)
        addSpin({
          themeId: theme.id,
          themeName: theme.name,
          bet: wasFree ? 0 : bet,
          win,
          freeSpin: wasFree,
        })

        if (!gatesOff && !wasFree && win < bet) {
          trackSpinLoss(Number((bet - win).toFixed(2)))
        }

        if (win > 0) {
          setCredits((value) => value + win)
          const premiumKind: ProgressiveWinTier | null = isPremium
            ? getProgressiveWinTier(win, bet, megaAt)
            : null

          if (premiumKind) {
            const countMs = winCountUpMs(premiumKind)
            setToroLines(outcome.lineWins)
            setToroPulse(true)
            setToroCountUp(true)
            setToroCountMs(countMs)
            setWinFxLock(true)
            setToroWinFx({ winAmount: win, betAmount: bet })
            window.setTimeout(() => setToroPulse(false), 1500)
            // FX premium (pulse / WinOverlay) — evita il popup SlotFX sopra la puntata
            setFx('none')
            setFxAmount(win)
            playWinChime(soundOn, premiumKind === 'mega' ? 5 : premiumKind === 'big' ? 3 : 1)
            playCoinDrop(soundOn, countMs)
            vibrateWin(premiumKind === 'normal' ? 'small' : premiumKind === 'big' ? 'medium' : 'mega')
            if (premiumKind === 'mega') playWinMega()
            else if (premiumKind === 'big') playWinBig()
            else playWinSmall()
            setSpectacle(null)

            if (premiumKind === 'big') {
              setMessage(`BIG WIN! +${formatEuro(win)}`)
            } else if (premiumKind === 'mega') {
              setMessage(`MEGA WIN! +${formatEuro(win)}`)
            } else {
              setMessage(`Vincita: +${formatEuro(win)}`)
            }

            if (premiumKind !== 'normal' && !gatesOff) {
              pushNotification({
                title: premiumKind === 'mega' ? 'Mega win' : 'Big win',
                body: `${theme.name}: +${formatEuro(win)}`,
                href: '/storico',
              })
            }
          } else {
            const tier = topWinTier(win)
            const big = win >= bet * 20 || (tier !== null && tier >= 100)
            setFx(big ? 'bigwin' : 'win')
            setFxAmount(win)
            if (tier) {
              setSpectacle({ tier, amount: win, salt: Math.random() })
              playWinChime(
                soundOn,
                tier >= 200 ? 5 : tier >= 100 ? 4 : tier >= 50 ? 3 : tier >= 20 ? 2 : tier >= 10 ? 1 : 0,
              )
              if (big) playWinBig()
              else playWinSmall()
              clearFxSoon(tier >= 100 ? 3200 : tier >= 50 ? 2600 : 2000)
              window.setTimeout(() => setSpectacle(null), tier >= 100 ? 3000 : 2200)
            } else {
              setSpectacle(null)
              playWinSmall()
              clearFxSoon(big ? 2400 : 1600)
            }
            setMessage(
              tier
                ? `Vincita €${tier}+ · +${formatEuro(win)}`
                : big
                  ? `BIG WIN! +${formatEuro(win)}`
                  : `Vincita: +${formatEuro(win)}`,
            )
            if (big && !gatesOff) {
              pushNotification({
                title: 'Big win',
                body: `${theme.name}: +${formatEuro(win)}`,
                href: '/storico',
              })
            }
          }
        } else if (outcome.freeSpinsTriggered) {
          setMessage('Free spins attivati!')
        } else if (sideEvent?.id === 'respins') {
          setMessage('Respin! Un nuovo giro gratis...')
          window.setTimeout(() => {
            setAutoSpinLeft((n) => n + 1)
          }, turboActive ? 400 : 900)
        } else {
          setMessage('Nessuna linea. Ritenta.')
        }

        if (sideEvent?.id === 'aurora_boost') {
          setAuroraLeft(sideEvent.spins)
          showEventFx(`Aura ×${sideEvent.spins} spin`)
        }

        if (sideEvent?.id === 'mystery_merge') {
          showEventFx('Mistero!')
          playSpecial()
        }
        if (sideEvent?.id === 'sticky_wilds') {
          showEventFx(`Wild ×${sideEvent.count}`)
          playSpecial()
        }
        if (sideEvent?.id === 'mirror_reels') {
          showEventFx('Specchio!')
          playSpecial()
        }

        if (outcome.freeSpinsTriggered > 0) {
          playSpecial()
          const special = chooseExpandingSymbol(theme)
          setExpandingSymbol(special)
          setTurbo(false)
          setFreeSpins((n) => n + outcome.freeSpinsTriggered)
          setFx('freespins')
          clearFxSoon(2200)
          window.setTimeout(() => {
            setFx('expand')
            clearFxSoon(2000)
          }, turboActive ? 350 : 900)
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
        }, expandWait)
      } else {
        applyResult()
      }
    },
    [
      bet,
      clearFxSoon,
      setCredits,
      theme,
      turboActive,
      auroraLeft,
      showEventFx,
      addSpin,
      trackSpinLoss,
      pushNotification,
      expandingSymbol,
      gatesOff,
      soundOn,
      isPremium,
      megaAt,
      playWinMega,
      playWinBig,
      playWinSmall,
      playSpecial,
    ],
  )

  useEffect(() => {
    if (!spinning || !pending) return
    if (stoppedReels.length < REEL_COUNT) return
    stopReelLoop()
    stopSpin()
    setSpinning(false)
    setReelSpinning(allReels(false))
    finishSpin(pending, pendingEvent)
    setPending(null)
    setPendingEvent(null)
  }, [stoppedReels, spinning, pending, pendingEvent, finishSpin, stopSpin])

  const onReelStopped = useCallback((reelIndex: number) => {
    setStoppedReels((current) =>
      current.includes(reelIndex) ? current : [...current, reelIndex],
    )
  }, [])

  const onReelStopSound = useCallback(
    (_reelIndex: number) => {
      playReelStop()
    },
    [playReelStop],
  )

  const spin = useCallback(() => {
    if (spinning || winFxLock) return
    const inFeature = freeSpins > 0
    const inGratis = autoSpinLeft > 0 && freeSpins <= 0
    const freePlay = inFeature || inGratis

    if (!gatesOff && !freePlay && !canPlay) {
      setMessage(playBlockReason ?? 'Completa registrazione, documenti e versamento.')
      return
    }

    if (!gatesOff && !freePlay && sessionExpired) {
      setMessage('Sessione scaduta. Vai su Limiti e avvia una nuova sessione.')
      return
    }

    if (!gatesOff && !freePlay && bet > limits.maxBet) {
      setMessage(`Puntata oltre il tuo limite (${formatEuro(limits.maxBet)}).`)
      return
    }

    if (!gatesOff && !freePlay) {
      const projected = canTakeLoss(bet)
      if (!projected.ok) {
        setMessage(projected.reason ?? 'Limite perdita raggiunto.')
        return
      }
    }

    if (!freePlay && credits < bet) {
      setMessage('Saldo insufficiente')
      return
    }

    if (!freePlay) setCredits((value) => value - bet)
    else if (inFeature) {
      setFreeSpins((n) => Math.max(0, n - 1))
      setAutoSpinLeft((n) => Math.max(0, n - 1))
    } else {
      setAutoSpinLeft((n) => Math.max(0, n - 1))
    }

    const sideEvent = freePlay ? null : rollSideEvent(theme.id, bet)

    const outcome = resolveSpin(theme, bet, {
      expandingSymbol: inFeature ? expandingSymbol : null,
      mysteryMerge: sideEvent?.id === 'mystery_merge',
      stickyWilds: sideEvent?.id === 'sticky_wilds' ? sideEvent.count : 0,
      mirrorReels: sideEvent?.id === 'mirror_reels',
    })

    setPending(outcome)
    setPendingEvent(sideEvent)
    setGrid(outcome.baseGrid)
    setLastWin(0)
    setHighlight([])
    setExpandedReels([])
    setExpandingAnim(false)
    setStoppedReels([])
    setSpectacle(null)
    setToroLines([])
    setToroPulse(false)
    setToroCountUp(false)
    setToroWinFx(null)
    setWinFxLock(false)
    setSpinning(true)
    setReelSpinning(allReels(true))
    playSpinClick(soundOn)
    playReelStart(soundOn)
    playClick()
    playSpin()
    setMessage(
      inFeature
        ? `Free spin… resta ${Math.max(0, freeSpins - 1)}`
        : inGratis
          ? 'Respin in corso...'
          : 'I rulli stanno girando...',
    )

    if (isPremium) {
      const seq = ++stopSeqRef.current
      void runToroSequentialStops(seq)
    }

    if (outcome.scatterCount >= 2) {
      setFx('scatter')
      playSpecial()
      clearFxSoon(900)
    }
  }, [
    spinning,
    winFxLock,
    freeSpins,
    autoSpinLeft,
    credits,
    bet,
    theme,
    expandingSymbol,
    setCredits,
    clearFxSoon,
    canPlay,
    playBlockReason,
    sessionExpired,
    limits.maxBet,
    canTakeLoss,
    gatesOff,
    soundOn,
    runToroSequentialStops,
    isPremium,
    playClick,
    playSpin,
    playSpecial,
  ])

  useEffect(() => {
    if (spinning || winFxLock || autoSpinLeft <= 0) return
    if (!gatesOff && !canPlay && freeSpins <= 0) return
    if (!gatesOff && sessionExpired && freeSpins <= 0) return
    const t = window.setTimeout(() => spin(), turboActive ? 450 : 1400)
    return () => window.clearTimeout(t)
  }, [
    spinning,
    winFxLock,
    autoSpinLeft,
    spin,
    lastWin,
    fx,
    turboActive,
    canPlay,
    freeSpins,
    sessionExpired,
    gatesOff,
  ])

  const canSpin =
    !spinning &&
    !winFxLock &&
    (freeSpins > 0 ||
      autoSpinLeft > 0 ||
      (credits >= bet &&
        (gatesOff || (canPlay && !sessionExpired && bet <= limits.maxBet))))
  const letterSymbols = theme.symbols.filter((s) => s.kind === 'letter')
  const themeSymbols = theme.symbols.filter((s) => s.kind === 'theme')
  const book = theme.symbols.find((s) => s.kind === 'book')!
  const bookArt = resolveArt(theme.id, 'book')

  return (
    <div
      className={`slot-shell book-shell temple-shell frame-${frame}${freeSpins > 0 ? ' in-freespins' : ''}${premiumClass ? ` ${premiumClass}` : ''}${spinning ? ' is-spinning' : ''}`}
      data-theme={theme.id}
      style={
        {
          '--slot-accent': theme.accent,
          '--slot-accent-soft': theme.accentSoft,
          '--slot-panel': theme.panel,
          '--slot-glow': theme.glow,
          ...(envArt ? { '--slot-env': `url(${envArt})` } : {}),
        } as CSSProperties
      }
    >
      <SlotFX
        mode={spectacle || winFxLock ? 'none' : fx}
        themeId={theme.id}
        expandingSymbol={expandingSymbol}
        amount={fxAmount}
        eventLabel={fxEventLabel}
      />
      {spectacle ? (
        <WinSpectacle
          themeId={theme.id}
          amount={spectacle.amount}
          tier={spectacle.tier}
          salt={spectacle.salt}
        />
      ) : null}
      {isPremium && toroWinFx ? (
        <WinOverlay
          winAmount={toroWinFx.winAmount}
          betAmount={toroWinFx.betAmount}
          active={winFxLock}
          soundEnabled={false}
          onComplete={clearToroWinFx}
          megaAt={megaAt}
          confettiColors={[
            theme.accent,
            theme.accentSoft,
            '#e2b84a',
            '#f6df9a',
            '#ffffff',
            theme.panel,
          ]}
        />
      ) : null}

      <div className="temple-logo">
        <div className="temple-wing" aria-hidden="true" />
        <h2>{theme.name}</h2>
        <div className="temple-wing mirror" aria-hidden="true" />
      </div>

      <div className="hud-row">
        <div>
          <p className="hud-label">Saldo</p>
          <p className="hud-value">{formatEuro(credits)}</p>
        </div>
        <div className="text-center">
          <p className="hud-label">Free / Aura</p>
          <p className="hud-value" style={{ color: freeSpins || auroraLeft ? 'var(--slot-accent)' : undefined }}>
            {freeSpins}
            {auroraLeft > 0 ? ` · A${auroraLeft}` : ''}
          </p>
          {expandingSymbol && freeSpins > 0 && (
            <div className="mt-1 flex justify-center">
              <SymbolGlyph symbol={expandingSymbol} themeId={theme.id} compact />
            </div>
          )}
        </div>
        <div className="text-right">
          <p className="hud-label">Vincita</p>
          {isPremium ? (
            <ToroWinValue value={toroCountUp ? displayedWin : lastWin} counting={toroCountUp && lastWin > 0} />
          ) : (
            <p className="hud-value win">{formatEuro(lastWin)}</p>
          )}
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
                spinning={isPremium ? reelSpinning[reelIndex] : spinning}
                autoStop={!isPremium}
                stopDelayMs={stopDelays[reelIndex]}
                highlightCells={!spinning ? rows : []}
                pulseWin={isPremium && toroPulse && !spinning}
                expanded={!expandingAnim && expandedReels.includes(reelIndex)}
                expanding={expandingAnim && expandedReels.includes(reelIndex)}
                reelIndex={reelIndex}
                soundEnabled={soundOn}
                onReelStopSound={onReelStopSound}
                onStopped={onReelStopped}
              />
            )
          })}
          {isPremium && !spinning && toroLines.length > 0 ? <PaylineGlow lineWins={toroLines} /> : null}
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

      {!gatesOff && (!canPlay || sessionExpired) && freeSpins <= 0 ? (
        <div className="play-gate">
          <p>
            {sessionExpired
              ? 'Sessione scaduta. Vai su Limiti e avvia una nuova sessione.'
              : playBlockReason}
          </p>
          <div className="play-gate-links">
            {!registered ? <Link to="/registrati">Registrati</Link> : null}
            {kycStatus === 'none' ? <Link to="/verifica">Verifica identità</Link> : null}
            {!hasDeposited ? <Link to="/versamenti">Versamenti</Link> : null}
            {sessionExpired ? <Link to="/limiti">Limiti</Link> : null}
            <Link to="/demo">Apri Demo Hall</Link>
          </div>
        </div>
      ) : null}

      <div className="slot-audio-bar">
        <button
          type="button"
          className="slot-audio-mute"
          aria-label={audioMuted ? 'Attiva audio' : 'Disattiva audio'}
          onClick={() => toggleMute()}
        >
          {audioMuted || !soundOn ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
        <input
          className="slot-audio-vol"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={audioVolume}
          aria-label="Volume slot"
          onChange={(e) => setAudioVolume(Number(e.target.value))}
        />
      </div>

      <BetControl
        value={bet}
        min={MIN_BET}
        max={gatesOff ? MAX_BET : Math.min(MAX_BET, limits.maxBet)}
        balance={credits}
        disabled={spinning || freeSpins > 0 || (!gatesOff && (!canPlay || sessionExpired))}
        onChange={applyBet}
        onClickSound={playClick}
      />

      <div className="action-row">
        <button
          type="button"
          className={`spin-book${isPremium ? ' toro-spin' : ''}${spinning || winFxLock ? ' is-spinning' : ''}`}
          disabled={!canSpin}
          onClick={() => {
            playClick()
            spin()
          }}
        >
          {spinning ? 'Stop' : winFxLock ? '…' : freeSpins > 0 ? 'Free spin' : 'Gira'}
        </button>
        <button
          type="button"
          className={`turbo-btn ${turboActive ? 'is-active' : ''}`}
          disabled={spinning || inBonus}
          title={inBonus ? 'Non disponibile durante il bonus' : undefined}
          onClick={() => setTurbo((value) => !value)}
        >
          {inBonus ? 'Veloce bloccato' : turboActive ? 'Veloce ON' : 'Veloce'}
        </button>
      </div>

      <div className={`events-panel${isPremium ? ' toro-events' : ''}`}>
        <h3>Eventi di questo gioco</h3>
        <ul>
          {roomEvents.map((id) => (
            <li key={id}>
              <div className="event-title-row">
                {isPremium ? <EventIcon id={id} /> : null}
                <strong>{EVENT_CATALOG[id].name}</strong>
              </div>
              <span>{EVENT_CATALOG[id].blurb}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="paytable-wrap">
        <button
          type="button"
          className="paytable-toggle"
          aria-expanded={paytableOpen}
          onClick={() => setPaytableOpen((open) => !open)}
        >
          {paytableOpen ? 'Nascondi legenda' : 'Apri legenda'}
        </button>
        {paytableOpen ? (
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
                  <strong>{book.label}</strong>: wild + scatter. 3+ libri = free spins con simbolo
                  espandente.
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
