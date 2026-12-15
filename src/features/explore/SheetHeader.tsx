// Top of the Explore sheet: result count, sort order, where distances come from, and the location button.
import { useTranslation } from 'react-i18next'
import type { SortBy } from '../../core/filters'
import type { LocationStatus } from './useDeviceLocation'

interface SheetHeaderProps {
  status: 'idle' | 'loading' | 'ready' | 'error'
  shown: number
  total: number
  sortBy: SortBy
  onSortBy: (s: SortBy) => void
  usingLocation: boolean
  /** Destination name, used when distances are measured from its centre. */
  cityName: string
  locationStatus: LocationStatus
  onRequestLocation: () => void
  onRetry: () => void
}

const SMALL_BUTTON = 'min-h-9 shrink-0 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-accent'

export function SheetHeader(props: SheetHeaderProps) {
  const { status, shown, total, sortBy, onSortBy, usingLocation, cityName, locationStatus, onRequestLocation, onRetry } = props
  const { t } = useTranslation()

  if (status === 'error') {
    return (
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-red-700">{t('explore.loadError')}</p>
        <button type="button" onClick={onRetry} className={SMALL_BUTTON}>
          {t('explore.retry')}
        </button>
      </div>
    )
  }
  if (status !== 'ready') return <p className="text-sm text-slate-500">{t('explore.loading')}</p>

  return (
    <div className="space-y-0.5">
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 truncate font-semibold text-slate-900" aria-live="polite">
          {t('finder.resultCount', { shown, total })}
        </p>
        <button
          type="button"
          onClick={() => onSortBy(sortBy === 'distance' ? 'price' : 'distance')}
          className={SMALL_BUTTON}
          aria-label={t('finder.sortLabel', { sort: t(`finder.sort.${sortBy}`) })}
        >
          ↕ {t(`finder.sort.${sortBy}`)}
        </button>
      </div>
      <div className="flex items-center gap-2 text-xs">
        <p className="min-w-0 truncate text-slate-500">
          {usingLocation ? t('explore.distanceFromYou') : t('explore.distanceFromCityHall', { city: cityName })}
        </p>
        {!usingLocation && (
          <button
            type="button"
            onClick={onRequestLocation}
            disabled={locationStatus === 'locating'}
            className="min-h-8 shrink-0 font-semibold text-accent underline-offset-2 hover:underline disabled:opacity-50"
          >
            {locationStatus === 'locating' ? t('explore.locating') : t('explore.useMyLocation')}
          </button>
        )}
      </div>
      {locationStatus === 'error' && <p className="text-xs text-red-700">{t('explore.locationError')}</p>}
    </div>
  )
}
