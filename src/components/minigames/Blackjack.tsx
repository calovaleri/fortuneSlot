import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { getMiniGame, MINI_MAX_BET, MINI_MIN_BET } from '../../data/minigames'
import { formatEuro } from '../../game/money'
import { useMiniGameBalance } from '../../hooks/useMiniGameBalance'
import { CountUp } from './CountUp'
import { haptic, miniClick, miniLose, miniWin, playOutcome } from './miniSounds'
import {
  BJ_CONFIG,
  canDoubleDown,
  canSplit,
  canSplitMore,
  createShoe,
  dealerShouldHit,
  draw,
  evaluate21Plus3,
  evaluatePerfectPairs,
  handValue,
  isBlackjack,
  needsShuffle,
  runDevBlackjackCheck,
  settleMainHand,
} from './blackjack/math'
import { DeckPile, PlayingCard } from './blackjack'
import type { BjCard, Phase, PlayerHand } from './blackjack/types'
import './blackjack/blackjack.css'

type ModeTab = 'manual' | 'auto'

function clampBet(n: number, balance: number) {
  if (!Number.isFinite(n)) return MINI_MIN_BET
  return Math.min(MINI_MAX_BET, Math.max(0, Math.min(balance, Number(n.toFixed(2)))))
}

function handId() {
  return `h-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
}

function BetField({
  id,
  label,
  value,
  disabled,
  balance,
  onChange,
}: {
  id: string
  label: string
  value: number
  disabled?: boolean
  balance: number
  onChange: (n: number) => void
}) {
  return (
    <div className="bj-field">
      <label className="bj-label" htmlFor={id}>
        {label}
      </label>
      <div className="bj-bet-row">
        <span className="bj-euro">€</span>
        <input
          id={id}
          type="number"
          min={0}
          max={MINI_MAX_BET}
          step={0.1}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(clampBet(Number(e.target.value), Math.max(balance, value)))}
        />
      </div>
      <div className="bj-quick">
        <button type="button" disabled={disabled} onClick={() => onChange(clampBet(value / 2, balance))}>
          1/2
        </button>
        <button type="button" disabled={disabled} onClick={() => onChange(clampBet(value * 2 || MINI_MIN_BET, balance))}>
          2X
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange(clampBet(Math.min(MINI_MAX_BET, balance), balance))}
        >
          Max
        </button>
      </div>
    </div>
  )
}

export function Blackjack() {
  const meta = getMiniGame('blackjack')!
  const { balance, takeBet, creditWin, refill, demoMode, setDemoMode } = useMiniGameBalance()

  const [tab, setTab] = useState<ModeTab>('manual')
  const [mainBet, setMainBet] = useState(1)
  const [ppBet, setPpBet] = useState(0)
  const [bet213, setBet213] = useState(0)
  const [sideOpen, setSideOpen] = useState(false)
  const [animations, setAnimations] = useState(true)

  const [phase, setPhase] = useState<Phase>('idle')
  const [shoe, setShoe] = useState<BjCard[]>(() => createShoe(BJ_CONFIG.decks))
  const [dealer, setDealer] = useState<BjCard[]>([])
  const [holeHidden, setHoleHidden] = useState(true)
  const [hands, setHands] = useState<PlayerHand[]>([])
  const [activeHand, setActiveHand] = useState(0)
  const [message, setMessage] = useState('Piazza la puntata e premi Distribuisci')
  const [msgKind, setMsgKind] = useState<'neutral' | 'win' | 'lose'>('neutral')
  const [dealTick, setDealTick] = useState(0)
  const [insuranceOffered, setInsuranceOffered] = useState(false)
  const settlingRef = useRef(false)
  const handsSinceShuffleRef = useRef(0)

  const busy = phase === 'dealing' || phase === 'dealer' || phase === 'settle'
  const roundLive = phase !== 'idle' && phase !== 'done'
  const current = hands[activeHand]

  useEffect(() => {
    runDevBlackjackCheck()
  }, [])

  const dealerTotal = useMemo(() => {
    if (dealer.length === 0) return null
    if (holeHidden && dealer.length >= 1) return handValue([dealer[0]!]).total
    return handValue(dealer).total
  }, [dealer, holeHidden])

  const takeFromShoe = useCallback((s: BjCard[]) => {
    let shoeNow = s
    if (needsShuffle(s, handsSinceShuffleRef.current)) {
      shoeNow = createShoe(BJ_CONFIG.decks)
      handsSinceShuffleRef.current = 0
    }
    return draw(shoeNow)
  }, [])

  async function deal() {
    if (phase !== 'idle' && phase !== 'done') return
    if (phase === 'done') {
      settlingRef.current = false
      setDealer([])
      setHands([])
      setActiveHand(0)
      setHoleHidden(true)
      setInsuranceOffered(false)
    }
    const main = clampBet(mainBet, balance)
    if (main < MINI_MIN_BET && !demoMode) {
      setMessage(`Puntata minima ${formatEuro(MINI_MIN_BET)}`)
      setMsgKind('lose')
      return
    }
    const side = Math.max(0, ppBet) + Math.max(0, bet213)
    const totalStake = main + side
    if (totalStake <= 0) {
      setMessage('Inserisci una puntata')
      setMsgKind('lose')
      return
    }
    if (!takeBet(totalStake)) {
      setMessage('Saldo insufficiente')
      setMsgKind('lose')
      return
    }

    miniClick()
    haptic(12)
    setPhase('dealing')
    setMessage('Distribuzione…')
    setMsgKind('neutral')
    setHoleHidden(true)
    setInsuranceOffered(false)
    setDealTick((t) => t + 1)
    handsSinceShuffleRef.current += 1

    let s = shoe
    const cards: BjCard[] = []
    for (let i = 0; i < 4; i += 1) {
      const d = takeFromShoe(s)
      s = d.shoe
      cards.push(d.card)
      if (animations) await wait(140)
    }
    setShoe(s)

    const pCards = [cards[0]!, cards[2]!]
    const dCards = [cards[1]!, cards[3]!]
    setDealer(dCards)
    setHands([{ id: handId(), cards: pCards, bet: main, status: 'open', fromSplit: false }])
    setActiveHand(0)

    // Side bets
    let sideNet = 0
    const notes: string[] = []
    if (ppBet > 0) {
      const pp = evaluatePerfectPairs(pCards[0]!, pCards[1]!)
      if (pp.kind) {
        // Pays X:1 → credit stake + profit
        const win = ppBet * (pp.mult + 1)
        sideNet += win
        const ppIt =
          pp.kind === 'perfect' ? 'perfetta' : pp.kind === 'colored' ? 'colore' : 'mista'
        notes.push(`Perfect Pairs ${ppIt} +${formatEuro(ppBet * pp.mult)}`)
      } else {
        notes.push('Perfect Pairs ✕')
      }
    }
    if (bet213 > 0) {
      const s213 = evaluate21Plus3(pCards[0]!, pCards[1]!, dCards[0]!)
      if (s213.kind) {
        const win = bet213 * (s213.mult + 1)
        sideNet += win
        const kindIt: Record<string, string> = {
          suitedTrips: 'tris assortito',
          straightFlush: 'scala colore',
          trips: 'tris',
          straight: 'scala',
          flush: 'colore',
        }
        notes.push(`21+3 ${kindIt[s213.kind] ?? s213.kind} +${formatEuro(bet213 * s213.mult)}`)
      } else {
        notes.push('21+3 ✕')
      }
    }
    if (sideNet > 0) creditWin(sideNet)

    const pBj = isBlackjack(pCards)
    const dBj = isBlackjack(dCards)

    // Insurance
    if (dCards[0]!.rank === 'A' && !pBj) {
      setInsuranceOffered(true)
      setPhase('insurance')
      setMessage(notes.length ? notes.join(' · ') : 'Assicurazione?')
      return
    }

    if (pBj || dBj) {
      await finishNaturals(pCards, dCards, main, notes)
      return
    }

    setPhase('player')
      setMessage(notes.length ? `${notes.join(' · ')} · Tocca a te` : 'Tocca a te — Carta / Stai')
  }

  async function finishNaturals(pCards: BjCard[], dCards: BjCard[], main: number, notes: string[]) {
    setHoleHidden(false)
    setPhase('settle')
    const { net, label } = settleMainHand(pCards, dCards, main)
    if (net > 0) {
      creditWin(main + net)
      miniWin()
      playOutcome(1.5, true)
      setMsgKind('win')
    } else if (net < 0) {
      miniLose()
      playOutcome(0, false)
      setMsgKind('lose')
    } else {
      creditWin(main)
      setMsgKind('neutral')
    }
    setHands([{ id: handId(), cards: pCards, bet: main, status: pBjStatus(pCards), fromSplit: false }])
    setMessage([...notes, label].filter(Boolean).join(' · '))
    setPhase('done')
  }

  function pBjStatus(cards: BjCard[]): PlayerHand['status'] {
    if (isBlackjack(cards)) return 'bj'
    if (handValue(cards).total > 21) return 'bust'
    return 'stood'
  }

  function resolveInsurance(take: boolean) {
    if (phase !== 'insurance' || !current) return
    setInsuranceOffered(false)
    const dCards = dealer
    const pCards = current.cards
    const main = current.bet

    if (take) {
      const cost = Number((main / 2).toFixed(2))
      if (!takeBet(cost)) {
        setMessage('Saldo insufficiente per assicurazione')
        setMsgKind('lose')
      } else if (isBlackjack(dCards)) {
        creditWin(cost * 3) // stake back via 2:1 net = cost*2 profit + cost returned conceptually → credit cost*3 total return on cost wagered: win 2:1 means get 2*cost profit + cost back = 3*cost
        setMessage('Assicurazione vinta (2:1)')
        setMsgKind('win')
      } else {
        setMessage('Assicurazione persa')
        setMsgKind('lose')
      }
    }

    if (isBlackjack(dCards) || isBlackjack(pCards)) {
      void finishNaturals(pCards, dCards, main, [])
      return
    }
    setPhase('player')
    setMessage('Tocca a te — Carta / Stai')
  }

  async function hit() {
    if (phase !== 'player' || !current || current.status !== 'open') return
    miniClick()
    let s = shoe
    const d = takeFromShoe(s)
    s = d.shoe
    setShoe(s)
    const nextCards = [...current.cards, d.card]
    const total = handValue(nextCards).total
    if (total > 21) {
      const nextHands = hands.map((h, i) =>
        i === activeHand ? { ...h, cards: nextCards, status: 'bust' as const } : h,
      )
      setHands(nextHands)
      setMessage(`Bust · ${total}`)
      setMsgKind('lose')
      await advanceFromHands(nextHands, activeHand)
      return
    }
    setHands((list) => list.map((h, i) => (i === activeHand ? { ...h, cards: nextCards } : h)))
    setMessage(`Totale ${total}`)
    setMsgKind('neutral')
  }

  async function stand() {
    if (phase !== 'player' || !current || current.status !== 'open') return
    miniClick()
    const nextHands = hands.map((h, i) => (i === activeHand ? { ...h, status: 'stood' as const } : h))
    setHands(nextHands)
    await advanceFromHands(nextHands, activeHand)
  }

  async function doubleDown() {
    if (phase !== 'player' || !current || current.status !== 'open') return
    if (!canDoubleDown(current.cards, { fromSplit: current.fromSplit })) return
    if (!takeBet(current.bet)) {
      setMessage('Saldo insufficiente per Raddoppia')
      setMsgKind('lose')
      return
    }
    miniClick()
    let s = shoe
    const d = takeFromShoe(s)
    s = d.shoe
    setShoe(s)
    const nextCards = [...current.cards, d.card]
    const total = handValue(nextCards).total
    const nextHands = hands.map((h, i) =>
      i === activeHand
        ? {
            ...h,
            cards: nextCards,
            bet: current.bet * 2,
            status: (total > 21 ? 'bust' : 'doubled') as PlayerHand['status'],
          }
        : h,
    )
    setHands(nextHands)
    setMessage(total > 21 ? `Raddoppio sballato · ${total}` : `Raddoppio · ${total}`)
    setMsgKind(total > 21 ? 'lose' : 'neutral')
    await advanceFromHands(nextHands, activeHand)
  }

  async function split() {
    if (phase !== 'player' || !current || current.status !== 'open') return
    if (!canSplit(current.cards) || !canSplitMore(hands.length)) return
    if (!takeBet(current.bet)) {
      setMessage('Saldo insufficiente per Dividi')
      setMsgKind('lose')
      return
    }
    miniClick()
    let s = shoe
    const d1 = takeFromShoe(s)
    s = d1.shoe
    const d2 = takeFromShoe(s)
    s = d2.shoe
    setShoe(s)
    const left: PlayerHand = {
      id: handId(),
      cards: [current.cards[0]!, d1.card],
      bet: current.bet,
      status: 'open',
      fromSplit: true,
    }
    const right: PlayerHand = {
      id: handId(),
      cards: [current.cards[1]!, d2.card],
      bet: current.bet,
      status: 'open',
      fromSplit: true,
    }
    // Aces: one card only
    if (current.cards[0]!.rank === 'A') {
      left.status = 'stood'
      right.status = 'stood'
      setHands([left, right])
      setActiveHand(0)
      await playDealerAndSettle([left, right])
      return
    }
    setHands([left, right])
    setActiveHand(0)
    setMessage('Diviso — gioca la prima mano')
  }

  async function advanceFromHands(list: PlayerHand[], fromIndex: number) {
    await wait(animations ? 280 : 40)
    const nextOpen = list.findIndex((h, i) => i > fromIndex && h.status === 'open')
    if (nextOpen >= 0) {
      setActiveHand(nextOpen)
      setPhase('player')
      setMessage('Mano successiva')
      return
    }
    await playDealerAndSettle(list.map((h) => ({ ...h, cards: h.cards.slice() })))
  }

  async function playDealerAndSettle(playerHands: PlayerHand[]) {
    if (settlingRef.current) return
    settlingRef.current = true
    setPhase('dealer')
    setHoleHidden(false)
    setMessage('Il banco gioca…')
    let s = shoe
    let dCards = dealer.slice()

    const anyAlive = playerHands.some((h) => h.status !== 'bust')
    if (anyAlive) {
      while (dealerShouldHit(dCards)) {
        if (animations) await wait(320)
        const d = takeFromShoe(s)
        s = d.shoe
        dCards = [...dCards, d.card]
        setDealer(dCards)
        setShoe(s)
      }
    } else {
      setDealer(dCards)
    }
    setShoe(s)

    setPhase('settle')
    let netTotal = 0
    const labels: string[] = []
    for (const h of playerHands) {
      const { net, label } = settleMainHand(h.cards, dCards, h.bet, { fromSplit: h.fromSplit })
      // net = profit. Win: credit stake+profit. Push: return stake. Loss: nothing.
      if (net > 0) {
        creditWin(h.bet + net)
        netTotal += net
      } else if (net === 0 && handValue(h.cards).total <= 21) {
        creditWin(h.bet)
      } else {
        netTotal += net
      }
      labels.push(label)
    }

    if (netTotal > 0) {
      miniWin()
      playOutcome(1.2, true)
      setMsgKind('win')
    } else if (netTotal < 0) {
      miniLose()
      playOutcome(0, false)
      setMsgKind('lose')
    } else {
      setMsgKind('neutral')
    }
    setMessage(labels.join(' · '))
    setPhase('done')
    settlingRef.current = false
  }

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const k = e.key.toLowerCase()
      if (k === 'h') void hit()
      if (k === 's') void stand()
      if (k === 'd') void doubleDown()
      if (k === 'p') void split()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Auto: simple hit-to-17
  useEffect(() => {
    if (tab !== 'auto' || phase !== 'player' || !current || current.status !== 'open') return
    const total = handValue(current.cards).total
    const t = window.setTimeout(() => {
      if (total < 17) void hit()
      else void stand()
    }, 500)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, phase, activeHand, current?.cards.length, current?.status])

  const canHit = phase === 'player' && current?.status === 'open'
  const canStand = canHit
  const canDouble = Boolean(
    canHit &&
      current &&
      canDoubleDown(current.cards, { fromSplit: current.fromSplit }) &&
      balance >= current.bet,
  )
  const canSplitHand = Boolean(
    canHit &&
      current &&
      canSplitMore(hands.length) &&
      canSplit(current.cards) &&
      balance >= current.bet,
  )

  const dealLabel = phase === 'idle' || phase === 'done' ? 'Distribuisci' : '…'

  return (
    <div
      className={`mg-play bj-play game-root${phase !== 'idle' && phase !== 'done' ? ' is-live' : ''}`}
      style={{ ['--mg-accent' as string]: meta.accent } as CSSProperties}
    >
      <header className="mg-play-top bj-top">
        <Link to="/mini-giochi" className="mg-back">
          ← Mini-Giochi
        </Link>
        <div className="bj-balance">
          <span>{demoMode ? 'Demo' : 'Saldo'}</span>
          <strong>
            <CountUp value={balance} />
          </strong>
        </div>
      </header>

      <div className="bj-layout">
        {/* ── Control panel ── */}
        <aside className="bj-panel" aria-label="Controlli Blackjack">
          <div className="bj-panel-body">
            <div className="bj-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                className={tab === 'manual' ? 'active' : ''}
                aria-selected={tab === 'manual'}
                onClick={() => setTab('manual')}
              >
                Manuale
              </button>
              <button
                type="button"
                role="tab"
                className={tab === 'auto' ? 'active' : ''}
                aria-selected={tab === 'auto'}
                disabled={roundLive}
                onClick={() => setTab('auto')}
              >
                Automatico
              </button>
            </div>

            {demoMode ? (
              <p className="bj-demo-banner">Puntate sotto €0,01 attivano la modalità demo</p>
            ) : null}

            <BetField
              id="bj-main"
              label="Puntata principale"
              value={mainBet}
              disabled={roundLive}
              balance={balance}
              onChange={setMainBet}
            />

            <button
              type="button"
              className="bj-side-toggle"
              onClick={() => setSideOpen((v) => !v)}
              aria-expanded={sideOpen}
            >
              {sideOpen ? 'Nascondi scommesse laterali' : 'Scommesse laterali'}
            </button>

            <div className={`bj-side-drawer ${sideOpen ? 'is-open' : ''}`}>
              <div className="bj-side-drawer-head">
                <strong>Scommesse laterali</strong>
                <button type="button" className="bj-side-close" onClick={() => setSideOpen(false)}>
                  Chiudi
                </button>
              </div>
              <BetField
                id="bj-pp"
                label="Perfect Pairs"
                value={ppBet}
                disabled={roundLive}
                balance={balance}
                onChange={setPpBet}
              />
              <BetField
                id="bj-213"
                label="21+3"
                value={bet213}
                disabled={roundLive}
                balance={balance}
                onChange={setBet213}
              />
            </div>

            <div className={`bj-msg is-${msgKind}`} role="status">
              {message}
            </div>

            <div className="bj-actions">
              <button type="button" className="bj-act" disabled={!canHit || tab === 'auto'} onClick={() => void hit()}>
                Carta
                <kbd>H</kbd>
              </button>
              <button type="button" className="bj-act" disabled={!canStand || tab === 'auto'} onClick={() => void stand()}>
                Stai
                <kbd>S</kbd>
              </button>
              <button
                type="button"
                className="bj-act"
                disabled={!canSplitHand || tab === 'auto'}
                onClick={() => void split()}
              >
                Dividi
                <kbd>P</kbd>
              </button>
              <button
                type="button"
                className="bj-act"
                disabled={!canDouble || tab === 'auto'}
                onClick={() => void doubleDown()}
              >
                Raddoppia
                <kbd>D</kbd>
              </button>
            </div>
          </div>

          <div className="bj-panel-foot">
            <button
              type="button"
              className="bj-btn-deal"
              disabled={busy || (phase !== 'idle' && phase !== 'done')}
              onClick={() => void deal()}
            >
              {phase === 'done' || phase === 'idle' ? 'Distribuisci' : dealLabel}
            </button>

            <div className="bj-tools">
              <label className="bj-anim-toggle">
                <input
                  type="checkbox"
                  checked={animations}
                  onChange={(e) => setAnimations(e.target.checked)}
                />
                Animazioni
              </label>
              <button type="button" className="mg-btn ghost compact" onClick={() => setDemoMode((v) => !v)}>
                {demoMode ? 'Demo ON' : 'Demo OFF'}
              </button>
              <button type="button" className="mg-btn ghost compact" onClick={refill}>
                Ricarica
              </button>
            </div>
          </div>
        </aside>

        {/* ── Table ── */}
        <section className="bj-table-wrap">
          <div className="bj-table" aria-label="Tavolo Blackjack">
            <div className="bj-felt-ring" aria-hidden />
            <DeckPile />

            <div className="bj-bets-strip" aria-hidden>
              <span className="bj-bet-chip">Perfect Pairs</span>
              <span className="bj-bet-chip">Blackjack paga 3 a 2</span>
              <span className="bj-bet-chip">21+3</span>
              <span className="bj-bet-chip">Assicurazione paga 2 a 1</span>
            </div>

            {/* Banco */}
            <div className="bj-hand dealer">
              <span className="bj-hand-label">Banco</span>
              {dealer.length > 0 ? (
                <span className="bj-hand-total">{holeHidden ? `${dealerTotal}+` : dealerTotal}</span>
              ) : null}
              <div className="bj-cards">
                <AnimatePresence>
                  {dealer.map((c, i) => (
                    <PlayingCard
                      key={`${dealTick}-d-${c.id}`}
                      card={c}
                      faceDown={holeHidden && i === 1}
                      dealDelay={animations ? 0.08 + i * 0.12 : 0}
                      animate={animations}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Giocatore */}
            <div className="bj-hand player">
              <span className="bj-hand-label">Giocatore</span>
              <div className="bj-hands-row">
                {hands.length === 0 ? (
                  <div className="bj-cards" />
                ) : (
                  hands.map((h, hi) => {
                    const tot = handValue(h.cards).total
                    return (
                      <div key={h.id} className={`bj-hand-slot ${hi === activeHand && phase === 'player' ? 'active' : ''}`}>
                        <span className="bj-hand-total">{tot}</span>
                        <div className="bj-cards">
                          {h.cards.map((c, i) => (
                            <PlayingCard
                              key={`${dealTick}-${h.id}-${c.id}`}
                              card={c}
                              dealDelay={animations ? 0.05 + i * 0.1 : 0}
                              animate={animations}
                            />
                          ))}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            <AnimatePresence>
              {insuranceOffered ? (
                <motion.div
                  className="bj-insurance"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <button type="button" className="yes" onClick={() => resolveInsurance(true)}>
                    Assicurazione
                  </button>
                  <button type="button" onClick={() => resolveInsurance(false)}>
                    No
                  </button>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </section>
      </div>
    </div>
  )
}

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms)
  })
}
