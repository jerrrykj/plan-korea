// Full-screen photo viewer (F12.7) with actions: favorite, link to a trend (F12.5), move to a place/day,
// download, delete. All changes go through pure functions in src/core/photos.ts.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ConfirmPanel } from '../../components/ConfirmPanel'
import { INPUT_CLASS, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../components/formStyles'
import { assignToPlace, linkPhotoToTrend } from '../../core/photos'
import { tripLength } from '../../core/tripProgress'
import type { PhotoMeta } from '../../data/tripSchema'
import { downloadPhotos, fileBaseName } from './downloadPhotos'
import type { Memories } from './useMemories'
import { usePhotoUrl } from './usePhotoUrl'
import { StarIcon } from '../../components/icons'

export function PhotoViewer({ photoId, memories, onClose }: { photoId: string; memories: Memories; onClose: () => void }) {
  const { t } = useTranslation()
  const { trip, photos, trends, tripPlaces, placeName, save } = memories
  const photo = photos.find((p) => p.id === photoId)
  const { url, missing } = usePhotoUrl(photoId)
  const [confirming, setConfirming] = useState(false)
  if (!photo) return null

  const days = Array.from({ length: tripLength(trip.startDate, trip.endDate) }, (_, i) => i + 1)
  const placeTrends = trends.filter((tr) => tr.placeId === photo.placeId)
  const update = (next: PhotoMeta[]) => save({ photos: next })
  const remove = () => {
    save({ photos: photos.filter((p) => p.id !== photo.id) })
    onClose()
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={t('memories.viewerTitle')} className="fixed inset-0 z-[1000] flex flex-col overflow-y-auto bg-slate-950 text-white">
      <div className="flex items-center justify-between p-3">
        <p className="min-w-0 truncate text-sm text-white/80">
          {placeName(photo.placeId)}
          {photo.day ? ` · ${t('memories.day', { day: photo.day })}` : ''}
          {photo.takenAt ? ` · ${photo.takenAt.replace('T', ' ').slice(0, 16)}` : ''}
        </p>
        <button type="button" className="min-h-11 rounded-xl px-3 font-semibold" onClick={onClose}>
          {t('phrases.close')}
        </button>
      </div>
      <div className="flex min-h-[40vh] flex-1 items-center justify-center px-2">
        {url && photo.kind === 'video' && (
          <video src={url} controls playsInline aria-label={t('memories.photoAlt', { place: placeName(photo.placeId) })} className="max-h-[60vh] max-w-full" />
        )}
        {url && photo.kind !== 'video' && <img src={url} alt={t('memories.photoAlt', { place: placeName(photo.placeId) })} className="max-h-[60vh] max-w-full object-contain" />}
        {missing && <p className="text-white/70">{t('memories.notOnDevice')}</p>}
      </div>
      <div className="space-y-3 rounded-t-[1.75rem] bg-white/90 p-4 backdrop-blur-xl text-slate-900">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={SECONDARY_BUTTON} aria-pressed={photo.favorite} onClick={() => update(photos.map((p) => (p.id === photo.id ? { ...p, favorite: !p.favorite } : p)))}>
            <StarIcon filled={photo.favorite} className="h-5 w-5 text-sun" />
            {t('memories.favorite')}
          </button>
          <button type="button" className={SECONDARY_BUTTON} disabled={!url} onClick={() => void downloadPhotos([photo.id], fileBaseName(placeName(photo.placeId)))}>
            {t('memories.download')}
          </button>
        </div>
        {placeTrends.length > 0 && (
          <label className="block space-y-1 text-sm font-semibold text-slate-600">
            <span>{t('memories.followsTrend')}</span>
            <select
              className={INPUT_CLASS}
              value={photo.trendId ?? ''}
              onChange={(e) => save(linkPhotoToTrend(photos, trends, photo.id, e.target.value || null))}
            >
              <option value="">{t('memories.noTrend')}</option>
              {placeTrends.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {t(`memories.trendType.${tr.type}`)} · {tr.note ?? tr.url}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="grid grid-cols-2 gap-2">
          <label className="block space-y-1 text-sm font-semibold text-slate-600">
            <span>{t('memories.place')}</span>
            <select className={INPUT_CLASS} value={photo.placeId ?? ''} onChange={(e) => update(assignToPlace(photos, photo.id, e.target.value || undefined, photo.day))}>
              <option value="">{t('memories.unassigned')}</option>
              {tripPlaces.map((p) => (
                <option key={p.id} value={p.id}>
                  {placeName(p.id)}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-sm font-semibold text-slate-600">
            <span>{t('memories.dayLabel')}</span>
            <select className={INPUT_CLASS} value={photo.day ?? ''} onChange={(e) => update(assignToPlace(photos, photo.id, photo.placeId, Number(e.target.value) || undefined))}>
              <option value="">{t('memories.noDay')}</option>
              {days.map((d) => (
                <option key={d} value={d}>
                  {t('memories.day', { day: d })}
                </option>
              ))}
            </select>
          </label>
        </div>
        {confirming ? (
          <ConfirmPanel message={t('memories.deleteConfirm')} confirmLabel={t('memories.delete')} cancelLabel={t('common.cancel')} onConfirm={remove} onCancel={() => setConfirming(false)} />
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={`${SECONDARY_BUTTON} text-red-700`} onClick={() => setConfirming(true)}>
              {t('memories.delete')}
            </button>
            <button type="button" className={PRIMARY_BUTTON} onClick={onClose}>
              {t('memories.done')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
