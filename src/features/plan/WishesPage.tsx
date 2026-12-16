// "Plan from my wishes" (#/plan/wishes): the traveller picks interests, pace and distance; the app
// scores the places near the hotel (src/core/wishes.ts), shows why each was chosen, then adds the
// ticked ones and runs Auto-plan (days by area, order from the hotel, lunch and dinner).
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { BackHeader } from '../../components/BackHeader'
import { autoPlan } from '../../core/optimizer'
import { indexTickets, seasonOfMonth } from '../../core/tickets'
import { firstPlannableDay, tripLength, tripPhase } from '../../core/tripProgress'
import { stopsFromWishes } from '../../core/wishPlan'
import { DISTANCES_KM, INTERESTS, PACES, pickForWishes, type DistanceChoice, type Interest, type Pace, type WishPick } from '../../core/wishes'
import { loadTickets, type Ticket } from '../../data/ticketSchema'
import type { Place } from '../../data/placeSchema'
import { useLoaded } from '../../hooks/useLoaded'
import { tripDestination, usePlacesStore } from '../../store/placesStore'
import { newId, useActiveTrip, useTripStore } from '../../store/tripStore'
import { useHighlights } from '../explore/useHighlights'
import { useSeoulToday } from '../home/useSeoulToday'
import { useTasteProfile } from '../planB/useTasteProfile'
import { WishPickList } from './WishPickList'

const CHOICE = 'min-h-11 rounded-xl px-3 text-sm font-semibold'
const on = (active: boolean) => (active ? 'bg-slate-900 text-slate-50' : 'bg-surface/70 text-slate-700 ring-1 ring-slate-200')

