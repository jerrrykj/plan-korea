// A link shown as a QR code (when short enough) with Copy / Send buttons.
// Used by trip sharing (F10.3) and expense sync (Join trip, Send my expenses).
import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import QRCode from 'qrcode'
import { Card } from './Card'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from './formStyles'
import { MAX_QR_URL_LENGTH } from '../data/shareTrip'
import { useCopyText } from '../hooks/useCopyText'

interface ShareCodeCardProps {
  url: string
  /** Title for the system share sheet. */
  title: string
  qrAlt: string
  help: string
  /** Shown instead of the QR code when the link is too long for one. */
  tooLong: string
  /** Extra buttons under Copy / Send. */
  children?: ReactNode
}

export function ShareCodeCard({ url, title, qrAlt, help, tooLong, children }: ShareCodeCardProps) {
  const { t } = useTranslation()
  const fitsQr = url.length > 0 && url.length <= MAX_QR_URL_LENGTH
  const [qr, setQr] = useState<{ url: string; image: string } | null>(null)
  const { state: copyState, copy } = useCopyText()
  const canShare = typeof navigator.share === 'function'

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

  return (
    <Card className="space-y-3 text-center">
      {fitsQr ? (
        qr?.url === url ? (
          <img src={qr.image} alt={qrAlt} className="mx-auto w-60 max-w-full" />
        ) : (
          <div className="mx-auto h-60 w-60 animate-pulse rounded-xl bg-slate-100" />
        )
      ) : (
        <p className="rounded-xl bg-amber-50 p-3 text-left text-sm text-amber-900">{tooLong}</p>
      )}
      <p className="text-sm text-slate-600">{help}</p>
      <div className="grid gap-2">
        <button type="button" className={PRIMARY_BUTTON} onClick={() => copy(url)}>
          {copyState === 'copied' ? t('share.copied') : copyState === 'failed' ? t('share.copyFailed') : t('share.copyLink')}
        </button>
        {canShare && (
          <button type="button" className={SECONDARY_BUTTON} onClick={() => void navigator.share({ title, url }).catch(() => {})}>
            {t('share.sendLink')}
          </button>
        )}
        {children}
      </div>
    </Card>
  )
}
