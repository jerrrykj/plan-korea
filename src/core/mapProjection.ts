// Draws a small map without a map library: lat/lng -> x/y on an SVG canvas (equirectangular,
// with longitude shrunk by cos(latitude) so the country keeps its shape), plus SVG path helpers.
// Pure, no React.

export type LatLngPair = readonly [lat: number, lng: number]

export interface Bounds {
  south: number
  north: number
  west: number
  east: number
}

export interface Point {
  x: number
  y: number
}

export interface Projector {
  width: number
  height: number
  project: (lat: number, lng: number) => Point
}

/** Smallest box around every point of every ring. */
export function boundsOf(rings: ReadonlyArray<ReadonlyArray<LatLngPair>>): Bounds {
  const lats = rings.flatMap((r) => r.map((p) => p[0]))
  const lngs = rings.flatMap((r) => r.map((p) => p[1]))
  if (lats.length === 0) throw new Error('boundsOf: no points')
  return { south: Math.min(...lats), north: Math.max(...lats), west: Math.min(...lngs), east: Math.max(...lngs) }
}

/**
 * Maps the bounds onto a canvas `width` wide with `pad` units of margin on every side.
 * The height follows from the shape of the area, so nothing is stretched.
 */
export function makeProjector(bounds: Bounds, width: number, pad = 0): Projector {
  const k = Math.cos((((bounds.north + bounds.south) / 2) * Math.PI) / 180)
  const spanX = (bounds.east - bounds.west) * k
  const spanY = bounds.north - bounds.south
  if (spanX <= 0 || spanY <= 0) throw new Error('makeProjector: empty bounds')
  const scale = (width - 2 * pad) / spanX
  const height = spanY * scale + 2 * pad
  return {
    width,
    height,
    project: (lat, lng) => ({ x: pad + (lng - bounds.west) * k * scale, y: pad + (bounds.north - lat) * scale }),
  }
}

const r1 = (n: number) => Math.round(n * 10) / 10

/** Closed SVG path ("M … L … Z") for every ring. */
export function ringsToPath(rings: ReadonlyArray<ReadonlyArray<LatLngPair>>, project: Projector['project']): string {
  return rings
    .filter((r) => r.length >= 3)
    .map((ring) => {
      const pts = ring.map(([lat, lng]) => project(lat, lng))
      return 'M' + pts.map((p) => `${r1(p.x)} ${r1(p.y)}`).join('L') + 'Z'
    })
    .join('')
}

/**
 * The same smooth curve cut into one piece per leg: piece i runs from point i to point i + 1
 * (the last piece of a closed loop runs back to point 0). Each piece is its own "M … C …" path,
 * so a marker can travel one leg at a time and finished legs can be drawn differently.
 */
export function smoothSegments(points: readonly Point[], closed = false): string[] {
  if (points.length < 2) return []
  const n = points.length
  const at = (i: number) => (closed ? points[(i + n) % n]! : points[Math.max(0, Math.min(n - 1, i))]!)
  const legs = closed ? n : n - 1
  const out: string[] = []
  for (let i = 0; i < legs; i++) {
    const p0 = at(i - 1)
    const p1 = at(i)
    const p2 = at(i + 1)
    const p3 = at(i + 2)
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 }
    out.push(`M${r1(p1.x)} ${r1(p1.y)}C${r1(c1.x)} ${r1(c1.y)} ${r1(c2.x)} ${r1(c2.y)} ${r1(p2.x)} ${r1(p2.y)}`)
  }
  return out
}

/**
 * A smooth curve through the points in order (Catmull-Rom turned into cubic Béziers),
 * closed back to the first point when `closed` is true: all legs of smoothSegments as one path.
 */
export function smoothPath(points: readonly Point[], closed = false): string {
  const legs = smoothSegments(points, closed)
  if (legs.length === 0) return ''
  const d = legs[0]! + legs.slice(1).map((leg) => leg.slice(leg.indexOf('C'))).join('')
  return closed ? d + 'Z' : d
}
