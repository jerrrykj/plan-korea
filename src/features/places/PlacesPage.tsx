// Places list (directory): every place in the data, grouped by area, with search and category chips.
// Tapping a place opens it on the Explore map. Grouping and search live in src/core/placeDirectory.ts.
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BackHeader } from '../../components/BackHeader'
import { Card } from '../../components/Card'
import { Chip } from '../../components/Chip'
import { INPUT_CLASS } from '../../components/formStyles'
import { categoryCounts, groupByArea, limitGroups } from '../../core/placeDirectory'
import { CATEGORIES, type Category } from '../../data/vocabulary'
import { useDestinationPlaces, usePlacesStore } from '../../store/placesStore'
import { placeNames } from '../explore/placeText'
import { PlaceRow } from './PlaceRow'

/** Rows drawn at once; with public data there can be thousands, so the rest is reached by search. */
const MAX_ROWS = 150

export default function PlacesPage() {
  const { t, i18n } = useTranslation()
  const { status, load, destination } = usePlacesStore()
  const places = useDestinationPlaces()
  const [text, setText] = useState('')
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    void load()
  }, [load])

  const all = useMemo(
    () => groupByArea(places, { text, categories }, (p) => placeNames(p, i18n.language).primary),
    [places, text, categories, i18n.language],
  )
  const { groups, hidden } = useMemo(() => limitGroups(all, MAX_ROWS), [all])
  const counts = useMemo(() => categoryCounts(places, text), [places, text])
  const shown = all.reduce((sum, g) => sum + g.places.length, 0)
  const toggle = (c: Category) =>
    setCategories((list) => (list.includes(c) ? list.filter((x) => x !== c) : [...list, c]))

  return (
    <>
      <BackHeader
        title={t('places.title')}
        subtitle={status === 'ready' ? t('places.summary', { count: places.length, city: t(`destinations.${destination}`) }) : undefined}
        to="/explore"
      />
      <div className="space-y-4 px-4 pb-6">
        <div className="space-y-3">
          <label className="block">
            <span className="sr-only">{t('places.searchLabel')}</span>
            <input
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t('places.searchPlaceholder')}
              className={INPUT_CLASS}
            />
          </label>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="group" aria-label={t('places.categories')}>
            <Chip active={categories.length === 0} onClick={() => setCategories([])}>
              {t('places.allCategories')}
            </Chip>
            {CATEGORIES.filter((c) => counts[c]).map((c) => (
              <Chip key={c} active={categories.includes(c)} onClick={() => toggle(c)}>
                {t(`category.${c}`)} <span className="opacity-60">{counts[c]}</span>
              </Chip>
            ))}
          </div>
        </div>

        {status === 'loading' && <p className="text-sm text-slate-500">{t('explore.loading')}</p>}
        {status === 'error' && <p className="text-sm text-red-700">{t('explore.loadError')}</p>}
        {status === 'ready' && (
          <p className="text-sm font-medium text-slate-500" aria-live="polite">
            {t('places.shown', { count: shown })}
          </p>
        )}
        {hidden > 0 && <p className="text-sm text-slate-500">{t('places.limited', { count: MAX_ROWS })}</p>}
        {status === 'ready' && groups.length === 0 && (
          <Card>
            <p className="text-slate-600">{t('places.none')}</p>
          </Card>
        )}

        {groups.map((group) => (
          <section key={group.area ?? '-'} aria-labelledby={`area-${group.area ?? 'none'}`} className="space-y-2">
            <h2 id={`area-${group.area ?? 'none'}`} className="flex items-baseline gap-2 px-1 text-lg font-extrabold text-slate-900">
              {group.area ? t(`areas.${group.area}`, { defaultValue: group.area }) : t('places.noArea')}
              <span className="text-sm font-semibold text-slate-400">{group.places.length}</span>
            </h2>
            <ul className="overflow-hidden rounded-3xl border border-edge/90 bg-surface/70 shadow-card">
              {group.places.map((place) => (
                <PlaceRow key={place.id} place={place} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
