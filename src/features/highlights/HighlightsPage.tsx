// "Famous & MICHELIN" (#/explore/famous, extra D): MICHELIN Guide 2026 restaurants that are in the
// app's data, then famous and unusual places, for the chosen city. Each opens the place in Explore,
// where its detail shows the badges and the "if it's crowded" tips.
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { BackHeader } from '../../components/BackHeader'
import { highlightRank } from '../../core/highlights'
import { loadHighlights, type HighlightEntry } from '../../data/highlightSchema'
import { useLoaded } from '../../hooks/useLoaded'
import { usePlacesStore } from '../../store/placesStore'
import { HighlightBadges } from '../explore/HighlightBadges'

type Group = 'stars' | 'bib' | 'famous'
const GROUPS: readonly Group[] = ['stars', 'bib', 'famous']
const groupOf = (h: HighlightEntry): Group => (h.michelin === 'bib' ? 'bib' : h.michelin ? 'stars' : 'famous')

export default function HighlightsPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const loaded = useLoaded(loadHighlights)
  const { load, setDestination, destination } = usePlacesStore()
  const [city, setCity] = useState<string | null>(null)

  useEffect(() => {
    void load()
  }, [load])

  const entries = useMemo(() => (loaded.status === 'ready' ? loaded.data : []), [loaded])
  const cities = [...new Set(entries.map((e) => e.destination))]
  const shown = city ?? (cities.includes(destination) ? destination : cities[0])
  const list = entries.filter((e) => e.destination === shown).sort((a, b) => highlightRank(a) - highlightRank(b))

  const open = async (h: HighlightEntry) => {
    await setDestination(h.destination)
    navigate('/explore', { state: { placeId: h.placeIds[0] } })
  }

  return (
    <>
      <BackHeader title={t('highlights.title')} to="/explore" />
      <div className="space-y-4 px-4 pb-8">
        <p className="text-sm text-slate-600">{t('highlights.intro')}</p>
        <div className="flex gap-2" role="group" aria-label={t('highlights.city')}>
          {cities.map((slug) => (
            <button
              key={slug}
              type="button"
              aria-pressed={slug === shown}
              onClick={() => setCity(slug)}
              className={`min-h-11 rounded-full px-4 text-sm font-semibold ${slug === shown ? 'bg-slate-900 text-slate-50' : 'bg-surface/70 text-slate-700 shadow-card'}`}
            >
              {t(`destinations.${slug}`)}
            </button>
          ))}
        </div>
        {loaded.status === 'error' && <p role="alert">{t('highlights.error')}</p>}
        {GROUPS.map((group) => {
          const items = list.filter((h) => groupOf(h) === group)
          if (items.length === 0) return null
          return (
            <section key={group} className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">{t(`highlights.group.${group}`, { count: items.length })}</h2>
              <ul className="space-y-2">
                {items.map((h) => (
                  <li key={h.placeIds[0]}>
                    <button
                      type="button"
                      onClick={() => void open(h)}
                      className="block w-full rounded-2xl bg-surface/70 p-3.5 text-left shadow-card hover:-translate-y-0.5"
                    >
                      <span className="block font-semibold text-slate-900">{i18n.language === 'ko' ? h.nameKo : h.nameEn}</span>
                      <span className="block text-sm text-slate-500">{i18n.language === 'ko' ? h.nameEn : h.nameKo}</span>
                      <HighlightBadges highlight={h} />
                      <span className="mt-1 block text-sm text-slate-700">{i18n.language === 'ko' ? h.ko : h.en}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
        <p className="text-xs text-slate-500">{t('highlights.note')}</p>
      </div>
    </>
  )
}
