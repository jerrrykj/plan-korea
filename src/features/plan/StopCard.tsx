// One itinerary stop (proposal 6.2): travel line, time, name, warnings, and the stop menu
// (Check in, Skip, Lock, fixed time, notes, move up/down, Remove, Plan B). Plan B runs inside the card for this stop only.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CategoryDot } from '../../components/CategoryDot'
import { minutesToTime } from '../../core/hours'
import { naverMapSearchUrl } from '../../core/naverLinks'
import type { MapPoint } from '../../core/directions'
import type { PlanBCandidate, PlanBReason } from '../../core/recommender'
import type { Visit } from '../../core/schedule'
import type { Stars, TasteWeights } from '../../core/taste'
import type { Place } from '../../data/placeSchema'
import { placeNames } from '../explore/placeText'
import { PlanBPanel } from '../planB/PlanBPanel'
import { usePlanB } from '../planB/usePlanB'
import { FixedTimeEditor } from './FixedTimeEditor'
import { StopNotesEditor } from './StopNotesEditor'
import { PlacePhotoBanner } from '../../components/PlacePhotoBanner'
import { WeatherChip } from './WeatherBits'
import type { HourWeather } from '../../core/weather'
import { formatKrw } from '../../core/money'
import type { StopNotes } from '../../data/tripSchema'
import { RatingPrompt } from './RatingPrompt'
import { RouteLinks } from './RouteLinks'
import { VisitGuide } from '../visitGuide/VisitGuide'
import type { StopItem } from './useDayPlan'
import { ArrowDownIcon, ArrowUpIcon, ClockIcon } from '../../components/icons'
import { PILL, PILL_TONES } from '../../components/formStyles'

export type StopAction = 'checkIn' | 'skip' | 'lock' | 'remove' | 'up' | 'down'

interface StopCardProps {
  item: StopItem
  /** Times and travel; null when the trip has no hotel. */
  visit: Visit<StopItem> | null
  /** Forecast at the arrival hour (Open-Meteo), when known. */
  weather?: HourWeather | null
  closedAllDay: boolean
  /** Where the user comes from (hotel or previous stop), for the route links; null without one. */
  from: MapPoint | null
  /** Name of `from` in the UI language. */
  fromLabel: string
  places: readonly Place[]
  /** When Plan B should assume we arrive: now on today's tab, else the planned time. */
  planBTime: { weekday: number; minutes: number }
  excludeIds: readonly string[]
  taste: TasteWeights
  /** The user's rating of this place, if any. */
  rating: Stars | undefined
  onRate: (stars: Stars) => void
  onAction: (action: StopAction) => void
  onFixTime: (time: string | null) => void
  onNotes: (notes: StopNotes | undefined) => void
  canMoveUp: boolean
  canMoveDown: boolean
  /** Desktop drag-and-drop on the card (phones use the arrow buttons). */
  drag?: React.LiHTMLAttributes<HTMLLIElement>
  onReplace: (candidate: PlanBCandidate, reason: PlanBReason, shown: PlanBCandidate[]) => void
}

const MENU_BUTTON = `${PILL} ${PILL_TONES.ink}`

