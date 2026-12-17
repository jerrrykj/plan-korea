// Place detail (F2.5, F2.6, F2.9): names, category, price, hours, busy hours, tags, note, Naver buttons.
import type { ReactNode } from 'react'
import { PlaceTips } from '../tips/PlaceTips'
import { PlacePhotoBanner } from '../../components/PlacePhotoBanner'
import { useTranslation } from 'react-i18next'
import { CategoryDot } from '../../components/CategoryDot'
import { BackIcon } from '../../components/icons'
import { formatDistance } from '../../core/geo'
import { naverMapSearchUrl, naverReviewsUrl } from '../../core/naverLinks'
import type { Place } from '../../data/placeSchema'
import { HoursList } from './HoursList'
import { HighlightSection } from './HighlightSection'
import { TicketSection } from './TicketSection'
import { useHighlights } from './useHighlights'
import { useTickets } from './useTickets'
import { placeNames, priceText } from './placeText'
import { useCopyText } from '../../hooks/useCopyText'
import { usePlacesStore } from '../../store/placesStore'
import { VisitGuide } from '../visitGuide/VisitGuide'

interface PlaceDetailProps {
  place: Place
  distanceM: number
  onBack: () => void
  /** Extra actions under the main buttons (Add to plan, Plan B), kept outside so this view stays display-only. */
  actions?: ReactNode
}

const LINK_BUTTON =
  'flex min-h-11 items-center justify-center rounded-xl px-4 text-center text-sm font-semibold'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-slate-100 pt-3">
      <h3 className="mb-1 text-sm font-semibold text-slate-700">{title}</h3>
      {children}
    </section>
  )
}

export function PlaceDetail({ place, distanceM, onBack, actions }: PlaceDetailProps) {
  const { t, i18n } = useTranslation()
  const names = placeNames(place, i18n.language)
  const { state: copyState, copy } = useCopyText()
  const snapshot = usePlacesStore((s) => s.publicSnapshot)
  const loadedPlaces = usePlacesStore((s) => s.places)
  const ticket = useTickets().get(place.id)
  const highlight = useHighlights().get(place.id)
  const note = i18n.language === 'ko' ? (place.noteKo ?? place.noteEn) : (place.noteEn ?? place.noteKo)

  return (
    <article className="space-y-3">
      <button type="button" onClick={onBack} className="-ml-1 flex min-h-11 items-center gap-1 text-sm text-slate-600">
        <BackIcon className="h-5 w-5" />
        {t('place.back')}
      </button>

      <PlacePhotoBanner place={place} className="h-44" />
      <header>
        <h2 className="text-xl font-bold text-slate-900">{names.primary}</h2>
        {names.secondary && <p className="text-slate-500">{names.secondary}</p>}
        <p className="mt-1 flex items-center gap-2 text-sm text-slate-700">
          <CategoryDot category={place.category} />
          {t(`category.${place.category}`)}
          {place.area && <span>· {place.area}</span>}
          <span>· {t('place.distanceAway', { distance: formatDistance(distanceM) })}</span>
        </p>
        <p className="mt-1 font-semibold text-slate-900">{priceText(place, t, i18n.language)}</p>
      </header>

      <div className="grid grid-cols-2 gap-2">
        <a href={naverMapSearchUrl(place.nameKo)} target="_blank" rel="noreferrer" className={`${LINK_BUTTON} bg-accent text-white`}>
          {t('place.openNaver')}
        </a>
        <button type="button" onClick={() => copy(place.nameKo)} aria-live="polite" className={`${LINK_BUTTON} border border-slate-200 text-slate-800`}>
          {copyState === 'idle' ? t('place.copyName') : t(`place.${copyState}`)}
        </button>
        <a href={naverReviewsUrl(place)} target="_blank" rel="noreferrer" className={`${LINK_BUTTON} col-span-2 border border-slate-200 text-slate-800`}>
          {t('place.reviews')}
        </a>
      </div>

      <HighlightSection category={place.category} highlight={highlight} hasBusyHours={(place.busyHours?.length ?? 0) > 0} />

      {ticket && <TicketSection ticket={ticket} />}

      <VisitGuide place={place} places={loadedPlaces} />

      {actions}

      <PlaceTips placeId={place.id} />

      {note && (
        <Section title={t('place.note')}>
          <p className="text-sm text-slate-800">{note}</p>
        </Section>
      )}

      <Section title={t('place.hours')}>
        <HoursList hours={place.hours} />
      </Section>

      {place.busyHours && place.busyHours.length > 0 && (
        <Section title={t('place.busyHours')}>
          <p className="text-sm text-slate-800">{place.busyHours.map((h) => `${h}:00`).join(' · ')}</p>
        </Section>
      )}

      {place.tags.length > 0 && (
        <Section title={t('place.tags')}>
          <ul className="flex flex-wrap gap-1.5">
            {place.tags.map((tag) => (
              <li key={tag} className="rounded-full bg-slate-900/[0.05] px-2.5 py-1 text-xs font-medium text-slate-700">
                {t(`tags.${tag}`)}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {place.source === 'public' && (
        <Section title={t('place.source')}>
          <p className="text-sm text-slate-800">{t('place.publicSource', { date: snapshot ?? '—' })}</p>
        </Section>
      )}

      {place.source === 'curated' && (
        <Section title={t('place.source')}>
          <p className={`text-sm ${place.verifiedAt ? 'text-slate-800' : 'text-amber-900'}`}>
            {place.verifiedAt ? t('place.curatedChecked', { date: place.verifiedAt }) : t('place.curatedDraft')}
          </p>
        </Section>
      )}

      {place.source === 'user' && (
        <Section title={t('place.source')}>
          <p className="text-sm text-slate-800">{t('place.userSource')}</p>
        </Section>
      )}

      {place.addressKo && (
        <Section title={t('place.address')}>
          <p lang="ko" className="text-sm text-slate-800">{place.addressKo}</p>
        </Section>
      )}
    </article>
  )
}
