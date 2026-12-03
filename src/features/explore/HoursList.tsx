// Opening hours for each weekday, Monday first. Missing days show "Unknown" (never guessed).
import { useTranslation } from 'react-i18next'
import { weeklyHours } from '../../core/weeklyHours'
import type { OpeningHours } from '../../data/placeSchema'

export function HoursList({ hours }: { hours: OpeningHours }) {
  const { t } = useTranslation()
  return (
    <dl className="grid grid-cols-[3rem_1fr] gap-x-3 gap-y-1 text-sm">
      {weeklyHours(hours).map((day) => (
        <div key={day.weekday} className="contents">
          <dt className="text-slate-500">{t(`days.${day.weekday}`)}</dt>
          <dd className={day.status === 'open' ? 'text-slate-800' : 'text-slate-400'}>
            {day.status === 'open' ? day.ranges.join(', ') : t(`place.${day.status}`)}
          </dd>
        </div>
      ))}
    </dl>
  )
}
