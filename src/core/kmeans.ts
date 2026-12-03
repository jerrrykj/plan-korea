// Day assignment by k-means on coordinates (proposal F4.2), with a cap on stops per cluster.
// Deterministic: centroids start with farthest-first seeding, so the same input gives the same plan.
import { haversineMeters, type LatLng } from './geo'

export const DEFAULT_MAX_PER_DAY = 6
const MAX_ITERATIONS = 50

function mean(points: readonly LatLng[]): LatLng {
  const sum = points.reduce((s, p) => ({ lat: s.lat + p.lat, lng: s.lng + p.lng }), { lat: 0, lng: 0 })
  return { lat: sum.lat / points.length, lng: sum.lng / points.length }
}

function nearest(point: LatLng, centroids: readonly LatLng[]): number {
  let best = 0
  for (let c = 1; c < centroids.length; c++) {
    if (haversineMeters(point, centroids[c]!) < haversineMeters(point, centroids[best]!)) best = c
  }
  return best
}

/** First centroid = point farthest from the overall mean; each next one = point farthest from all chosen. */
function seed(points: readonly LatLng[], k: number): LatLng[] {
  const center = mean(points)
  const farthestFrom = (dist: (p: LatLng) => number) =>
    points.reduce((best, p) => (dist(p) > dist(best) ? p : best), points[0]!)
  const centroids = [farthestFrom((p) => haversineMeters(p, center))]
  while (centroids.length < k) {
    centroids.push(farthestFrom((p) => Math.min(...centroids.map((c) => haversineMeters(p, c)))))
  }
  return centroids
}

/** Moves points out of over-full clusters into the closest cluster that still has room. */
function rebalance(points: readonly LatLng[], labels: number[], centroids: readonly LatLng[], cap: number) {
  const sizes = centroids.map((_, c) => labels.filter((l) => l === c).length)
  for (;;) {
    const over = sizes.findIndex((s) => s > cap)
    if (over === -1) return
    // Cheapest move: the point whose distance grows least when it changes cluster.
    let move: { point: number; to: number; extra: number } | null = null
    points.forEach((p, i) => {
      if (labels[i] !== over) return
      centroids.forEach((c, to) => {
        if (sizes[to]! >= cap) return
        const extra = haversineMeters(p, c) - haversineMeters(p, centroids[over]!)
        if (!move || extra < move.extra) move = { point: i, to, extra }
      })
    })
    if (!move) return
    const { point, to } = move
    labels[point] = to
    sizes[over]! -= 1
    sizes[to]! += 1
  }
}

/**
 * Cluster label (0..k-1) for each point. With k >= points, every point gets its own cluster.
 * The cap is raised to ceil(n / k) when the points cannot fit otherwise.
 */
export function kMeans(points: readonly LatLng[], k: number, maxPerCluster: number = DEFAULT_MAX_PER_DAY): number[] {
  if (points.length === 0 || k <= 0) return points.map(() => 0)
  if (k >= points.length) return points.map((_, i) => i)

  let centroids = seed(points, k)
  let labels = points.map((p) => nearest(p, centroids))
  for (let iter = 0; iter < MAX_ITERATIONS; iter++) {
    centroids = centroids.map((c, ci) => {
      const members = points.filter((_, i) => labels[i] === ci)
      return members.length > 0 ? mean(members) : c
    })
    const next = points.map((p) => nearest(p, centroids))
    if (next.every((l, i) => l === labels[i])) break
    labels = next
  }

  rebalance(points, labels, centroids, Math.max(maxPerCluster, Math.ceil(points.length / k)))
  return labels
}
