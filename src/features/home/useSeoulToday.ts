// Today's date in Korea ("YYYY-MM-DD"), refreshed every minute so the countdown flips at midnight KST.
import { useEffect, useState } from 'react'
import { seoulDate } from '../../core/dates'

export function useSeoulToday(): string {
  const [today, setToday] = useState(() => seoulDate(new Date()))
  useEffect(() => {
    const timer = setInterval(() => setToday(seoulDate(new Date())), 60_000)
    return () => clearInterval(timer)
  }, [])
  return today
}
