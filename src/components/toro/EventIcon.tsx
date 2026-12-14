import type { EventId } from '../../game/events'

type EventIconProps = {
  id: EventId
  className?: string
}

/** Icone SVG semplici per il pannello eventi Toro */
export function EventIcon({ id, className = 'event-icon' }: EventIconProps) {
  switch (id) {
    case 'book_expand':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M6 4h9a3 3 0 0 1 3 3v13H8a2 2 0 0 0-2 2V4zm2 2v12.17c.31-.11.65-.17 1-.17h9V7a1 1 0 0 0-1-1H8z"
          />
          <path fill="currentColor" d="M9 8h7v2H9V8zm0 4h7v2H9v-2z" opacity="0.75" />
        </svg>
      )
    case 'sticky_wilds':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 2.5l2.4 5.3 5.8.6-4.4 3.9 1.3 5.7L12 15.5 6.9 18l1.3-5.7L3.8 8.4l5.8-.6L12 2.5z"
          />
        </svg>
      )
    case 'duel_strike':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M4 19l1.5-1.5 3.2 3.2L7.2 22 4 19zm13.6-13.2 1.6 1.6-9.4 9.4-1.6-1.6 9.4-9.4zM18.5 3l2.5 2.5-1.4 1.4-2.5-2.5L18.5 3z"
          />
        </svg>
      )
    case 'multiplier_storm':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M13 2 6 13h5l-1 9 8-12h-5l1-8z" />
        </svg>
      )
    case 'coin_rain':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
          <path fill="currentColor" d="M11 7h2v10h-2z" />
        </svg>
      )
    case 'respins':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 5V2L8 6l4 4V7a5 5 0 1 1-4.9 6h-2.02A7 7 0 1 0 12 5z"
          />
        </svg>
      )
    case 'aurora_boost':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 3c3.5 2.5 5 5.5 5 9s-1.5 6.5-5 9c-3.5-2.5-5-5.5-5-9s1.5-6.5 5-9z"
          />
        </svg>
      )
    case 'tide_surge':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M3 16c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2v2c-2 0-2-2-4-2s-2 2-4 2-2-2-4-2-2 2-4 2v-2zm0-5c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2v2c-2 0-2-2-4-2s-2 2-4 2-2-2-4-2-2 2-4 2v-2z"
          />
        </svg>
      )
    case 'mirror_reels':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M7 4h2v16H7V4zm8 0h2v16h-2V4zM11 8h2v8h-2V8z"
          />
        </svg>
      )
    case 'jackpot_tease':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 2 9 9H2l6 4.5L5.5 22 12 17l6.5 5L15 13.5 21 9h-7L12 2z"
          />
        </svg>
      )
    case 'ember_burst':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 2c2 4 6 5 6 10a6 6 0 1 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3V2z"
          />
        </svg>
      )
    case 'mystery_merge':
    default:
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 3a6 6 0 0 0-6 6h2a4 4 0 1 1 4 4h-1v3h2v-1.1A6 6 0 0 0 12 3zm-1 14h2v2h-2v-2z"
          />
        </svg>
      )
  }
}
