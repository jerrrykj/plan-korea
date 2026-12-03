// Hero card (proposal 6.2 item 2): "6 days to go" before the trip, "Day 2 of 4" during it.
// Before the trip, a preparation progress bar from the checklist (F7.4) links to the checklist.
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { checklistProgress } from '../../core/checklist'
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
      {p.phase === 'before' && <PrepProgress trip={trip} />}
    </section>
  )
}

function PrepProgress({ trip }: { trip: Trip }) {
  const { t } = useTranslation()
  const { done, total, ratio } = checklistProgress(trip.checklist ?? [])
  return (
    <Link to="/plan/checklist" className="mt-3 block space-y-1 rounded-xl bg-white/15 p-3 text-sm hover:bg-white/20">
      {total > 0 ? (
        <>
          <span className="block font-semibold">{t('home.prepProgress', { done, total })}</span>
          <span className="block h-2 overflow-hidden rounded-full bg-white/30">
            <span className="block h-full bg-white" style={{ width: `${ratio * 100}%` }} />
          </span>
        </>
      ) : (
        <span className="block font-semibold">{t('home.prepStart')}</span>
      )}
    </Link>
  )
}
