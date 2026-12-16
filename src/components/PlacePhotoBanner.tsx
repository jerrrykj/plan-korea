// Photo strip for a place card, with the Wikipedia credit. Renders nothing until a matching photo loads.
// The photo fades out at the bottom over a blurred copy of itself, so it melts into the glass card.
import { useTranslation } from 'react-i18next'
import type { Place } from '../data/placeSchema'
import { usePlacePhoto } from '../features/explore/usePlacePhoto'

export function PlacePhotoBanner({ place, className = 'h-36' }: { place: Place; className?: string }) {
  const { t } = useTranslation()
  const photo = usePlacePhoto(place)
  if (!photo) return null
  return (
    <figure className={`relative isolate ${className}`}>
      {/* Soft colour glow: the same photo, blurred, bleeding a little past the edges. */}
      <img src={photo.src} alt="" aria-hidden="true" loading="lazy" decoding="async" className="photo-in absolute -inset-2 -z-10 h-[calc(100%+1rem)] w-[calc(100%+1rem)] rounded-3xl object-cover opacity-50 blur-2xl" />
      <img
        src={photo.src}
        alt={t('placePhoto.alt', { name: place.nameEn })}
        loading="lazy"
        decoding="async"
        className="photo-in h-full w-full rounded-2xl object-cover [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
      />
      <a
        href={photo.pageUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/45 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm"
      >
        {t('placePhoto.credit')}
      </a>
    </figure>
  )
}
