// Helpers for public place data (Tier B). Pure functions, no React.
import { haversineMeters, type LatLng } from './geo.ts'

/** Lowercase letters, digits and Hangul only, so "Jinjin (진진)" and "jinjin" compare equal. */
export const normalizeName = (name: string): string => name.toLowerCase().replace(/[^a-z0-9가-힣]/g, '')

interface Named extends LatLng {
  nameEn: string
  nameKo: string
}

function sameName(a: Named, b: Named): boolean {
  const as = [normalizeName(a.nameEn), normalizeName(a.nameKo)].filter(Boolean)
  const bs = [normalizeName(b.nameEn), normalizeName(b.nameKo)].filter(Boolean)
  return as.some((x) => bs.some((y) => x.includes(y) || y.includes(x)))
}

/** Exactly the same name in either language ("Gyeongbokgung Palace" = "Gyeongbokgung Palace"). */
function exactName(a: Named, b: Named): boolean {
  const as = [normalizeName(a.nameEn), normalizeName(a.nameKo)].filter(Boolean)
  const bs = new Set([normalizeName(b.nameEn), normalizeName(b.nameKo)].filter(Boolean))
  return as.some((x) => bs.has(x))
}

/**
 * Public places without the ones that duplicate a curated place (proposal 5.7): a similar name within
 * `radiusM`, or exactly the same name within `sameNameM`. The second rule catches big sights such as
 * palaces and markets, whose two sources put the pin at different gates (Gyeongbokgung: about 400 m apart).
 * The curated place wins because it has more attributes.
 */
export function dropDuplicates<T extends Named>(
  publicPlaces: readonly T[],
  curated: readonly Named[],
  radiusM = 50,
  sameNameM = 1000,
): T[] {
  return publicPlaces.filter(
    (p) =>
      !curated.some((c) => {
        const d = haversineMeters(p, c)
        return (d <= radiusM && sameName(p, c)) || (d <= sameNameM && exactName(p, c))
      }),
  )
}

interface DestinationLike {
  slug: string
  center: LatLng
}

/**
 * Destination of a trip: the one whose name matches the trip's city (any language, e.g. "Busan", "부산"),
 * else the one nearest the hotel (within `maxKm`), else null. `names` maps slug -> known names.
 */
export function pickDestination(
  trip: { city?: string; hotel?: LatLng } | null,
  destinations: readonly DestinationLike[],
  names: Readonly<Record<string, readonly string[]>>,
  maxKm = 60,
): string | null {
  if (!trip) return null
  const city = normalizeName(trip.city ?? '')
  if (city) {
    const byName = destinations.find((d) => (names[d.slug] ?? []).some((n) => city.includes(normalizeName(n))))
    if (byName) return byName.slug
  }
  if (!trip.hotel) return null
  let best: { slug: string; d: number } | null = null
  for (const d of destinations) {
    const dist = haversineMeters(trip.hotel, d.center)
    if (!best || dist < best.d) best = { slug: d.slug, d: dist }
  }
  return best && best.d <= maxKm * 1000 ? best.slug : null
}
