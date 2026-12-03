// Display helpers shared by the place list and detail: which name goes first, and the price label.
import type { TFunction } from 'i18next'
import { formatKrwRange } from '../../core/money'
import type { Place } from '../../data/placeSchema'

/** Korean UI shows the Korean name first; English UI shows the English name first. */
export function placeNames(place: Place, language: string): { primary: string; secondary: string } {
  return language === 'ko'
    ? { primary: place.nameKo, secondary: place.nameEn }
    : { primary: place.nameEn, secondary: place.nameKo }
}

/** "₩12,000–18,000 per person", "Free", or "No price info" (never estimated, F2.12). */
export function priceText(place: Place, t: TFunction, language: string): string {
  const price = place.pricePerPerson
  if (!price) return t('place.noPrice')
  if (price.max === 0) return t('place.free')
  return t('place.perPerson', { price: formatKrwRange(price, language === 'ko' ? 'ko-KR' : 'en-US') })
}
