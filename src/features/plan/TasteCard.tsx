// "Your taste" card (proposal F5.2, F9.4): what the ratings taught the app. Hidden until there is a signal.
import { useTranslation } from 'react-i18next'
import { Card } from '../../components/Card'
import { topTastes } from '../../core/taste'
import type { Trip } from '../../data/tripSchema'
import { CATEGORIES } from '../../data/vocabulary'
import { usePlacesStore } from '../../store/placesStore'
import { useTasteProfile } from '../planB/useTasteProfile'

export function TasteCard({ trip }: { trip: Trip }) {
  const { t } = useTranslation()
  const places = usePlacesStore((s) => s.places)
  const { likes, dislikes } = topTastes(useTasteProfile(trip, places))
  if (likes.length === 0 && dislikes.length === 0) return null

  const label = (key: string) =>
    (CATEGORIES as readonly string[]).includes(key) ? t(`category.${key}`) : t(`tags.${key}`)
  const row = (title: string, keys: string[], chip: string) =>
    keys.length > 0 && (
      <div className="flex flex-wrap items-center gap-1.5 text-sm">
        <span className="font-semibold text-slate-600">{title}</span>
        {keys.map((k) => (
          <span key={k} className={`rounded-full px-2.5 py-1 ${chip}`}>
            {label(k)}
          </span>
        ))}
      </div>
    )

  return (
    <Card className="space-y-2">
      <h2 className="font-semibold text-slate-900">{t('rating.tasteTitle')}</h2>
      {row(t('rating.likes'), likes, 'bg-emerald-50 text-emerald-800')}
      {row(t('rating.dislikes'), dislikes, 'bg-rose-50 text-rose-800')}
      <p className="text-xs text-slate-500">{t('rating.tasteHelp', { count: trip.ratings?.length ?? 0 })}</p>
    </Card>
  )
}
