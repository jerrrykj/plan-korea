// Itinerary on the Plan tab (proposal 6.2, M4): Auto-plan, day tabs, the day's route map,
// and a timeline of stops from the hotel and back. All planning logic lives in src/core.
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDayWeather } from './useDayWeather'
import { RainWarning, WeatherCredit } from './WeatherBits'
import { addDays } from '../../core/dates'
import { plannedSpend, setStopNotes } from '../../core/stopNotes'
import { formatKrw } from '../../core/money'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { MapView } from '../../components/MapView'
import { TwoColumn } from '../../components/TwoColumn'
import { minutesToTime, isClosedAllDay } from '../../core/hours'
import { moveStopTo, planBExclusions, removeStop, replaceStop, setFixedTime, setStopStatus, toggleLock } from '../../core/itinerary'
import { autoPlan, type AutoPlanResult } from '../../core/optimizer'
import type { PlanBCandidate, PlanBReason } from '../../core/recommender'
import type { Stars } from '../../core/taste'
import { DAY_END_MINUTES, DAY_START_MINUTES, endsLate, lastLeave } from '../../core/schedule'
import { firstPlannableDay, tripLength, tripPhase } from '../../core/tripProgress'
import type { ItineraryStop, StopStatus, Trip } from '../../data/tripSchema'
import { usePlacesStore } from '../../store/placesStore'
import { newId, useTripStore } from '../../store/tripStore'
import { useSeoulClock } from '../explore/useSeoulClock'
import { useSeoulToday } from '../home/useSeoulToday'
import { planBExplanation } from '../planB/planBText'
import { useTasteProfile } from '../planB/useTasteProfile'
import { AutoPlanBar } from './AutoPlanBar'
import { DayTabs } from './DayTabs'
import type { MapPoint } from '../../core/directions'
import type { Place } from '../../data/placeSchema'
import { placeNames } from '../explore/placeText'
import { RouteLinks } from './RouteLinks'
import { StopCard, type StopAction } from './StopCard'
import { useDayPlan } from './useDayPlan'
import { ArrowRightIcon, SparkIcon } from '../../components/icons'

const STATUS_FOR: Partial<Record<StopAction, StopStatus>> = { checkIn: 'VISITED', skip: 'SKIPPED' }

