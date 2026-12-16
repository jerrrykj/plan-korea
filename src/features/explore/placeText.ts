// Display helpers shared by the place list and detail: which name goes first, and the price label.
import type { TFunction } from 'i18next'
import { formatKrwRange } from '../../core/money'
import type { Place } from '../../data/placeSchema'

/** Korean UI shows the Korean name first; English UI shows the English name first. */
/** Name in the UI language first. `secondary` is empty when both names are the same (public places with a Korean name only). */
export function placeNames(place: Place, language: string): { primary: string; secondary: string } {
  const [primary, other] = language === 'ko' ? [place.nameKo, place.nameEn] : [place.nameEn, place.nameKo]
  return { primary, secondary: other === primary ? '' : other }
}

/** "₩12,000–18,000 per person", "Free", a price level like "₩₩" (user places), or "No price info" (never estimated, F2.12). */
export function priceText(place: Place, t: TFunction, language: string): string {
  const price = place.pricePerPerson
  if (!price) return place.priceLevel ? '₩'.repeat(place.priceLevel) : t('place.noPrice')
  if (price.max === 0) return t('place.free')
  return t('place.perPerson', { price: formatKrwRange(price, language === 'ko' ? 'ko-KR' : 'en-US') })
}
