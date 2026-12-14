// Visited checklist (F10.5): every place of the trip with status, day, date, rating and photo count, filterable by day.
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router-dom'
import { BackHeader } from '../../components/BackHeader'
import { Card } from '../../components/Card'
import { Chip } from '../../components/Chip'
import { tripLength } from '../../core/tripProgress'
import { statusCounts, visitRows } from '../../core/visitLog'
import { STOP_STATUSES, type StopStatus } from '../../data/tripSchema'
import { usePlacesStore } from '../../store/placesStore'
import { useActiveTrip } from '../../store/tripStore'

const STATUS_CHIP: Record<StopStatus, string> = {
  PLANNED: 'bg-slate-100 text-slate-700',
  VISITED: 'bg-emerald-50 text-emerald-800',
  SKIPPED: 'bg-amber-50 text-amber-800',
  REPLACED: 'bg-rose-50 text-rose-800',
}

export default function VisitedPage() {
  const { t, i18n } = useTranslation()
  const trip = useActiveTrip()
  const { places, load } = usePlacesStore()
  const [day, setDay] = useState<number | undefined>(undefined)

  useEffect(() => {
    void load()
  }, [load])

  if (!trip) return <Navigate to="/plan" replace />

  const rows = visitRows(trip.stops ?? [], trip.ratings ?? [], trip.startDate, day, trip.photos)
  const counts = statusCounts(rows)
  const days = Array.from({ length: tripLength(trip.startDate, trip.endDate) }, (_, i) => i + 1)
  const nameOf = (id: string) => {
    const p = places.find((x) => x.id === id)
    return p ? (i18n.language === 'ko' ? p.nameKo : p.nameEn) : id
  }

  return (
    <>
      <BackHeader title={t('visited.title')} subtitle={trip.name} to="/plan" />
      <div className="space-y-3 px-4 pb-6">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="group" aria-label={t('visited.filter')}>
          <Chip active={day === undefined} onClick={() => setDay(undefined)}>
            {t('visited.allDays')}
          </Chip>
          {days.map((d) => (
            <Chip key={d} active={day === d} onClick={() => setDay(d)}>
              {t('visited.day', { day: d })}
            </Chip>
          ))}
        </div>
        <p className="text-sm text-slate-600">
          {STOP_STATUSES.map((s) => t(`visited.count.${s}`, { count: counts[s] })).join(' · ')}
        </p>
        {rows.length === 0 ? (
          <Card>
            <p className="text-slate-600">{t('visited.empty')}</p>
          </Card>
        ) : (
          <ul className="space-y-2">
            {rows.map((r) => (
              <li key={r.stopId} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">{nameOf(r.placeId)}</p>
                  <p className="text-sm text-slate-500">
                    {t('visited.dayDate', { day: r.day, date: r.date })}
                    {r.stars !== undefined && (
                      <span className="ml-2 text-amber-500" aria-label={t('visited.stars', { count: r.stars })}>
                        {'★'.repeat(r.stars)}
                        <span className="text-slate-300">{'★'.repeat(5 - r.stars)}</span>
                      </span>
                    )}
                    {r.photoCount > 0 && <span className="ml-2">📷 {r.photoCount}</span>}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_CHIP[r.status]}`}>
                  {t(`visited.status.${r.status}`)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
