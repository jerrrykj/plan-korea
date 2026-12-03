// Asks for the device location only when the user taps the button (proposal 5.5). Never stored.
import { useState } from 'react'
import type { LatLng } from '../../core/geo'

export type LocationStatus = 'idle' | 'locating' | 'ready' | 'error'

export function useDeviceLocation(): { location: LatLng | null; status: LocationStatus; request: () => void } {
  const [location, setLocation] = useState<LatLng | null>(null)
  const [status, setStatus] = useState<LocationStatus>('idle')

  const request = () => {
    if (!navigator.geolocation) {
      setStatus('error')
      return
    }
    setStatus('locating')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setStatus('ready')
      },
      () => setStatus('error'),
      { enableHighAccuracy: true, timeout: 10_000 },
    )
  }
  return { location, status, request }
}
