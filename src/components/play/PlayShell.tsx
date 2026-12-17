import { ArrowLeft, Info, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { formatEuro } from '../../game/money'
import { useDeviceLayout } from '../../hooks/useDeviceLayout'
import { useCountUp } from '../toro/useCountUp'
import './play-shell.css'
import './play-mobile.css'

type PlayShellProps = {
  title: string
  subtitle?: string
  exitTo: string
  balance: number
  balanceLabel?: string
  /** Cover/env image to preload before revealing the stage */
  preloadSrc?: string
  info?: ReactNode
  children: ReactNode
}

function setPlayViewport(active: boolean) {
  const meta = document.querySelector('meta[name="viewport"]')
  if (!(meta instanceof HTMLMetaElement)) return
  if (active) {
    if (!meta.dataset.hallViewport) meta.dataset.hallViewport = meta.content
    meta.content =
      'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover, user-scalable=no'
  } else if (meta.dataset.hallViewport) {
    meta.content = meta.dataset.hallViewport
    delete meta.dataset.hallViewport
  }
}

export function PlayShell({
  title,
  subtitle = 'Modalità gioco',
  exitTo,
  balance,
  balanceLabel = 'Saldo',
  preloadSrc,
  info,
  children,
}: PlayShellProps) {
  const navigate = useNavigate()
  const device = useDeviceLayout({ syncRoot: true })
  const [ready, setReady] = useState(!preloadSrc)
  const [infoOpen, setInfoOpen] = useState(false)
  const [exiting, setExiting] = useState(false)
  const infoId = useId()
  const displayBalance = useCountUp(balance, true, 480)
  const stageRef = useRef<HTMLDivElement>(null)
  const [fitScale, setFitScale] = useState(1)

  useEffect(() => {
    setPlayViewport(true)
    document.documentElement.classList.add('play-immersive')
    return () => {
      setPlayViewport(false)
      document.documentElement.classList.remove('play-immersive')
    }
  }, [])

  /* Last-resort proportional fit if stage content still overflows the visible play area */
  useEffect(() => {
    if (!device.isMobile && !(device.isTablet && device.isPortrait)) {
      setFitScale(1)
      return
    }
    const stage = stageRef.current
    if (!stage) return

    const measure = () => {
      const child = stage.firstElementChild as HTMLElement | null
      if (!child) {
        setFitScale(1)
        return
      }
      const avail = stage.clientHeight
      const need = child.scrollHeight
      if (avail <= 0 || need <= 0) {
        setFitScale(1)
        return
      }
      const next = need > avail + 2 ? Math.max(0.72, Math.min(1, avail / need)) : 1
      setFitScale((prev) => (Math.abs(prev - next) < 0.01 ? prev : next))
    }

    measure()
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => measure()) : null
    ro?.observe(stage)
    window.addEventListener('resize', measure)
    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [device.appHeight, device.isMobile, device.isTablet, device.isPortrait, ready])

  useEffect(() => {
    if (!preloadSrc) {
      setReady(true)
      return
    }
    let done = false
    const finish = () => {
      if (done) return
      done = true
      setReady(true)
    }
    const img = new Image()
    img.onload = finish
    img.onerror = finish
    img.src = preloadSrc
    const t = window.setTimeout(finish, 900)
    return () => {
      done = true
      window.clearTimeout(t)
    }
  }, [preloadSrc])

  useEffect(() => {
    if (!infoOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setInfoOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [infoOpen])

  useEffect(() => {
    if (!infoOpen) return
    document.documentElement.classList.add('scroll-lock')
    return () => document.documentElement.classList.remove('scroll-lock')
  }, [infoOpen])

  const leaveTimerRef = useRef(0)
  useEffect(
    () => () => {
      window.clearTimeout(leaveTimerRef.current)
    },
    [],
  )

  const leave = (to = exitTo) => {
    if (exiting) return
    setExiting(true)
    leaveTimerRef.current = window.setTimeout(() => navigate(to), 200)
  }

  const shellStyle = {
    ['--app-height' as string]: `${device.appHeight}px`,
  } as CSSProperties

  return (
    <div
      className={`play-shell ${device.layoutClass} ${device.orientationClass}${exiting ? ' is-exiting' : ''}`}
      data-band={device.band}
      style={shellStyle}
    >
      <header className="play-shell-bar">
        <button type="button" className="play-shell-back" onClick={() => leave(exitTo)}>
          <ArrowLeft size={16} aria-hidden />
          <span className="hide-sm">Torna alla Hall</span>
        </button>

        <div className="play-shell-title">
          <strong>{title}</strong>
          <span>{subtitle}</span>
        </div>

        <div className="play-shell-balance" aria-live="polite">
          <em>{balanceLabel}</em>
          <strong>{formatEuro(displayBalance)}</strong>
        </div>

        {info ? (
          <button
            type="button"
            className="play-shell-info-btn"
            aria-expanded={infoOpen}
            aria-controls={infoId}
            onClick={() => setInfoOpen(true)}
          >
            <Info size={16} aria-hidden />
            <span className="hide-sm">Info</span>
          </button>
        ) : null}

        <button type="button" className="play-shell-exit" onClick={() => leave(exitTo)}>
          <X size={16} aria-hidden />
          Esci
        </button>
      </header>

      <div
        className={`play-shell-stage${fitScale < 0.999 ? ' is-fit-scaled' : ''}`}
        ref={stageRef}
        style={{ ['--play-fit-scale' as string]: String(fitScale) } as CSSProperties}
      >
        {!ready ? (
          <div className="play-shell-skeleton" aria-busy="true" aria-label="Caricamento gioco">
            <div className="play-skel hero" />
            <div className="play-skel row" />
            <div className="play-skel cta" />
          </div>
        ) : (
          children
        )}
      </div>

      {info && typeof document !== 'undefined'
        ? createPortal(
            <>
              <div
                className={`play-info-backdrop${infoOpen ? ' is-open' : ''}`}
                onClick={() => setInfoOpen(false)}
                aria-hidden={!infoOpen}
              />
              <aside
                id={infoId}
                className={`play-info-drawer${infoOpen ? ' is-open' : ''}`}
                aria-hidden={!infoOpen}
                aria-label={`Info ${title}`}
              >
                <div className="play-info-head">
                  <h3>Info gioco</h3>
                  <button type="button" aria-label="Chiudi info" onClick={() => setInfoOpen(false)}>
                    <X size={16} />
                  </button>
                </div>
                {info}
                <p style={{ marginTop: '1rem' }}>
                  <Link to={exitTo} onClick={() => setInfoOpen(false)}>
                    Torna alla Hall
                  </Link>
                </p>
              </aside>
            </>,
            document.body,
          )
        : null}
    </div>
  )
}
