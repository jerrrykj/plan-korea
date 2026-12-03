// Opened from a share link (#/share?d=...): preview the trip, then import it (F10.3).
// Nothing is saved until the user taps Import; broken or unknown data is rejected with a message.
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Card } from '../../components/Card'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../components/formStyles'
import { PageHeader } from '../../components/PageHeader'
import { formatDateRange } from '../../core/dates'
import { tripLength } from '../../core/tripProgress'
import { copyOfTrip, decodeTrip } from '../../data/shareTrip'
import type { Trip } from '../../data/tripSchema'
import { newId, useTripStore } from '../../store/tripStore'

export default function ReceiveSharePage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const code = params.get('d') ?? ''
  const result = useMemo(() => decodeTrip(code), [code])
  const { trips, importTrip } = useTripStore()
  const locale = i18n.language === 'ko' ? 'ko-KR' : 'en-US'

  const save = (trip: Trip) => {
    importTrip(trip)
    navigate('/plan', { replace: true })
  }

  return (
    <>
      <PageHeader title={t('share.receiveTitle')} />
      <div className="space-y-4 px-4 pb-6">
        {!result.ok ? (
          <Card className="space-y-3">
            <p role="alert" className="text-red-700">
              {t(`share.errors.${result.error}`)}
            </p>
            <Link to="/" className={`${SECONDARY_BUTTON} w-full`}>
              {t('share.goHome')}
            </Link>
          </Card>
        ) : (
          <Card className="space-y-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{result.trip.name}</h2>
              <p className="text-sm text-slate-600">
                {result.trip.city} · {formatDateRange(result.trip.startDate, result.trip.endDate, locale)} ·{' '}
                {t('trip.days', { count: tripLength(result.trip.startDate, result.trip.endDate) })}
              </p>
            </div>
            <p className="text-sm text-slate-700">{result.trip.travelers.map((tr) => tr.name).join(', ')}</p>
            <p className="text-sm text-slate-700">
              {t('share.contents', { stops: result.trip.stops?.length ?? 0, expenses: result.trip.expenses?.length ?? 0 })}
            </p>
            {trips[result.trip.id] ? (
              <>
                <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{t('share.alreadyHave')}</p>
                <div className="grid gap-2">
                  <button type="button" className={PRIMARY_BUTTON} onClick={() => save(result.trip)}>
                    {t('share.replace')}
                  </button>
                  <button type="button" className={SECONDARY_BUTTON} onClick={() => save(copyOfTrip(result.trip, newId()))}>
                    {t('share.keepBoth')}
                  </button>
                </div>
              </>
            ) : (
              <button type="button" className={`${PRIMARY_BUTTON} w-full`} onClick={() => save(result.trip)}>
                {t('share.import')}
              </button>
            )}
            <Link to="/" className={`${SECONDARY_BUTTON} w-full`}>
              {t('common.cancel')}
            </Link>
          </Card>
        )}
      </div>
    </>
  )
}
