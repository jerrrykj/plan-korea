// Small map of Korea beside the slideshow: the whole trip route loops round the country through
// all eight places; the leg to the place on screen draws itself while a marker travels along it,
// and the legs already done stay solid. Map outline: Natural Earth (public domain).
import { useLayoutEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { KOREA_OUTLINE } from '../../config/koreaOutline'
import { MAP_PLACES } from '../../config/mapPlaces'
import { boundsOf, makeProjector, ringsToPath, smoothPath, smoothSegments } from '../../core/mapProjection'

const WIDTH = 300
const PAD = 14
const LEG_SECONDS = 1.6
/** Same curve as the strong ease-in-out of the route drawing (cinema.css). */
const LEG_SPLINE = '0.77 0 0.175 1'

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
}

/** The marker: runs once along the leg it is given (SMIL, started by hand on every new leg). */
function Traveller({ leg, at }: { leg: string; at: { x: number; y: number } }) {
  const motion = useRef<SVGAnimateMotionElement>(null)
  const still = prefersReducedMotion()
  useLayoutEffect(() => {
    if (!still) motion.current?.beginElement?.()
  }, [still])
  if (still) return <circle cx={at.x} cy={at.y} r="7" className="fill-sun stroke-white" strokeWidth="2.5" />
  return (
    <circle r="7" className="fill-sun stroke-white" strokeWidth="2.5">
      <animateMotion
        ref={motion}
        begin="indefinite"
        dur={`${LEG_SECONDS}s`}
        fill="freeze"
        path={leg}
        calcMode="spline"
        keyTimes="0;1"
        keyPoints="0;1"
        keySplines={LEG_SPLINE}
      />
    </circle>
  )
}

export function TripMiniMap({ index, className = '' }: { index: number; className?: string }) {
  const { t } = useTranslation()
  const map = useMemo(() => {
    const p = makeProjector(boundsOf(KOREA_OUTLINE), WIDTH, PAD)
    const points = MAP_PLACES.map((pl) => p.project(pl.lat, pl.lng))
    return {
      height: p.height,
      land: ringsToPath(KOREA_OUTLINE, p.project),
      loop: smoothPath(points, true),
      legs: smoothSegments(points, true),
      points,
    }
  }, [])
  const n = map.points.length
  // Leg i runs from place i to place i + 1, so the leg into the place on screen is index - 1.
  const arriving = (index - 1 + n) % n
  const done = index === 0 ? [] : map.legs.slice(0, index - 1)

  return (
    <svg viewBox={`0 0 ${WIDTH} ${map.height}`} className={`overflow-visible ${className}`} role="img" aria-label={t('onboarding.mapLabel')}>
      <path d={map.land} className="fill-white/12 stroke-white/60" strokeWidth="1.5" strokeLinejoin="round" />
      <path d={map.loop} fill="none" className="cinema-flow stroke-white/55" strokeWidth="1.6" strokeDasharray="5 7" strokeLinecap="round" />
      {done.map((leg, i) => (
        <path key={i} d={leg} fill="none" className="stroke-sun" strokeWidth="2.6" strokeLinecap="round" />
      ))}
      <path key={`draw-${index}`} d={map.legs[arriving]} pathLength={1} fill="none" className="cinema-draw stroke-sun" strokeWidth="2.6" strokeLinecap="round" />
      {map.points.map((pt, i) => (
        <g key={MAP_PLACES[i]!.id}>
          {i === index && <circle cx={pt.x} cy={pt.y} r="5" className="cinema-ring fill-jade-bright" />}
          <circle cx={pt.x} cy={pt.y} r={i === index ? 5.5 : 4} className="fill-jade-bright stroke-white" strokeWidth="2" />
        </g>
      ))}
      <Traveller key={index} leg={map.legs[arriving]!} at={map.points[index]!} />
    </svg>
  )
}
