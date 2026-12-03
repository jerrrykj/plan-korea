// Current weekday and time in Korea, refreshed every minute so "Open now" stays correct.
import { useEffect, useState } from 'react'
import { seoulTime } from '../../core/hours'

export function useSeoulClock(): { weekday: number; minutes: number } {
  const [now, setNow] = useState(() => seoulTime(new Date()))
  useEffect(() => {
    const timer = setInterval(() => setNow(seoulTime(new Date())), 60_000)
    return () => clearInterval(timer)
  }, [])
  return now
}
