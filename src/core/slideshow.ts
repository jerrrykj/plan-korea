// Memories slideshow (extra after proposal M12): one photo or video clip per visited place, in
// itinerary order, with the place name in the middle. Pure: which media, in which order, how long,
// and how to fit a picture in the frame. Drawing and recording live in features/memories/slideshow.

export interface SlideMedia {
  id: string
  placeId?: string
  day?: number
  kind?: 'photo' | 'video'
  durationS?: number
  favorite: boolean
  takenAt?: string
  addedAt: string
}

export interface SlideStop {
  placeId: string
  day: number
  order: number
  status: string
}

export interface Slide {
  placeId: string
  day: number
  mediaId: string
  kind: 'photo' | 'video'
  /** Seconds this slide stays on screen. */
  seconds: number
}

export const PHOTO_SECONDS = 3
export const MAX_CLIP_SECONDS = 5
export const TITLE_SECONDS = 2.5

const timeOf = (m: SlideMedia) => m.takenAt ?? m.addedAt

/** The one media for a place: a favourite first, then the earliest taken. */
export function bestMedia<M extends SlideMedia>(media: readonly M[]): M | undefined {
  return [...media].sort((a, b) => Number(b.favorite) - Number(a.favorite) || timeOf(a).localeCompare(timeOf(b)))[0]
}

/** Seconds on screen: photos 3 s, clips their length up to 5 s (1 s at least). */
export function slideSeconds(m: Pick<SlideMedia, 'kind' | 'durationS'>): number {
  if (m.kind !== 'video') return PHOTO_SECONDS
  return Math.min(MAX_CLIP_SECONDS, Math.max(1, m.durationS ?? MAX_CLIP_SECONDS))
}

/**
 * Slides for the whole trip (day undefined) or one day: places in itinerary order (day, then order;
 * skipped or replaced stops left out), then places that only have photos, by photo time.
 * Places without any photo or clip are left out; each place appears once.
 */
export function buildSlides(stops: readonly SlideStop[], media: readonly SlideMedia[], day?: number): Slide[] {
  const inScope = (d: number | undefined) => day === undefined || d === day
  const byPlace = new Map<string, SlideMedia[]>()
  for (const m of media) {
    if (!m.placeId || !inScope(m.day)) continue
    byPlace.set(m.placeId, [...(byPlace.get(m.placeId) ?? []), m])
  }
  const planned = [...stops]
    .filter((s) => s.status !== 'SKIPPED' && s.status !== 'REPLACED' && inScope(s.day))
    .sort((a, b) => a.day - b.day || a.order - b.order)
  const order = [...new Set(planned.map((s) => s.placeId))].filter((id) => byPlace.has(id))
  const dropped = new Set(stops.filter((s) => s.status === 'SKIPPED' || s.status === 'REPLACED').map((s) => s.placeId))
  const extra = [...byPlace.keys()]
    .filter((id) => !order.includes(id) && !dropped.has(id))
    .sort((a, b) => timeOf(bestMedia(byPlace.get(a)!)!).localeCompare(timeOf(bestMedia(byPlace.get(b)!)!)))
  const dayOf = new Map(planned.map((s) => [s.placeId, s.day]))
  return [...order, ...extra].map((placeId) => {
    const m = bestMedia(byPlace.get(placeId)!)!
    const kind = m.kind === 'video' ? 'video' : 'photo'
    return { placeId, day: dayOf.get(placeId) ?? m.day ?? 1, mediaId: m.id, kind, seconds: slideSeconds(m) }
  })
}

/** Total length: a title card, then every slide. */
export function totalSeconds(slides: readonly Pick<Slide, 'seconds'>[]): number {
  return slides.length === 0 ? 0 : TITLE_SECONDS + slides.reduce((sum, s) => sum + s.seconds, 0)
}

/** Where the show is at time t: the title card (index -1), a slide with its progress 0..1, or the end. */
export function positionAt(slides: readonly Pick<Slide, 'seconds'>[], t: number): { index: number; progress: number; done: boolean } {
  if (t < TITLE_SECONDS) return { index: -1, progress: Math.max(0, t) / TITLE_SECONDS, done: false }
  let start = TITLE_SECONDS
  for (const [index, s] of slides.entries()) {
    if (t < start + s.seconds) return { index, progress: (t - start) / s.seconds, done: false }
    start += s.seconds
  }
  return { index: slides.length - 1, progress: 1, done: true }
}

/** Source rectangle that fills the frame without stretching ("cover"), zoomed in by `zoom` (>= 1). */
export function coverCrop(srcW: number, srcH: number, dstW: number, dstH: number, zoom = 1) {
  const scale = Math.max(dstW / srcW, dstH / srcH) * zoom
  const w = dstW / scale
  const h = dstH / scale
  return { sx: (srcW - w) / 2, sy: (srcH - h) / 2, sw: w, sh: h }
}
