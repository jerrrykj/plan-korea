// Choose the active trip when there is more than one (e.g. after importing a shared trip as a copy).
import { useTranslation } from 'react-i18next'
import { INPUT_CLASS } from '../../components/formStyles'
import { useTripStore } from '../../store/tripStore'

export function TripSwitcher() {
  const { t } = useTranslation()
  const { trips, activeTripId, setActiveTrip } = useTripStore()
  const list = Object.values(trips).sort((a, b) => a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name))
  if (list.length < 2) return null
  return (
    <label className="block space-y-1 text-sm font-semibold text-slate-600">
      <span>{t('plan.switchTrip')}</span>
      <select className={INPUT_CLASS} value={activeTripId ?? ''} onChange={(e) => setActiveTrip(e.target.value)}>
        {list.map((trip) => (
          <option key={trip.id} value={trip.id}>
            {trip.name} · {trip.startDate}
          </option>
        ))}
      </select>
    </label>
  )
}