export function StopCard(props: StopCardProps) {
  const { item, visit, weather, closedAllDay, from, fromLabel, places, planBTime, excludeIds, taste, rating, onRate, onAction, onReplace } = props
  const { onFixTime, onNotes, canMoveUp, canMoveDown, drag } = props
  const { t, i18n } = useTranslation()
  const { stop, place } = item
  const names = placeNames(place, i18n.language)
  const planB = usePlanB({ place, sessionKey: stop.id, excludeIds, places, ...planBTime, budgetPerPerson: null, taste })
  const visited = stop.status === 'VISITED'
  const [ratingSkipped, setRatingSkipped] = useState(false)
  const [editTime, setEditTime] = useState(false)
  const [editNotes, setEditNotes] = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  const notes = stop.notes
  const locale = i18n.language === 'ko' ? 'ko-KR' : 'en-US'

  return (
    <li className="space-y-1" {...drag}>
      {visit && (
        <p className="flex items-center gap-2 pl-5 text-xs font-medium text-slate-500">
          <span aria-hidden="true" className="h-5 border-l-2 border-dashed border-slate-300" />
          {visit.travel.mode === 'walk'
            ? t('finder.walkMinutes', { minutes: visit.travel.minutes })
            : t('itinerary.transitMinutes', { minutes: visit.travel.minutes })}
        </p>
      )}
      <div className={`rounded-3xl border p-4 shadow-card ${visited ? 'border-jade-bright/50 bg-surface/55' : closedAllDay || visit?.closed ? 'border-brand-red/50 bg-surface/70' : 'border-edge/90 bg-surface/70'}`}>
        {!visited && <PlacePhotoBanner place={place} className="mb-3 h-32" />}
        <div className="flex gap-3">
          <span className="w-12 shrink-0 pt-0.5 text-[15px] font-bold tabular-nums text-accent">
            {visit ? minutesToTime(visit.start) : ''}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-[17px] font-bold leading-snug text-slate-900">
              <CategoryDot category={place.category} />
              <span className={`truncate ${visited ? 'text-slate-500 line-through decoration-jade-bright decoration-[2.5px]' : ''}`}>{names.primary}</span>
            </p>
            {names.secondary && <p className="truncate text-sm text-slate-500">{names.secondary}</p>}
            <p className="mt-1 flex flex-wrap gap-1 text-xs">
              {item.isMeal && <span className="rounded-full bg-orange-100 px-2 py-0.5 text-orange-800">{t('itinerary.meal')}</span>}
              {stop.fixedTime && <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-accent-strong"><ClockIcon className="h-3.5 w-3.5" />{t('itinerary.fixedAt', { time: stop.fixedTime })}</span>}
              {stop.locked && !stop.fixedTime && <span className="rounded-full bg-slate-900/[0.05] px-2 py-0.5 text-slate-700">{t('itinerary.locked')}</span>}
              {visited && <span className="rounded-full bg-jade-soft px-2 py-0.5 text-jade">{t('itinerary.visited')}</span>}
              {!visited && <WeatherChip weather={weather ?? null} />}
              {visit?.hoursUnknown && <span className="rounded-full bg-slate-900/[0.05] px-2 py-0.5 text-slate-600">{t('itinerary.hoursUnknown')}</span>}
            </p>
            {visit && visit.waitMinutes > 0 && (
              <p className="mt-1 text-xs text-amber-800">
                {t('itinerary.wait', { time: minutesToTime(visit.start), minutes: visit.waitMinutes })}
              </p>
            )}
            {visit && visit.lateMinutes > 0 && stop.fixedTime && (
              <p className="mt-1 text-xs font-medium text-red-700">
                {t('itinerary.fixedLate', { time: minutesToTime(visit.arrive), fixed: stop.fixedTime, minutes: visit.lateMinutes })}
              </p>
            )}
            {(closedAllDay || visit?.closed) && (
              <p className="mt-1 text-xs font-medium text-red-700">
                {closedAllDay ? t('itinerary.closedDay') : t('itinerary.closedArrival')}
              </p>
            )}
          </div>
        </div>

        {notes && !editNotes && (
          <button type="button" onClick={() => setEditNotes(true)} className="mt-2 block w-full space-y-1 rounded-2xl bg-sun-soft/60 p-3 text-left text-sm text-slate-800">
            {notes.text && <span className="block whitespace-pre-line">{notes.text}</span>}
            <span className="flex flex-wrap gap-1.5 text-xs font-semibold">
              {notes.dressCode && <span className="rounded-full bg-surface/80 px-2 py-0.5">{t('stopNotes.dressShort', { dress: notes.dressCode })}</span>}
              {notes.budget !== undefined && <span className="rounded-full bg-surface/80 px-2 py-0.5">{t('stopNotes.budgetShort', { amount: formatKrw(notes.budget, locale) })}</span>}
            </span>
          </button>
        )}
        {notes?.link && !editNotes && (
          <a href={notes.link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline-offset-2 hover:underline">
            {t('stopNotes.openLink')} ↗
          </a>
        )}

        {!visited && from && (
          <div className="mt-3">
            <RouteLinks from={from} fromLabel={fromLabel} to={{ name: place.nameKo, lat: place.lat, lng: place.lng }} />
          </div>
        )}

        {visited && (rating !== undefined || !ratingSkipped) && (
          <RatingPrompt value={rating} onRate={onRate} onSkip={() => setRatingSkipped(true)} />
        )}

        {!visited && (
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={`${PILL} bg-jade text-slate-50 hover:brightness-110`} onClick={() => onAction('checkIn')}>
              {t('itinerary.checkIn')}
            </button>
            <button type="button" className={`${PILL} ${PILL_TONES.sun}`} onClick={() => onAction('skip')}>
              {t('itinerary.skip')}
            </button>
            <button type="button" className={`${PILL} ${PILL_TONES.blue}`} aria-pressed={stop.locked} onClick={() => onAction('lock')}>
              {stop.locked ? t('itinerary.unlock') : t('itinerary.lock')}
            </button>
            <button type="button" className={`${PILL} ${PILL_TONES.blue}`} aria-expanded={editTime} onClick={() => setEditTime(!editTime)}>
              <ClockIcon className="h-4 w-4" />
              {stop.fixedTime ?? t('itinerary.fixedTime')}
            </button>
            <button type="button" className={`${PILL} ${PILL_TONES.blue}`} aria-expanded={showGuide} onClick={() => setShowGuide(!showGuide)}>
              {t('visitGuide.open')}
            </button>
            <button type="button" className={`${PILL} ${PILL_TONES.sun}`} aria-expanded={editNotes} onClick={() => setEditNotes(!editNotes)}>
              {notes ? t('stopNotes.edit') : t('stopNotes.add')}
            </button>
            <button type="button" className={MENU_BUTTON} disabled={!canMoveUp} aria-label={t('itinerary.moveUp')} onClick={() => onAction('up')}>
              <ArrowUpIcon className="h-4 w-4" />
            </button>
            <button type="button" className={MENU_BUTTON} disabled={!canMoveDown} aria-label={t('itinerary.moveDown')} onClick={() => onAction('down')}>
              <ArrowDownIcon className="h-4 w-4" />
            </button>
            <button type="button" className={`${PILL} ${PILL_TONES.red}`} onClick={() => onAction('remove')}>
              {t('itinerary.remove')}
            </button>
            <a href={naverMapSearchUrl(place.nameKo)} target="_blank" rel="noreferrer" className={`${PILL} ${PILL_TONES.jade}`}>
              {t('itinerary.naver')}
            </a>
          </div>
        )}

        {!visited && editTime && (
          <FixedTimeEditor value={stop.fixedTime} suggested={visit ? minutesToTime(visit.start) : '12:00'} onSave={onFixTime} onClose={() => setEditTime(false)} />
        )}

        {!visited && showGuide && (
          <div className="mt-3">
            <VisitGuide place={place} places={places} />
          </div>
        )}

        {editNotes && <StopNotesEditor value={notes} onSave={onNotes} onClose={() => setEditNotes(false)} />}

        {!visited && (
          <div className="mt-3">
            <PlanBPanel
              planB={planB}
              compact
              onChoose={(c) => planB.reason && onReplace(c, planB.reason, planB.result?.candidates ?? [])}
            />
          </div>
        )}
      </div>
    </li>
  )
}
