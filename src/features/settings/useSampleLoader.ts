// Loads public/data/sample-trip.json and makes it the only trip (F10.1). Used by Settings and Home.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { seoulDate } from '../../core/dates'
import { buildSampleTrip, loadSampleTrip } from '../../data/sampleTrip'
import { newId, useTripStore } from '../../store/tripStore'

export function useSampleLoader(): { load: () => Promise<boolean>; loading: boolean; failed: boolean } {
  const { i18n } = useTranslation()
  const replaceAll = useTripStore((s) => s.replaceAll)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)

  const load = async () => {
    if (loading) return false // ignore double taps (8.1 "Input")
    setLoading(true)
    setFailed(false)
    try {
      const now = new Date()
      const language = i18n.language === 'ko' ? 'ko' : 'en'
      const trip = buildSampleTrip(await loadSampleTrip(), seoulDate(now), language, newId, now)
      replaceAll({ trips: { [trip.id]: trip }, activeTripId: trip.id })
      return true
    } catch (error) {
      console.error(error)
      setFailed(true)
      return false
    } finally {
      setLoading(false)
    }
  }
  return { load, loading, failed }
}
