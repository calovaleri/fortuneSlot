import { useDeviceLayout } from '../hooks/useDeviceLayout'

/** Mount once under App — keeps :root --app-height / data-layout in sync for listing + play. */
export function DeviceLayoutSync() {
  useDeviceLayout({ syncRoot: true })
  return null
}
