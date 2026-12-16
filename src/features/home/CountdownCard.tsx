// Hero card (proposal 6.2 item 2): "6 days to go" before the trip; during it, swipeable day cards
// (Day 1 … N, opening on today) that follow the whole day.
// Before the trip, a preparation progress bar from the checklist (F7.4) links to the checklist.
// Behind the text: a Wikipedia photo of the day's main place (follows the swipe; the city when none) under
// a dark wash, so the white text stays readable.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Place } from '../../data/placeSchema'
import { Link } from 'react-router-dom'
import { checklistProgress } from '../../core/checklist'
import { tripPhase } from '../../core/tripProgress'
import type { Trip } from '../../data/tripSchema'
import { DayCarousel } from './DayCarousel'
import { destinationOf, tripDestination } from '../../store/placesStore'
import { usePlacePhoto } from '../explore/usePlacePhoto'

export function CountdownCard({ trip, today }: { trip: Trip; today: string }) {
  const { t } = useTranslation()
  const p = tripPhase(trip, today)
  const cityPhoto = useCityPhoto(trip.id)
  const [dayPlace, setDayPlace] = useState<Place | undefined>(undefined)
  const placePhoto = usePlacePhoto(dayPlace)
  // The day's place when Wikipedia has a photo of it, else the city.
  const photo = placePhoto ?? cityPhoto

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
    <section className="relative animate-enter overflow-hidden rounded-[2rem] bg-ink p-6 text-white shadow-float">
      {photo && (
        <>
          <img key={photo.src} src={photo.src} alt="" aria-hidden="true" decoding="async" className="photo-in absolute inset-0 h-full w-full object-cover opacity-60" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-tr from-ink via-ink/75 to-ink/25" />
        </>
      )}
      {/* Obangsaek glows (blue, jade, red, yellow) behind the ink, decorative only. */}
      <span aria-hidden="true" className="pointer-events-none absolute -right-14 -top-20 h-56 w-56 animate-aurora rounded-full bg-accent/60 blur-3xl" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-10 h-44 w-44 animate-aurora rounded-full bg-jade-bright/45 blur-3xl [animation-delay:-4s]" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-10 h-40 w-40 rounded-full bg-sun/25 blur-3xl" />
      <span aria-hidden="true" className="dancheong absolute inset-x-0 top-0 h-1.5 opacity-90" />
      {p.phase === 'during' ? (
        <div className="relative">
          <DayCarousel trip={trip} phase={p} onDayPlace={setDayPlace} />
        </div>
      ) : (
        <div className="relative">
          <p className="text-[2.5rem] font-extrabold leading-none tracking-tight">{headline}</p>
          <p className="mt-2 text-sm font-medium text-white/75">{detail}</p>
        </div>
      )}
      {p.phase === 'before' && <PrepProgress trip={trip} />}
      {photo && (
        <a href={photo.pageUrl} target="_blank" rel="noopener noreferrer" className="absolute bottom-2 right-3 text-[10px] font-medium text-white/70 underline-offset-2 hover:underline">
          {t('placePhoto.credit')}
        </a>
      )}
    </section>
  )
}

function PrepProgress({ trip }: { trip: Trip }) {
  const { t } = useTranslation()
  const { done, total, ratio } = checklistProgress(trip.checklist ?? [])
  return (
    <Link to="/plan/checklist" className="relative mt-4 block space-y-2 rounded-2xl bg-surface/10 p-3.5 text-sm ring-1 ring-white/15 hover:bg-surface/15">
      {total > 0 ? (
        <>
          <span className="block font-semibold">{t('home.prepProgress', { done, total })}</span>
          <span className="block h-1.5 overflow-hidden rounded-full bg-surface/20">
            <span className="block h-full rounded-full bg-surface/70" style={{ width: `${ratio * 100}%` }} />
          </span>
        </>
      ) : (
        <span className="block font-semibold">{t('home.prepStart')}</span>
      )}
    </Link>
  )
}

/** Photo of the trip's destination city (looked up once per trip; wider match radius than a place). */
function useCityPhoto(tripId: string) {
  const { t } = useTranslation()
  const city = destinationOf(tripDestination())
  return usePlacePhoto(
    tripId
      ? {
          id: `city-${city.slug}`,
          nameEn: t(`destinations.${city.slug}`, { lng: 'en' }),
          nameKo: t(`destinations.${city.slug}`, { lng: 'ko' }),
          lat: city.center.lat,
          lng: city.center.lng,
          radiusM: 20_000,
        }
      : undefined,
  )
}
