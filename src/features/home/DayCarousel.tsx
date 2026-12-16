// Swipeable day cards inside the Home hero: one card per trip day (date, done / today / coming,
// stops done, next places, planned spend) with a link to that day in Plan. Opens on today.
// The day on screen reports its main place, so the hero photo changes with the swipe.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArrowRightIcon } from '../../components/icons'
import { daySummaries, type DaySummary } from '../../core/daySummary'
import { formatKrw } from '../../core/money'
import type { TripPhase } from '../../core/tripProgress'
import type { Place } from '../../data/placeSchema'
import type { Trip } from '../../data/tripSchema'
import { usePlacesStore } from '../../store/placesStore'
import { placeNames } from '../explore/placeText'

const STATE_CLASS = { past: 'bg-surface/20 text-white', today: 'bg-sun text-ink', coming: 'bg-accent/80 text-white' } as const

/** The place whose photo stands for a day: the first sight in visiting order, else the first place. */
function dayPlace(d: DaySummary | undefined, byId: ReadonlyMap<string, Place>): Place | undefined {
  const list = (d?.placeIds ?? []).map((id) => byId.get(id)).filter((p): p is Place => p !== undefined)
  return list.find((p) => p.category === 'sight') ?? list[0]
}

interface DayCarouselProps {
  trip: Trip
  phase: TripPhase
  /** Called with the place shown for the day on screen, so the card's photo follows the swipe. */
  onDayPlace?: (place: Place | undefined) => void
}

export function DayCarousel({ trip, phase, onDayPlace }: DayCarouselProps) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'ko' ? 'ko-KR' : 'en-US'
  const { places, load } = usePlacesStore()
  useEffect(() => {
    void load()
  }, [load])
  const byId = useMemo(() => new Map(places.map((p) => [p.id, p])), [places])
  const todayDay = phase.phase === 'during' ? phase.day : null
  const days = daySummaries(trip.stops ?? [], trip.startDate, phase.totalDays, todayDay, phase.phase === 'after')
  const start = (todayDay ?? 1) - 1
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(start)

  // Open on today without an animation.
  useEffect(() => {
    const el = track.current
    if (el) el.scrollLeft = start * el.clientWidth
  }, [start])

  const shown = dayPlace(days[index], byId)
  useEffect(() => {
    onDayPlace?.(shown)
  }, [shown, onDayPlace])

  const goTo = (i: number) => {
    const el = track.current
    if (!el) return
    const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: i * el.clientWidth, behavior: smooth ? 'smooth' : 'auto' })
  }
  const dateFmt = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' })
  const name = (id: string) => {
    const p = byId.get(id)
    return p ? placeNames(p, i18n.language).primary : ''
  }

  return (
    <div>
      <div
        ref={track}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
        className="-mx-6 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-roledescription="carousel"
        aria-label={t('dayCards.label')}
      >
        {days.map((d) => (
          <DaySlide key={d.day} d={d} total={phase.totalDays} date={dateFmt.format(new Date(`${d.date}T00:00:00Z`))} name={name} spend={d.spend > 0 ? formatKrw(d.spend, locale) : null} />
        ))}
      </div>
      <div className="mt-4 flex gap-1.5">
        {days.map((d, i) => (
          <button
            key={d.day}
            type="button"
            onClick={() => goTo(i)}
            aria-label={t('dayCards.goTo', { day: d.day })}
            aria-current={i === index ? 'true' : undefined}
            className="flex h-6 items-center"
          >
            <span
              className={`block h-1.5 rounded-full transition-[width] duration-200 ease-out ${
                i === index ? 'w-8 bg-sun' : d.state === 'past' ? 'w-4 bg-surface/70' : 'w-4 bg-surface/30'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  )
}

function DaySlide({ d, total, date, name, spend }: { d: DaySummary; total: number; date: string; name: (id: string) => string; spend: string | null }) {
  const { t } = useTranslation()
  const names = d.placeIds.map(name).filter(Boolean)
  const shown = names.slice(0, 3).join(' → ') + (names.length > 3 ? ` +${names.length - 3}` : '')
  return (
    <section aria-label={t('home.dayOf', { day: d.day, total })} className="w-full shrink-0 snap-center px-6">
      <p className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className={`rounded-full px-2 py-0.5 ${STATE_CLASS[d.state]}`}>{t(`dayCards.state.${d.state}`)}</span>
        <span className="text-white/75">{date}</span>
      </p>
      <p className="mt-2 text-[2.5rem] font-extrabold leading-none tracking-tight">{t('home.dayOf', { day: d.day, total })}</p>
      <p className="mt-2 text-sm font-medium text-white/80">
        {d.total === 0
          ? t('dayCards.empty')
          : d.state === 'coming'
            ? t('dayCards.planned', { count: d.total })
            : t('dayCards.done', { visited: d.visited, count: d.total })}
        {spend && ` · ${t('dayCards.spend', { amount: spend })}`}
      </p>
      {shown && <p className="mt-1 truncate text-sm text-white/90">{shown}</p>}
      <Link to={`/plan?day=${d.day}`} className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-surface/15 px-4 text-sm font-semibold ring-1 ring-white/20 hover:bg-surface/25">
        {t('dayCards.open', { day: d.day })}
        <ArrowRightIcon className="h-4 w-4" />
      </Link>
    </section>
  )
}
