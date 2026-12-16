// Home (proposal 6.2): trip header, countdown, next stop, quick actions. Without a trip: two big buttons.
import { useTranslation } from 'react-i18next'
import { AppLogo } from '../../components/AppLogo'
import { IconButton } from '../../components/IconButton'
import { GearIcon } from '../../components/icons'
import { PageHeader } from '../../components/PageHeader'
import { SETTINGS_PATH } from '../../config/navigation'
import { formatDateRange } from '../../core/dates'
import { useSettingsStore } from '../../store/settingsStore'
import { useActiveTrip } from '../../store/tripStore'
import { CountdownCard } from './CountdownCard'
import { NextStopCard } from './NextStopCard'
import { NoTripActions } from './NoTripActions'
import { AvailableIn } from './AvailableIn'
import { DealsBanner } from './DealsBanner'
import { AppsBanner } from './AppsBanner'
import { isFeatureEnabled } from '../../config/modeFeatures'
import { QuickActionGrid } from './QuickActionGrid'
import { SeasonBanner } from './SeasonBanner'
import { useSeoulToday } from './useSeoulToday'
import { TwoColumn } from '../../components/TwoColumn'
import { cityLine } from './cityLine'

export default function HomePage() {
  const { t, i18n } = useTranslation()
  const mode = useSettingsStore((s) => s.mode)
  const trip = useActiveTrip()
  const today = useSeoulToday()
  const locale = i18n.language === 'ko' ? 'ko-KR' : 'en-US'

  const settingsButton = (
    <IconButton label={t('settings.open')} to={SETTINGS_PATH}>
      <GearIcon />
    </IconButton>
  )

  if (!trip) {
    return (
      <>
        <PageHeader title={t('app.name')} subtitle={t('app.tagline')} left={<AppLogo className="h-11 w-11" />} right={settingsButton} />
        <div className="px-4">
          <NoTripActions />
          <div className="mt-5 space-y-5">
            <SeasonBanner />
            <AppsBanner />
          </div>
          <AvailableIn />
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title={trip.name}
        subtitle={`${cityLine(trip.city)} · ${formatDateRange(trip.startDate, trip.endDate, locale)}`}
        left={<AppLogo className="h-11 w-11 shrink-0" title={t('app.name')} />}
        right={settingsButton}
      />
      <div className="px-4">
        <TwoColumn
          className="stagger space-y-5"
          parts={[
            { key: 'countdown', node: <CountdownCard trip={trip} today={today} /> },
            { key: 'next', node: <NextStopCard trip={trip} today={today} /> },
            { key: 'season', node: <SeasonBanner /> },
            mode && { key: 'quick', node: <QuickActionGrid mode={mode} />, side: true },
            mode && isFeatureEnabled(mode, 'deals') && { key: 'deals', node: <DealsBanner />, side: true },
            { key: 'apps', node: <AppsBanner />, side: true },
            { key: 'available', node: <AvailableIn />, side: true },
          ]}
        />
      </div>
    </>
  )
}
