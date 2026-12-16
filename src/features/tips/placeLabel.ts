// Display name for a place id in the tips screens (the id itself when the place is not loaded).
import { placeNames } from '../explore/placeText'
import type { Place } from '../../data/placeSchema'

export function placeLabel(byId: ReadonlyMap<string, Place>, placeId: string, lang: string): string {
  const place = byId.get(placeId)
  return place ? placeNames(place, lang).primary : placeId
}
