// Live photo of a place from Wikipedia (English first, then Korean). Cached for the page session;
// a place without a matching article simply has no photo. Only the place name is sent to Wikipedia.
import { useEffect, useRef, useState } from 'react'
import { pickWikiPhoto, wikiSearchUrl, type PlacePhoto } from '../../core/placePhoto'

/** What to look up: a place, or a city (wider radius). */
export interface PhotoQuery {
  id: string
  nameEn: string
  nameKo: string
  lat: number
  lng: number
  radiusM?: number
}

const cache = new Map<string, Promise<PlacePhoto | null>>()

async function search(name: string, lang: 'en' | 'ko', place: PhotoQuery): Promise<PlacePhoto | null> {
  const response = await fetch(wikiSearchUrl(name, lang))
  if (!response.ok) return null
  return pickWikiPhoto(await response.json(), place, place.radiusM)
}

function loadPhoto(place: PhotoQuery): Promise<PlacePhoto | null> {
  let hit = cache.get(place.id)
  if (!hit) {
    hit = search(place.nameEn, 'en', place)
      .then((photo) => photo ?? search(place.nameKo, 'ko', place))
      .catch(() => null)
    cache.set(place.id, hit)
  }
  return hit
}

export function usePlacePhoto(place: PhotoQuery | undefined): PlacePhoto | null {
  // Keyed by place id, so a card that switches place never shows the previous photo.
  const [loaded, setLoaded] = useState<{ id: string; photo: PlacePhoto | null } | null>(null)
  // Callers may pass a new object each render: look it up by id only.
  const latest = useRef(place)
  useEffect(() => {
    latest.current = place
  })
  const id = place?.id
  useEffect(() => {
    const query = latest.current
    if (!id || !query || (typeof navigator !== 'undefined' && !navigator.onLine)) return
    let alive = true
    void loadPhoto(query).then((photo) => alive && setLoaded({ id, photo }))
    return () => {
      alive = false
    }
  }, [id])
  return place && loaded?.id === place.id ? loaded.photo : null
}
