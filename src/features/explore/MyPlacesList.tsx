// The user's own places (Tier C): open one in Explore, or delete it.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ConfirmPanel } from '../../components/ConfirmPanel'
import { PILL, PILL_TONES } from '../../components/formStyles'
import { useCustomPlacesStore } from '../../store/customPlacesStore'

export function MyPlacesList() {
  const { t, i18n } = useTranslation()
  const { places, remove } = useCustomPlacesStore()
  const korean = i18n.language.startsWith('ko')
  const [pending, setPending] = useState<string | null>(null)

  return (
    <section className="glass space-y-3 rounded-3xl p-4" aria-labelledby="my-places">
      <h2 id="my-places" className="text-base font-bold text-slate-900">
        {t('customPlace.mineTitle', { count: places.length })}
      </h2>
      {places.length === 0 ? (
        <p className="text-sm text-slate-600">{t('customPlace.mineEmpty')}</p>
      ) : (
        <ul className="divide-y divide-edge/80">
          {places.map((p) => (
            <li key={p.id} className="space-y-2 py-2">
              <div className="flex items-center justify-between gap-2">
                <Link to="/explore" state={{ placeId: p.id }} className="min-h-11 min-w-0 flex-1 py-1">
                  <span className="block truncate font-semibold text-slate-900">{korean ? p.nameKo : p.nameEn}</span>
                  <span className="block text-xs text-slate-500">{t(`category.${p.category}`)}</span>
                </Link>
                <button type="button" onClick={() => setPending(p.id)} className={`${PILL} ${PILL_TONES.red}`}>
                  {t('customPlace.delete')}
                </button>
              </div>
              {pending === p.id && (
                <ConfirmPanel
                  message={t('customPlace.deleteConfirm', { name: korean ? p.nameKo : p.nameEn })}
                  confirmLabel={t('customPlace.delete')}
                  cancelLabel={t('common.cancel')}
                  onConfirm={() => {
                    remove(p.id)
                    setPending(null)
                  }}
                  onCancel={() => setPending(null)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
