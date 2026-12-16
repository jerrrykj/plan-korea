// Photo strip for a place card, with the Wikipedia credit. Renders nothing until a matching photo loads.
import { useTranslation } from 'react-i18next'
import type { Place } from '../data/placeSchema'
import { usePlacePhoto } from '../features/explore/usePlacePhoto'

export function PlacePhotoBanner({ place, className = 'h-36' }: { place: Place; className?: string }) {
  const { t } = useTranslation()
  const photo = usePlacePhoto(place)
  if (!photo) return null
  return (
    <figure className={`relative overflow-hidden rounded-2xl bg-slate-900/[0.06] ${className}`}>
      <img src={photo.src} alt={t('placePhoto.alt', { name: place.nameEn })} loading="lazy" decoding="async" className="photo-in h-full w-full object-cover" />
      <a
        href={photo.pageUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-1.5 right-1.5 rounded-full bg-slate-900/60 px-2 py-0.5 text-[11px] font-medium text-white"
      >
        {t('placePhoto.credit')}
      </a>
    </figure>
  )
}
