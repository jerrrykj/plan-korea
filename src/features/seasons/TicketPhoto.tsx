// Photo banner for a season or ticket card, so the activity is clear at a glance (ski slope, beach,
// palace...). The photo comes from Wikipedia, matched by name near the place; no match, no banner.
import { useTranslation } from 'react-i18next'
import type { Ticket } from '../../data/ticketSchema'
import { usePlacePhoto } from '../explore/usePlacePhoto'

/** Mountains, beaches and ski resorts are large: their article can sit a few km from the ticket point. */
const TICKET_PHOTO_RADIUS_M = 8000

export function TicketPhoto({ ticket }: { ticket: Ticket }) {
  const { t, i18n } = useTranslation()
  const query =
    ticket.lat !== undefined && ticket.lng !== undefined
      ? { id: `ticket-${ticket.id}`, nameEn: ticket.nameEn, nameKo: ticket.nameKo, lat: ticket.lat, lng: ticket.lng, radiusM: TICKET_PHOTO_RADIUS_M }
      : undefined
  const photo = usePlacePhoto(query)
  if (!photo) return null
  const name = i18n.language === 'ko' ? ticket.nameKo : ticket.nameEn
  return (
    <figure className="relative -mx-3.5 -mt-3.5 mb-1 overflow-hidden rounded-t-2xl">
      <img src={photo.src} alt={t('placePhoto.alt', { name })} loading="lazy" className="h-40 w-full object-cover sm:h-48" />
      <a
        href={photo.pageUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-1.5 right-2 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium text-white/90"
      >
        {t('placePhoto.credit')}
      </a>
    </figure>
  )
}
