import { useEffect, useState } from 'react'

export type DeviceBand = 'mobile' | 'tablet' | 'desktop'

export type DeviceLayout = {
  width: number
  height: number
  /** Visible viewport height (keyboard / browser chrome aware). */
  appHeight: number
  band: DeviceBand
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
  isPortrait: boolean
  isLandscape: boolean
  layoutClass: 'layout-mobile' | 'layout-tablet' | 'layout-desktop'
  orientationClass: 'is-portrait' | 'is-landscape'
}

const MOBILE_MAX = 767
const TABLET_MAX = 1023

function readLayout(): DeviceLayout {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1280
  const innerHeight = typeof window !== 'undefined' ? window.innerHeight : 800
  const vv = typeof window !== 'undefined' ? window.visualViewport : null
  const appHeight = Math.max(1, Math.round(vv?.height ?? innerHeight))
  const height = Math.max(1, Math.round(innerHeight))

  let band: DeviceBand = 'desktop'
  if (width <= MOBILE_MAX) band = 'mobile'
  else if (width <= TABLET_MAX) band = 'tablet'

  const isPortrait = height >= width
  const layoutClass =
    band === 'mobile' ? 'layout-mobile' : band === 'tablet' ? 'layout-tablet' : 'layout-desktop'

  return {
    width,
    height,
    appHeight,
    band,
    isMobile: band === 'mobile',
    isTablet: band === 'tablet',
    isDesktop: band === 'desktop',
    isPortrait,
    isLandscape: !isPortrait,
    layoutClass,
    orientationClass: isPortrait ? 'is-portrait' : 'is-landscape',
  }
}

function applyCssVars(layout: DeviceLayout) {
  const root = document.documentElement
  root.style.setProperty('--app-height', `${layout.appHeight}px`)
  root.style.setProperty('--app-width', `${layout.width}px`)
  root.dataset.layout = layout.band
  root.dataset.orientation = layout.isPortrait ? 'portrait' : 'landscape'
}

/**
 * Central viewport/device detector for Fortune Hall play + listing shells.
 * Keeps --app-height in sync with visualViewport (keyboard / mobile chrome).
 */
export function useDeviceLayout(options?: { syncRoot?: boolean }): DeviceLayout {
  const syncRoot = options?.syncRoot !== false
  const [layout, setLayout] = useState<DeviceLayout>(() =>
    typeof window === 'undefined'
      ? {
          width: 1280,
          height: 800,
          appHeight: 800,
          band: 'desktop',
          isMobile: false,
          isTablet: false,
          isDesktop: true,
          isPortrait: false,
          isLandscape: true,
          layoutClass: 'layout-desktop',
          orientationClass: 'is-landscape',
        }
      : readLayout(),
  )

  useEffect(() => {
    let frame = 0

    const publish = () => {
      const next = readLayout()
      setLayout((prev) => {
        if (
          prev.width === next.width &&
          prev.height === next.height &&
          prev.appHeight === next.appHeight &&
          prev.band === next.band &&
          prev.isPortrait === next.isPortrait
        ) {
          return prev
        }
        return next
      })
      if (syncRoot) applyCssVars(next)
    }

    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(publish)
    }

    publish()

    window.addEventListener('resize', schedule)
    window.addEventListener('orientationchange', schedule)

    const vv = window.visualViewport
    if (vv) {
      vv.addEventListener('resize', schedule)
      vv.addEventListener('scroll', schedule)
    }

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('orientationchange', schedule)
      if (vv) {
        vv.removeEventListener('resize', schedule)
        vv.removeEventListener('scroll', schedule)
      }
    }
  }, [syncRoot])

  return layout
}
