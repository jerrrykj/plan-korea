// Place photos from Wikipedia (free licences, no key): build the search URL and pick a matching page.
// A page only counts when its coordinates are close to the place, so a station or a namesake elsewhere
// never shows up as the photo. Pure, no React, no network.
import { haversineMeters, type LatLng } from './geo'

export const PHOTO_MATCH_RADIUS_M = 1500
export const PHOTO_WIDTH = 640

export type WikiLang = 'en' | 'ko'

export interface PlacePhoto {
  src: string
  width: number
  height: number
  /** Wikipedia article the photo comes from (credit link). */
  pageUrl: string
  title: string
}

/** Wikipedia search returning the first pages with a thumbnail and their coordinates. CORS-enabled (origin=*). */
export function wikiSearchUrl(name: string, lang: WikiLang): string {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrsearch: name,
    gsrlimit: '5',
    prop: 'pageimages|coordinates|info',
    inprop: 'url',
    piprop: 'thumbnail',
    pithumbsize: String(PHOTO_WIDTH),
  })
  return `https://${lang}.wikipedia.org/w/api.php?${params.toString()}`
}

interface WikiPage {
  index?: number
  title?: string
  fullurl?: string
  thumbnail?: { source: string; width: number; height: number }
  coordinates?: { lat: number; lon: number }[]
}

/** The best search hit that has a photo and lies within `radiusM` of the place (a city needs a wider radius), or null. */
export function pickWikiPhoto(response: unknown, place: LatLng, radiusM = PHOTO_MATCH_RADIUS_M): PlacePhoto | null {
  const pages = (response as { query?: { pages?: Record<string, WikiPage> } } | null)?.query?.pages
  if (!pages) return null
  const hits = Object.values(pages)
    .filter((p) => p.thumbnail && p.fullurl && p.coordinates?.[0])
    .filter((p) => haversineMeters(place, { lat: p.coordinates![0]!.lat, lng: p.coordinates![0]!.lon }) <= radiusM)
    .sort((a, b) => (a.index ?? 99) - (b.index ?? 99))
  const best = hits[0]
  if (!best) return null
  return { src: best.thumbnail!.source, width: best.thumbnail!.width, height: best.thumbnail!.height, pageUrl: best.fullurl!, title: best.title ?? '' }
}
