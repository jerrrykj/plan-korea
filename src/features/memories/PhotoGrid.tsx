// Grid of photo thumbnails (F12.7). Tapping a photo opens the viewer.
import { useTranslation } from 'react-i18next'
import type { PhotoMeta } from '../../data/tripSchema'
import { usePhotoUrl } from './usePhotoUrl'
import { PlayIcon, StarIcon } from '../../components/icons'

function Thumb({ photo, label, onOpen }: { photo: PhotoMeta; label: string; onOpen: () => void }) {
  const { t } = useTranslation()
  const { url, missing } = usePhotoUrl(photo.id)
  return (
    <button type="button" onClick={onOpen} aria-label={label} className="relative aspect-square overflow-hidden rounded-xl bg-slate-900/[0.05]">
      {url && photo.kind === 'video' && <video src={`${url}#t=0.1`} muted playsInline preload="metadata" className="h-full w-full object-cover" />}
      {url && photo.kind !== 'video' && <img src={url} alt="" className="h-full w-full object-cover" />}
      {photo.kind === 'video' && <span className="absolute bottom-1 left-1 rounded-full bg-black/60 p-1 text-white"><PlayIcon className="h-3 w-3" /></span>}
      {missing && <span className="absolute inset-0 flex items-center justify-center p-1 text-center text-xs text-slate-500">{t('memories.notOnDevice')}</span>}
      {photo.favorite && <span className="absolute left-1 top-1 rounded-full bg-surface/90 p-1 text-sun"><StarIcon filled className="h-3.5 w-3.5" /></span>}
      {photo.trendId && <span className="absolute bottom-1 right-1 rounded-full bg-accent px-1.5 text-xs font-semibold text-white">{t('memories.trendBadge')}</span>}
    </button>
  )
}

export function PhotoGrid({ photos, onOpen }: { photos: readonly PhotoMeta[]; onOpen: (photo: PhotoMeta) => void }) {
  const { t } = useTranslation()
  return (
    <ul className="grid grid-cols-3 gap-1.5">
      {photos.map((p, i) => (
        <li key={p.id}>
          <Thumb photo={p} label={t('memories.openPhoto', { n: i + 1 })} onOpen={() => onOpen(p)} />
        </li>
      ))}
    </ul>
  )
}
