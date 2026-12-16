// Trip calendar on the Checklist page: the month(s) of the trip with the arrival and last day marked,
// the number of planned stops per day, and an .ics download to add the trip to a phone calendar.
import { useTranslation } from 'react-i18next'
import { Card } from '../../components/Card'
import { calendarMonths, tripDayKind, tripDayNumber, tripIcs, type IcsDay } from '../../core/calendar'
import { addDays } from '../../core/dates'
import { tripLength } from '../../core/tripProgress'
import type { Trip } from '../../data/tripSchema'
import { usePlacesStore } from '../../store/placesStore'
import { useSeoulToday } from '../home/useSeoulToday'
import { downloadText } from '../settings/fileTransfer'

const CELL: Record<'start' | 'end' | 'during', string> = {
  start: 'bg-accent text-white font-bold',
  end: 'bg-brand-red text-white font-bold',
  during: 'bg-accent/15 text-slate-900 font-semibold',
}

export function TripCalendar({ trip }: { trip: Trip }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'ko' ? 'ko-KR' : 'en-US'
  const today = useSeoulToday()
  const places = usePlacesStore((s) => s.places)
  const stops = (trip.stops ?? []).filter((s) => s.status !== 'SKIPPED')
  const stopsOn = (day: number) => stops.filter((s) => s.day === day).sort((a, b) => a.order - b.order)
  const weekdays = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 10, 1 + i))))

  const exportIcs = () => {
    const name = (id: string) => {
      const p = places.find((x) => x.id === id)
      return p ? (i18n.language === 'ko' ? p.nameKo : p.nameEn) : id
    }
    const days: IcsDay[] = Array.from({ length: tripLength(trip.startDate, trip.endDate) }, (_, i) => ({
      date: addDays(trip.startDate, i),
      title: t('calendar.dayTitle', { day: i + 1, trip: trip.name }),
      lines: stopsOn(i + 1).map((s, n) => `${n + 1}. ${name(s.placeId)}`),
    }))
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
    downloadText(`plankorea-${trip.startDate}.ics`, tripIcs(trip, days, stamp), 'text/calendar')
  }

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold text-slate-900">{t('calendar.title')}</h2>
      {calendarMonths(trip.startDate, trip.endDate).map(({ month, weeks }) => (
        <div key={month}>
          <h3 className="mb-1 text-sm font-semibold text-slate-700">
            {new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`))}
          </h3>
          <table className="w-full table-fixed text-center text-sm">
            <thead>
              <tr>
                {weekdays.map((w, i) => (
                  <th key={i} scope="col" className="pb-1 text-xs font-medium text-slate-500">{w}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week, wi) => (
                <tr key={wi}>
                  {week.map((day, di) => {
                    if (!day) return <td key={di} />
                    const kind = tripDayKind(day, trip.startDate, trip.endDate)
                    const n = tripDayNumber(day, trip.startDate, trip.endDate)
                    const count = n ? stopsOn(n).length : 0
                    return (
                      <td key={day} className="p-0.5">
                        <div
                          className={`flex h-11 flex-col items-center justify-center rounded-xl ${kind ? CELL[kind] : 'text-slate-600'} ${day === today ? 'ring-2 ring-slate-900' : ''}`}
                          aria-label={n ? t('calendar.cellLabel', { date: day, day: n, count }) : day}
                        >
                          <span>{Number(day.slice(8))}</span>
                          {n !== null && count > 0 && <span className="text-[10px] leading-none opacity-90">{t('calendar.stops', { count })}</span>}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <ul className="flex flex-wrap gap-3 text-xs text-slate-600">
        <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-accent" />{t('calendar.arrive', { date: trip.startDate })}</li>
        <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-brand-red" />{t('calendar.leave', { date: trip.endDate })}</li>
      </ul>
      <button type="button" onClick={exportIcs} className="min-h-11 w-full rounded-xl bg-slate-900/[0.05] px-3 text-sm font-semibold text-slate-800">
        {t('calendar.export')}
      </button>
      <p className="text-xs text-slate-500">{t('calendar.exportHelp')}</p>
    </Card>
  )
}
