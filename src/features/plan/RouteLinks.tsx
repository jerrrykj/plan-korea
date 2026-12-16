// "Route from X": opens Kakao Map or Google Maps with the route between two points
// (hotel -> first stop, stop -> next stop, last stop -> hotel). Links only (src/core/directions.ts).
import { useTranslation } from 'react-i18next'
import { googleDirectionsUrl, kakaoDirectionsUrl, type MapPoint } from '../../core/directions'

const LINK = 'inline-flex min-h-10 items-center rounded-full border border-slate-200 bg-surface/70 px-3 text-xs font-semibold text-slate-700 hover:border-slate-300'

/** `from.name` goes to the map app (Korean name works best); `fromLabel` is what the user reads. */
export function RouteLinks({ from, to, fromLabel }: { from: MapPoint; to: MapPoint; fromLabel: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
      <span>{t('route.from', { place: fromLabel })}</span>
      <a href={kakaoDirectionsUrl(from, to)} target="_blank" rel="noreferrer" className={LINK}>
        {t('route.kakao')}
      </a>
      <a href={googleDirectionsUrl(from, to)} target="_blank" rel="noreferrer" className={LINK}>
        {t('route.google')}
      </a>
    </div>
  )
}
