// Share the active trip (F10.3): QR code + link; a trip file when the link is too long for a QR code.
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router-dom'
import { BackHeader } from '../../components/BackHeader'
import { Card } from '../../components/Card'
import { SECONDARY_BUTTON } from '../../components/formStyles'
import { ShareCodeCard } from '../../components/ShareCodeCard'
import { seoulDate } from '../../core/dates'
import { backupFileName, buildBackup } from '../../data/backup'
import { encodeTrip, shareUrl, shareableTrip } from '../../data/shareTrip'
import { useActiveTrip } from '../../store/tripStore'
import { downloadJson } from '../settings/fileTransfer'

export default function ShareTripPage() {
  const { t } = useTranslation()
  const trip = useActiveTrip()
  const url = useMemo(() => (trip ? shareUrl(window.location.href, encodeTrip(trip)) : ''), [trip])

  if (!trip) return <Navigate to="/plan" replace />

  const shareFile = () => {
    const shared = shareableTrip(trip)
    downloadJson(backupFileName(seoulDate(new Date())), buildBackup({ trips: { [shared.id]: shared }, activeTripId: shared.id }, new Date()))
  }

  return (
    <>
      <BackHeader title={t('share.title')} subtitle={trip.name} to="/plan" />
      <div className="space-y-4 px-4 pb-6">
        <ShareCodeCard url={url} title={trip.name} qrAlt={t('share.qrAlt', { name: trip.name })} help={t('share.scanHelp')} tooLong={t('share.tooLong')}>
          <button type="button" className={SECONDARY_BUTTON} onClick={shareFile}>
            {t('share.downloadFile')}
          </button>
        </ShareCodeCard>
        <Card className="space-y-1 text-sm text-slate-600">
          <p>{t('share.included')}</p>
          <p>{t('share.private')}</p>
          <p>{t('share.fileHelp')}</p>
        </Card>
      </div>
    </>
  )
}