export function ItineraryView({ trip }: { trip: Trip }) {
  const { t, i18n } = useTranslation()
  const { places, status, load } = usePlacesStore()
  const { setStops, addPlanBEvent, ratePlace } = useTripStore()
  const today = useSeoulToday()
  const clock = useSeoulClock()
  const totalDays = tripLength(trip.startDate, trip.endDate)
  const phase = tripPhase(trip, today)
  const todayDay = phase.phase === 'during' ? phase.day : null
  const [params] = useSearchParams()
  // #/plan?day=3 (from the Home day cards) opens that day.
  const [selected, setSelected] = useState(() => Number(params.get('day')) || todayDay || 1)
  const [result, setResult] = useState<AutoPlanResult | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const day = Math.min(selected, totalDays)
  const plan = useDayPlan(trip, places, day)
  const stops = trip.stops ?? []
  const taste = useTasteProfile(trip, places)
  const ratingOf = new Map((trip.ratings ?? []).map((r) => [r.placeId, r]))

  useEffect(() => {
    void load()
  }, [load])

  const runAutoPlan = () => {
    if (!trip.hotel) return
    // During the trip only today and later days change; after the trip nothing does.
    const fromDay = firstPlannableDay(phase, totalDays)
    const r = autoPlan({
      stops, places, hotel: trip.hotel, startDate: trip.startDate, totalDays, fromDay,
      taste, budgetPerPerson: null, newId,
    })
    setStops(trip.id, r.stops)
    setResult(r)
  }

  const move = (stopId: string, toIndex: number) => {
    setStops(trip.id, moveStopTo(stops, stopId, toIndex))
    setResult(null)
  }

  const act = (stop: ItineraryStop, action: StopAction, index: number) => {
    if (action === 'up' || action === 'down') return move(stop.id, index + (action === 'up' ? -1 : 1))
    const status = STATUS_FOR[action]
    if (status) setStops(trip.id, setStopStatus(stops, stop.id, status))
    if (action === 'lock') setStops(trip.id, toggleLock(stops, stop.id))
    if (action === 'remove') setStops(trip.id, removeStop(stops, stop.id))
  }

  const replace = (stop: ItineraryStop, chosen: PlanBCandidate, reason: PlanBReason, shown: PlanBCandidate[]) => {
    const { stops: next } = replaceStop(stops, stop.id, chosen.place.id, newId)
    setStops(trip.id, next)
    addPlanBEvent(trip.id, {
      id: newId(),
      stopId: stop.id,
      originalPlaceId: stop.placeId,
      reason,
      candidates: shown.map((c) => ({ placeId: c.place.id, score: c.score, explanation: planBExplanation(c, t, i18n.language) })),
      chosenPlaceId: chosen.place.id,
      createdAt: new Date().toISOString(),
    })
  }

  const rate = (placeId: string, stars: Stars) =>
    ratePlace(trip.id, { id: ratingOf.get(placeId)?.id ?? newId(), placeId, stars, createdAt: new Date().toISOString() })

  const excludeIds = planBExclusions(stops, day)
  const hotel = trip.hotel
  const dayPlaces = plan.active.map((i) => i.place)
  const route = hotel ? [hotel, ...dayPlaces, hotel] : dayPlaces

  const weatherStops = plan.active.map((item, i) => ({ point: item.place, minutes: plan.schedule?.visits[i]?.arrive ?? DAY_START_MINUTES }))
  const dayWeather = useDayWeather(weatherStops, addDays(trip.startDate, day - 1), today)
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold text-slate-900">{t('itinerary.title')}</h2>
      {/* Phone: one column in this order. Desktop (layout A): the day's stops on the left, the map
          and the day's facts on the right, staying in view while the list scrolls. */}
      <TwoColumn
        className="space-y-3"
        stickySide
        parts={[
          { key: 'top', node: (
            <>
      <Link
        to="/plan/wishes"
        className="flex min-h-14 items-center gap-3 rounded-[1.25rem] bg-spark px-4 text-white shadow-[0_12px_26px_-14px_rgb(224_54_90/0.9)] hover:-translate-y-px hover:brightness-110"
      >
        <SparkIcon className="h-6 w-6 shrink-0 text-sun-soft" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{t('wishes.title')}</span>
          <span className="block text-xs text-white/85">{t('wishes.entry')}</span>
        </span>
        <ArrowRightIcon className="h-5 w-5 shrink-0" />
      </Link>
      <AutoPlanBar hasHotel={hotel !== undefined} hasStops={stops.length > 0} result={result} onRun={runAutoPlan} />
      <DayTabs startDate={trip.startDate} totalDays={totalDays} selected={day} today={todayDay} onSelect={setSelected} />
            </>
          ) },
          { key: 'map', side: true, node: (
            <>
      {/* Wait for the places (or their failure): a map shown before would fit the hotel alone, load
          close-up tiles, then remount and load a second set (slow first view, Lighthouse). */}
      {(status === 'ready' || status === 'error') && (dayPlaces.length > 0 || hotel) && (
        <div className="isolate h-48 overflow-hidden lg:h-[52vh] rounded-[1.25rem] border border-edge/90 shadow-card">
          <MapView
            key={`${day}-${dayPlaces.length}`}
            places={dayPlaces}
            selectedId={null}
            onSelect={() => {}}
            route={route}
            hotel={hotel}
            label={t('itinerary.mapLabel')}
          />
        </div>
      )}
            </>
          ) },
          { key: 'facts', side: true, node: (
            <>
      {plan.schedule && plan.active.length > 0 && (
        <p className="text-sm text-slate-600">{t('itinerary.totalTravel', { minutes: plan.schedule.travelMinutes })}</p>
      )}
      {plan.schedule && endsLate(plan.schedule) && (
        <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          {t('itinerary.lateDay', { time: minutesToTime(lastLeave(plan.schedule)!), end: minutesToTime(DAY_END_MINUTES) })}
        </p>
      )}
      <RainWarning atStops={dayWeather} names={plan.active.map((item) => placeNames(item.place, i18n.language).primary)} />
      {plannedSpend(stops, day) > 0 && (
        <p className="text-sm font-semibold text-slate-700">
          {t('stopNotes.dayTotal', { amount: formatKrw(plannedSpend(stops, day), i18n.language === 'ko' ? 'ko-KR' : 'en-US') })}
        </p>
      )}
            </>
          ) },
          { key: 'hint', node: (
            <>
      {plan.active.length > 1 && <p className="text-xs text-slate-500">{t('itinerary.reorderHint')}</p>}
            </>
          ) },
          { key: 'credit', side: true, node: (
            <>
      {dayWeather.some(Boolean) && <WeatherCredit />}
            </>
          ) },
          { key: 'list', node: (
            <>
      {plan.active.length === 0 ? (
        <p className="rounded-2xl bg-surface/50 p-4 text-sm text-slate-600">{t('itinerary.empty')}</p>
      ) : (
        <ol className="stagger space-y-2">
          {hotel && (
            <li className="text-sm text-slate-600">
              {t('itinerary.leaveHotel', { time: minutesToTime(DAY_START_MINUTES), hotel: hotel.name })}
            </li>
          )}
          {plan.active.map((item, i) => {
            const visit = plan.schedule?.visits[i] ?? null
            const prev = plan.active[i - 1]?.place
            const from = prev ? { name: prev.nameKo, lat: prev.lat, lng: prev.lng } : (hotel ?? null)
            const fromLabel = prev ? placeNames(prev, i18n.language).primary : (hotel?.name ?? '')
            return (
              <StopCard
                key={item.stop.id}
                item={item}
                visit={visit}
                weather={dayWeather[i] ?? null}
                closedAllDay={isClosedAllDay(item.place.hours, plan.weekday)}
                from={from}
                fromLabel={fromLabel}
                places={places}
                planBTime={day === todayDay ? clock : { weekday: plan.weekday, minutes: visit?.arrive ?? DAY_START_MINUTES }}
                excludeIds={excludeIds}
                taste={taste}
                rating={ratingOf.get(item.place.id)?.stars}
                onRate={(stars) => rate(item.place.id, stars)}
                onAction={(action) => act(item.stop, action, i)}
                onFixTime={(time) => setStops(trip.id, setFixedTime(stops, item.stop.id, time))}
                onNotes={(notes) => setStops(trip.id, setStopNotes(stops, item.stop.id, notes))}
                canMoveUp={i > 0}
                canMoveDown={i < plan.active.length - 1}
                drag={{
                  draggable: true,
                  onDragStart: () => setDragId(item.stop.id),
                  onDragOver: (e) => e.preventDefault(),
                  onDrop: () => {
                    if (dragId) move(dragId, i)
                    setDragId(null)
                  },
                }}
                onReplace={(c, reason, shown) => replace(item.stop, c, reason, shown)}
              />
            )
          })}
          {hotel && plan.schedule?.back && (
            <li className="space-y-1.5 text-sm text-slate-600">
              <p>{t('itinerary.backHotel', { time: minutesToTime(plan.schedule.end), hotel: hotel.name, minutes: plan.schedule.back.minutes })}</p>
              <BackToHotel last={plan.active[plan.active.length - 1]?.place} hotel={hotel} />
            </li>
          )}
        </ol>
      )}

      {plan.inactive.length > 0 && (
        <div className="text-sm text-slate-500">
          <h3 className="font-semibold">{t('itinerary.inactiveTitle')}</h3>
          <ul className="mt-1 space-y-1">
            {plan.inactive.map(({ stop, place }) => (
              <li key={stop.id} className="flex items-center justify-between gap-2">
                <span className="line-through">{i18n.language === 'ko' ? place.nameKo : place.nameEn}</span>
                <span>{t(stop.status === 'SKIPPED' ? 'itinerary.skipped' : 'itinerary.replaced')}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
            </>
          ) },
        ]}
      />
    </section>
  )
}

/** Route links from the day's last stop back to the hotel. */
function BackToHotel({ last, hotel }: { last: Place | undefined; hotel: MapPoint }) {
  const { i18n } = useTranslation()
  if (!last) return null
  return (
    <RouteLinks
      from={{ name: last.nameKo, lat: last.lat, lng: last.lng }}
      fromLabel={placeNames(last, i18n.language).primary}
      to={hotel}
    />
  )
}
