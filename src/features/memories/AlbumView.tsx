// Album (F12.7): photos grouped by day, favorites first; download one day's photos.
import { useTranslation } from 'react-i18next'
import { photosByDay } from '../../core/photos'
import type { PhotoMeta } from '../../data/tripSchema'
import { downloadPhotos, fileBaseName } from './downloadPhotos'
import { PhotoGrid } from './PhotoGrid'

export function AlbumView({ photos, onOpen }: { photos: readonly PhotoMeta[]; onOpen: (photo: PhotoMeta) => void }) {
  const { t } = useTranslation()
  if (photos.length === 0) return <p className="text-sm text-slate-600">{t('memories.noPhotos')}</p>
  return (
    <div className="space-y-4">
      {photosByDay(photos).map(({ day, photos: list }) => {
        const title = day ? t('memories.day', { day }) : t('memories.noDay')
        return (
          <section key={day ?? 'none'} className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold text-slate-900">
                {title} · {t('memories.photoCount', { count: list.length })}
              </h2>
              <button type="button" className="min-h-11 rounded-xl px-2 text-sm font-semibold text-accent" onClick={() => void downloadPhotos(list.map((p) => p.id), fileBaseName(title))}>
                {t('memories.download')}
              </button>
            </div>
            <PhotoGrid photos={list} onOpen={onOpen} />
          </section>
        )
      })}
    </div>
  )
}
