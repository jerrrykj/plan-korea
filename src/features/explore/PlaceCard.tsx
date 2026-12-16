// One row in the place list: names, category, open status, price (per person and for the party), walking time.
import { useTranslation } from 'react-i18next'
import { CategoryDot } from '../../components/CategoryDot'
import { formatDistance } from '../../core/geo'
import type { FinderItem } from '../../core/filters'
import { formatKrwRange } from '../../core/money'
import { placeNames, priceText } from './placeText'
import { HighlightBadges } from './HighlightBadges'
import { useHighlights } from './useHighlights'
import { useTickets } from './useTickets'

interface PlaceCardProps {
  item: FinderItem
  partySize: number
  onSelect: (id: string) => void
}

export function PlaceCard({ item, partySize, onSelect }: PlaceCardProps) {
  const { t, i18n } = useTranslation()
  const { place, distanceM, walkMinutes, openNow, partyTotal } = item
  const names = placeNames(place, i18n.language)
  const hasTicket = useTickets().has(place.id)
  const highlight = useHighlights().get(place.id)
  const locale = i18n.language === 'ko' ? 'ko-KR' : 'en-US'
  const showTotal = partyTotal !== null && partySize > 1 && partyTotal.max > 0

  return (
    <button
      type="button"
      onClick={() => onSelect(place.id)}
      className="flex w-full items-start gap-3 rounded-2xl border border-edge/90 bg-surface/70 p-3.5 text-left shadow-card hover:-translate-y-0.5 hover:border-slate-300"
    >
      <span className="pt-1.5">
        <CategoryDot category={place.category} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-slate-900">{names.primary}</span>
        {names.secondary && <span className="block truncate text-sm text-slate-500">{names.secondary}</span>}
        <span className="mt-1 block text-sm text-slate-600">
          {t(`category.${place.category}`)}
          {openNow !== null && (
            <span className={openNow ? 'text-emerald-700' : 'text-slate-400'}>
              {' · '}
              {openNow ? t('finder.openNowBadge') : t('finder.closedNowBadge')}
            </span>
          )}
        </span>
        <span className="block text-sm text-slate-600">{priceText(place, t, i18n.language)}</span>
        {highlight && <HighlightBadges highlight={highlight} />}
        {hasTicket && (
          <span className="mt-1 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
            {t('tickets.badge')}
          </span>
        )}
        {showTotal && (
          <span className="block text-sm font-semibold text-slate-900">
            {t('finder.partyTotal', { price: formatKrwRange(partyTotal, locale), count: partySize })}
          </span>
        )}
      </span>
      <span className="shrink-0 pt-0.5 text-right text-sm text-slate-500">
        <span className="block font-medium">{formatDistance(distanceM)}</span>
        <span className="block text-xs">{t('finder.walkMinutes', { minutes: walkMinutes })}</span>
      </span>
    </button>
  )
}