function Choices<T extends string>({ label, options, value, onChange, text }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void; text: (v: T) => string }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold text-slate-800">{label}</legend>
      <div className="grid grid-cols-3 gap-2">
        {options.map((o) => (
          <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)} className={`${CHOICE} ${on(o === value)}`}>
            {text(o)}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export default function WishesPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const trip = useActiveTrip()
  const setStops = useTripStore((s) => s.setStops)
  const { places, status, load, setDestination } = usePlacesStore()
  const tickets = useLoaded(loadTickets)
  const today = useSeoulToday()
  const taste = useTasteProfile(trip, places)
  const [interests, setInterests] = useState<Interest[]>(['history', 'views', 'food'])
  const [pace, setPace] = useState<Pace>('normal')
  const [distance, setDistance] = useState<DistanceChoice>('city')
  const [keep, setKeep] = useState(true)
  const [picks, setPicks] = useState<WishPick<Place>[] | null>(null)
  const [unticked, setUnticked] = useState<Set<string>>(new Set())

  // Make sure the places around the hotel are loaded (the trip's city may differ from Explore's).
  useEffect(() => {
    void load().then(() => setDestination(tripDestination()))
  }, [load, setDestination])

  const totalDays = trip ? tripLength(trip.startDate, trip.endDate) : 0
  const fromDay = trip ? firstPlannableDay(tripPhase(trip, today), totalDays) : 1
  const days = Math.max(0, totalDays - fromDay + 1)
  const ticketList = useMemo<Ticket[]>(() => (tickets.status === 'ready' ? tickets.data : []), [tickets])
  const highlights = useHighlights()
  // Famous = sights with ticket info, plus MICHELIN / famous / unusual places (extra D).
  const famous = useMemo(() => new Set([...indexTickets(ticketList).keys(), ...highlights.keys()]), [ticketList, highlights])
  const inSeason = useMemo(() => {
    if (!trip) return new Set<string>()
    const season = seasonOfMonth(Number(trip.startDate.slice(5, 7)))
    return new Set(ticketList.filter((x) => x.seasons?.includes(season)).flatMap((x) => x.placeIds))
  }, [ticketList, trip])

  if (!trip) return <NoTrip />
  const hotel = trip.hotel

  const suggest = () => {
    if (!hotel) return
    const exclude = new Set((trip.stops ?? []).filter((s) => keep || s.day < fromDay || s.status !== 'PLANNED' || s.locked).map((s) => s.placeId))
    const alreadyPlanned = keep ? (trip.stops ?? []).filter((s) => s.day >= fromDay && s.status === 'PLANNED' && !s.isMeal).length : 0
    const kept = places.filter((p) => exclude.has(p.id))
    setPicks(pickForWishes(places, { interests, pace, distance }, { hotel, days, famous, inSeason, exclude, alreadyPlanned, kept }))
    setUnticked(new Set())
  }

  const makePlan = () => {
    if (!hotel || !picks) return
    const ids = picks.filter((p) => !unticked.has(p.place.id)).map((p) => p.place.id)
    const stops = stopsFromWishes(trip.stops ?? [], ids, fromDay, totalDays, keep, newId)
    const result = autoPlan({ stops, places, hotel, startDate: trip.startDate, totalDays, fromDay, taste, budgetPerPerson: null, newId, maxPerDay: PACES[pace] })
    setStops(trip.id, result.stops)
    navigate('/plan')
  }

  const toggleInterest = (i: Interest) => {
    setInterests((list) => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i]))
    setPicks(null)
  }
  const chosen = picks ? picks.length - unticked.size : 0

  return (
    <>
      <BackHeader title={t('wishes.title')} to="/plan" />
      <div className="space-y-5 px-4 pb-8">
        <p className="text-sm text-slate-600">{t('wishes.intro')}</p>
        {!hotel ? (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            {t('itinerary.needHotel')}{' '}
            <Link to="/plan/edit" className="font-semibold underline">{t('trip.edit')}</Link>
          </p>
        ) : days === 0 ? (
          <p className="rounded-xl bg-surface/50 p-3 text-sm text-slate-700">{t('wishes.tripOver')}</p>
        ) : (
          <>
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-slate-800">{t('wishes.interestsLabel')}</legend>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((i) => (
                  <button key={i} type="button" aria-pressed={interests.includes(i)} onClick={() => toggleInterest(i)} className={`${CHOICE} rounded-full ${on(interests.includes(i))}`}>
                    {t(`wishes.interest.${i}`)}
                  </button>
                ))}
              </div>
            </fieldset>
            <Choices label={t('wishes.paceLabel')} options={Object.keys(PACES) as Pace[]} value={pace} onChange={(v) => { setPace(v); setPicks(null) }} text={(v) => t(`wishes.pace.${v}`, { count: PACES[v] })} />
            <Choices label={t('wishes.distanceLabel')} options={Object.keys(DISTANCES_KM) as DistanceChoice[]} value={distance} onChange={(v) => { setDistance(v); setPicks(null) }} text={(v) => t(`wishes.distance.${v}`, { km: DISTANCES_KM[v] })} />
            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input type="checkbox" className="mt-0.5 h-5 w-5" checked={keep} onChange={(e) => { setKeep(e.target.checked); setPicks(null) }} />
              {t('wishes.keep')}
            </label>
            <button type="button" disabled={interests.length === 0 || status !== 'ready'} onClick={suggest} className="flex min-h-12 w-full items-center justify-center rounded-2xl bg-accent px-4 font-semibold text-white disabled:bg-slate-300">
              {status !== 'ready' ? t('wishes.loading') : t('wishes.suggest', { count: days })}
            </button>

            {picks && picks.length === 0 && <p className="rounded-xl bg-surface/50 p-3 text-sm text-slate-700">{t('wishes.none')}</p>}
            {picks && picks.length > 0 && (
              <section aria-labelledby="wish-picks" className="space-y-3">
                <h2 id="wish-picks" className="font-bold text-slate-900">{t('wishes.picksTitle', { count: picks.length })}</h2>
                <p className="text-xs text-slate-500">{t('wishes.picksHelp')}</p>
                <WishPickList picks={picks} unticked={unticked} onToggle={(id) => setUnticked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })} />
                <button type="button" disabled={chosen === 0} onClick={makePlan} className="sticky bottom-24 flex min-h-12 w-full items-center justify-center rounded-2xl bg-slate-900 px-4 font-semibold text-slate-50 shadow-card disabled:bg-slate-300">
                  {t('wishes.make', { count: chosen })}
                </button>
              </section>
            )}
          </>
        )}
      </div>
    </>
  )
}

function NoTrip() {
  const { t } = useTranslation()
  return (
    <div className="space-y-3 p-4">
      <p className="text-sm text-slate-700">{t('wishes.noTrip')}</p>
      <Link to="/plan/new" className="font-semibold text-accent underline">{t('home.createTrip')}</Link>
    </div>
  )
}
