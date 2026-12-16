// "Next stop" on Home (proposal 6.2): the first planned stop of today with its planned time.
// Before or after the trip, or with nothing planned today, it points to Explore and Plan.
// F12.3: when trends are saved for the place, it shows how many are still to shoot.
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '../../components/Card'
import { minutesToTime } from '../../core/hours'
import { shotList } from '../../core/trends'
import { tripPhase } from '../../core/tripProgress'
import type { Trip } from '../../data/tripSchema'
import { usePlacesStore } from '../../store/placesStore'
import { PlacePhotoBanner } from '../../components/PlacePhotoBanner'
import { placeNames } from '../explore/placeText'
import { useDayPlan } from '../plan/useDayPlan'
import { CameraIcon } from '../../components/icons'

export function NextStopCard({ trip, today }: { trip: Trip; today: string }) {
  const { t, i18n } = useTranslation()
  const { places, load } = usePlacesStore()
  const phase = tripPhase(trip, today)
  const plan = useDayPlan(trip, places, phase.phase === 'during' ? phase.day : 1)

  useEffect(() => {
    void load()
  }, [load])

  const index = phase.phase === 'during' ? plan.active.findIndex((i) => i.stop.status === 'PLANNED') : -1
  const next = index >= 0 ? plan.active[index] : undefined
  const visit = plan.schedule?.visits[index]
  const name = next ? placeNames(next.place, i18n.language).primary : ''
  const toShoot = next ? shotList(trip.trends ?? [], next.place.id).length : 0

  return (
    <Card>
      <h2 className="text-sm font-semibold text-accent">{t('home.nextStop')}</h2>
      {next && <PlacePhotoBanner place={next.place} className="mt-2 h-40" />}
      {next ? (
        <Link to="/plan" className="mt-1.5 block text-xl font-bold leading-snug text-slate-900 hover:text-accent">
          {visit ? t('itinerary.nextStopAt', { time: minutesToTime(visit.start), name }) : name}
        </Link>
      ) : null}
      {next && toShoot > 0 && (
        <Link to={`/memories/place/${encodeURIComponent(next.place.id)}`} className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
          <CameraIcon className="h-4 w-4" />
          {t('memories.toShootHere', { count: toShoot })}
        </Link>
      )}
      {!next && (
        <p className="mt-1 text-slate-700">{t('home.noStops')}</p>
      )}
    </Card>
  )
}
