// One row of the Places list: category dot, names, category and price; opens the place on the Explore map.
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { CategoryDot } from '../../components/CategoryDot'
import type { Place } from '../../data/placeSchema'
import { placeNames, priceText } from '../explore/placeText'

export function PlaceRow({ place }: { place: Place }) {
  const { t, i18n } = useTranslation()
  const names = placeNames(place, i18n.language)
  return (
    <li className="border-t border-slate-100 first:border-t-0">
      <Link
        to="/explore"
        state={{ placeId: place.id }}
        className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-slate-50"
      >
        <CategoryDot category={place.category} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-slate-900">{names.primary}</span>
          <span className="block truncate text-sm text-slate-500">
            {names.secondary !== names.primary ? `${names.secondary} · ` : ''}
            {t(`category.${place.category}`)} · {priceText(place, t, i18n.language)}
          </span>
        </span>
        {place.source === 'public' ? (
          <span className="shrink-0 text-xs font-semibold text-slate-500">{t('places.public')}</span>
        ) : (
          !place.verifiedAt && (
            <span className="shrink-0 text-xs font-semibold text-amber-800">
              {t('places.draft')}
            </span>
          )
        )}
        <span aria-hidden="true" className="shrink-0 text-slate-300">›</span>
      </Link>
    </li>
  )
}
