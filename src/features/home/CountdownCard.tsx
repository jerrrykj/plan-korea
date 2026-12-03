// Hero card (proposal 6.2 item 2): "6 days to go" before the trip, "Day 2 of 4" during it.
// The preparation progress bar arrives with the checklist (M7).
import { useTranslation } from 'react-i18next'
import { tripPhase } from '../../core/tripProgress'
import type { Trip } from '../../data/tripSchema'

export function CountdownCard({ trip, today }: { trip: Trip; today: string }) {
  const { t } = useTranslation()
  const p = tripPhase(trip, today)

  let headline: string
  let detail: string
  if (p.phase === 'before') {
    headline = p.daysToGo === 1 ? t('home.tomorrow') : t('home.daysToGo', { count: p.daysToGo })
    detail = t('home.tripLength', { count: p.totalDays })
  } else if (p.phase === 'during') {
    headline = t('home.dayOf', { day: p.day, total: p.totalDays })
    detail = t('home.enjoy')
  } else {
    headline = t('home.tripOver')
    detail = t('home.tripLength', { count: p.totalDays })
  }

  return (
    <section className="rounded-2xl bg-accent p-5 text-white shadow-sm">
      <p className="text-3xl font-bold">{headline}</p>
      <p className="mt-1 text-sm text-white/85">{detail}</p>
    </section>
  )
}
