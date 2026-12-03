// Share the active trip (F10.3): QR code + link; a trip file when the link is too long for a QR code.
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router-dom'
import QRCode from 'qrcode'
import { BackHeader } from '../../components/BackHeader'
import { Card } from '../../components/Card'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../components/formStyles'
import { seoulDate } from '../../core/dates'
import { backupFileName, buildBackup } from '../../data/backup'
import { MAX_QR_URL_LENGTH, encodeTrip, shareUrl, shareableTrip } from '../../data/shareTrip'
import { useCopyText } from '../../hooks/useCopyText'
import { useActiveTrip } from '../../store/tripStore'
import { downloadJson } from '../settings/fileTransfer'

export default function ShareTripPage() {
  const { t } = useTranslation()
  const trip = useActiveTrip()
  const url = useMemo(() => (trip ? shareUrl(window.location.href, encodeTrip(trip)) : ''), [trip])
  const fitsQr = url.length > 0 && url.length <= MAX_QR_URL_LENGTH
  const [qr, setQr] = useState<{ url: string; image: string } | null>(null)
  const { state: copyState, copy } = useCopyText()

  useEffect(() => {
    if (!fitsQr) return
    let alive = true
    QRCode.toDataURL(url, { margin: 1, width: 480, errorCorrectionLevel: 'L' }).then(
      (image) => alive && setQr({ url, image }),
      () => alive && setQr(null),
    )
    return () => {
      alive = false
    }
  }, [url, fitsQr])

  if (!trip) return <Navigate to="/plan" replace />

  const shareFile = () => {
    const shared = shareableTrip(trip)
    downloadJson(backupFileName(seoulDate(new Date())), buildBackup({ trips: { [shared.id]: shared }, activeTripId: shared.id }, new Date()))
  }
  const canShare = typeof navigator.share === 'function'

  return (
    <>
      <BackHeader title={t('share.title')} subtitle={trip.name} to="/plan" />
      <div className="space-y-4 px-4 pb-6">
        <Card className="space-y-3 text-center">
          {fitsQr ? (
            qr?.url === url ? (
              <img src={qr.image} alt={t('share.qrAlt', { name: trip.name })} className="mx-auto w-60 max-w-full" />
            ) : (
              <div className="mx-auto h-60 w-60 animate-pulse rounded-xl bg-slate-100" />
            )
          ) : (
            <p className="rounded-xl bg-amber-50 p-3 text-left text-sm text-amber-900">{t('share.tooLong')}</p>
          )}
          <p className="text-sm text-slate-600">{t('share.scanHelp')}</p>
          <div className="grid gap-2">
            <button type="button" className={PRIMARY_BUTTON} onClick={() => copy(url)}>
              {copyState === 'copied' ? t('share.copied') : copyState === 'failed' ? t('share.copyFailed') : t('share.copyLink')}
            </button>
            {canShare && (
              <button type="button" className={SECONDARY_BUTTON} onClick={() => void navigator.share({ title: trip.name, url }).catch(() => {})}>
                {t('share.sendLink')}
              </button>
            )}
            <button type="button" className={SECONDARY_BUTTON} onClick={shareFile}>
              {t('share.downloadFile')}
            </button>
          </div>
        </Card>
        <Card className="space-y-1 text-sm text-slate-600">
          <p>{t('share.included')}</p>
          <p>{t('share.private')}</p>
          <p>{t('share.fileHelp')}</p>
        </Card>
      </div>
    </>
  )
}
