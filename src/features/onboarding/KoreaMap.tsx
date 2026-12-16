// First-launch backdrop: a map of Korea drawn from Natural Earth data, a dashed trip route that flows
// between eight places, and a floating photo bubble at each place (Wikimedia Commons photos bundled
// from src/assets/onboarding/, so it works offline too). Colours follow the app's theme in light and dark.
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { KOREA_OUTLINE } from '../../config/koreaOutline'
import { MAP_PLACES, mapPhoto, type BubbleSide } from '../../config/mapPlaces'
import { boundsOf, makeProjector, ringsToPath, smoothPath } from '../../core/mapProjection'
import './koreaMap.css'

const WIDTH = 1000
const PAD = 40

/** Where the bubble sits relative to its pin; the stem gap keeps the pin visible. */
const SIDE_STYLE: Record<BubbleSide, React.CSSProperties> = {
  up: { left: '50%', bottom: 'calc(100% + 0.9rem)', translate: '-50% 0' },
  down: { left: '50%', top: 'calc(100% + 0.9rem)', translate: '-50% 0' },
  left: { right: 'calc(100% + 0.9rem)', top: '50%', translate: '0 -50%' },
  right: { left: 'calc(100% + 0.9rem)', top: '50%', translate: '0 -50%' },
}

export function KoreaMap({ className = '' }: { className?: string }) {
  const { t } = useTranslation()
  const map = useMemo(() => {
    const p = makeProjector(boundsOf(KOREA_OUTLINE), WIDTH, PAD)
    const points = MAP_PLACES.map((pl) => p.project(pl.lat, pl.lng))
    return { width: p.width, height: p.height, land: ringsToPath(KOREA_OUTLINE, p.project), route: smoothPath(points, true), points }
  }, [])

  return (
    <div
      role="img"
      aria-label={t('onboarding.mapLabel')}
      className={`relative ${className}`}
      style={{ aspectRatio: `${map.width} / ${map.height}` }}
    >
      <svg viewBox={`0 0 ${map.width} ${map.height}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <path
          d={map.land}
          className="map-land fill-accent/10 stroke-accent/45 dark:fill-white/5 dark:stroke-white/30"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          id="map-route"
          d={map.route}
          fill="none"
          className="map-route stroke-brand-red/70 dark:stroke-[#ff6b86]/80"
          strokeWidth="3"
          strokeDasharray="10 18"
          strokeLinecap="round"
        />
        <g className="map-traveller">
          <circle r="9" className="fill-sun stroke-white" strokeWidth="3">
            <animateMotion dur="36s" repeatCount="indefinite" rotate="auto">
              <mpath href="#map-route" />
            </animateMotion>
          </circle>
        </g>
        {map.points.map((pt, i) => (
          <g key={MAP_PLACES[i]!.id}>
            <circle cx={pt.x} cy={pt.y} r="9" className="map-pulse fill-jade-bright" style={{ animationDelay: `${i * 0.35}s` }} />
            <circle cx={pt.x} cy={pt.y} r="8" className="fill-jade-bright stroke-white dark:stroke-ink" strokeWidth="3.5" />
          </g>
        ))}
      </svg>

      {MAP_PLACES.map((pl, i) => {
        const pt = map.points[i]!
        return (
          <div key={pl.id} className="absolute h-0 w-0" style={{ left: `${(pt.x / map.width) * 100}%`, top: `${(pt.y / map.height) * 100}%` }}>
            <figure className="absolute m-0 w-max" style={SIDE_STYLE[pl.side]}>
              <img
                src={mapPhoto(pl.id)}
                alt=""
                width={260}
                height={260}
                decoding="async"
                className="map-bubble h-10 w-10 max-w-none rounded-full border-[3px] border-white object-cover shadow-lg sm:h-16 sm:w-16 lg:h-20 lg:w-20"
                style={{ animationDelay: `${0.15 + i * 0.09}s, ${0.8 + i * 0.6}s` }}
              />
              <figcaption className="glass absolute left-1/2 top-full mt-1 hidden -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold text-slate-700 sm:block">
                {t(`onboarding.place.${pl.id}`)}
              </figcaption>
            </figure>
          </div>
        )
      })}
    </div>
  )
}
