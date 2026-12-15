// Helpers for public place data (Tier B). Pure functions, no React.
import { haversineMeters, type LatLng } from './geo.ts'

/** Slug of the region with a center nearest to `point` (a rough guess, good enough to pick a data file). */
export function nearestRegion(point: LatLng, regions: readonly { slug: string; centers: readonly LatLng[] }[]): string | null {
  let best: { slug: string; d: number } | null = null
  for (const r of regions) {
    for (const center of r.centers) {
      const d = haversineMeters(point, center)
      if (!best || d < best.d) best = { slug: r.slug, d }
    }
  }
  return best?.slug ?? null
}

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

/**
 * Public places without the ones that duplicate a curated place (proposal 5.7: same name within `radiusM`).
 * The curated place wins because it has more attributes.
 */
export function dropDuplicates<T extends Named>(publicPlaces: readonly T[], curated: readonly Named[], radiusM = 50): T[] {
  return publicPlaces.filter(
    (p) => !curated.some((c) => haversineMeters(p, c) <= radiusM && sameName(p, c)),
  )
}
