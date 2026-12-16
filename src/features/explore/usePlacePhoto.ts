// Live photo of a place from Wikipedia (English first, then Korean). Cached for the page session;
// a place without a matching article simply has no photo. Only the place name is sent to Wikipedia.
import { useEffect, useState } from 'react'
import { pickWikiPhoto, wikiSearchUrl, type PlacePhoto } from '../../core/placePhoto'
import type { Place } from '../../data/placeSchema'

const cache = new Map<string, Promise<PlacePhoto | null>>()

async function search(name: string, lang: 'en' | 'ko', place: Place): Promise<PlacePhoto | null> {
  const response = await fetch(wikiSearchUrl(name, lang))
  if (!response.ok) return null
  return pickWikiPhoto(await response.json(), place)
}

function loadPhoto(place: Place): Promise<PlacePhoto | null> {
  let hit = cache.get(place.id)
  if (!hit) {
    hit = search(place.nameEn, 'en', place)
      .then((photo) => photo ?? search(place.nameKo, 'ko', place))
      .catch(() => null)
    cache.set(place.id, hit)
  }
  return hit
}

export function usePlacePhoto(place: Place | undefined): PlacePhoto | null {
  // Keyed by place id, so a card that switches place never shows the previous photo.
  const [loaded, setLoaded] = useState<{ id: string; photo: PlacePhoto | null } | null>(null)
  useEffect(() => {
    if (!place || (typeof navigator !== 'undefined' && !navigator.onLine)) return
    let alive = true
    void loadPhoto(place).then((photo) => alive && setLoaded({ id: place.id, photo }))
    return () => {
      alive = false
    }
  }, [place])
  return place && loaded?.id === place.id ? loaded.photo : null
}
