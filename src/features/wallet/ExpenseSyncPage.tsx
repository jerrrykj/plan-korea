// Expense sync between phones, no server and no account (Wallet → "Share expenses between phones"):
// 1. the organizer shows a Join code, members open it and get the trip with an empty wallet;
// 2. each phone picks "I am <name>";
// 3. members send their new expenses as a code; the treasurer's phone opens it and merges (ReceiveExpensesPage).
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router-dom'
import { BackHeader } from '../../components/BackHeader'
import { Card } from '../../components/Card'
import { Chip } from '../../components/Chip'
import { SECONDARY_BUTTON } from '../../components/formStyles'
import { ShareCodeCard } from '../../components/ShareCodeCard'
import { joinUrl } from '../../data/expenseSync'
import { useActiveTrip, useTripStore } from '../../store/tripStore'
import { SendExpensesCard } from './SendExpensesCard'

export default function ExpenseSyncPage() {
  const { t } = useTranslation()
  const trip = useActiveTrip()
  const updateSync = useTripStore((s) => s.updateSync)
  const [showJoin, setShowJoin] = useState(false)
  const url = useMemo(() => (trip && showJoin ? joinUrl(window.location.href, trip) : ''), [trip, showJoin])

  if (!trip) return <Navigate to="/wallet" replace />
  const meId = trip.sync?.meId

  return (
    <>
      <BackHeader title={t('sync.title')} subtitle={trip.name} to="/wallet" />
      <div className="space-y-4 px-4 pb-6">
        <p className="text-sm text-slate-600">{t('sync.intro')}</p>

        <Card className="space-y-2">
          <h2 className="font-semibold text-slate-900">{t('sync.whoTitle')}</h2>
          <p className="text-sm text-slate-600">{t('sync.whoHelp')}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t('sync.whoTitle')}>
            {trip.travelers.map((tr) => (
              <Chip key={tr.id} active={tr.id === meId} onClick={() => updateSync(trip.id, { meId: tr.id })}>
                {t('sync.iAm', { name: tr.name })}
              </Chip>
            ))}
          </div>
        </Card>

        <Card className="space-y-2">
          <h2 className="font-semibold text-slate-900">{t('sync.joinTitle')}</h2>
          <p className="text-sm text-slate-600">{t('sync.joinHelp')}</p>
          <button type="button" className={`${SECONDARY_BUTTON} w-full`} aria-expanded={showJoin} onClick={() => setShowJoin((v) => !v)}>
            {showJoin ? t('sync.hideCode') : t('sync.showJoin')}
          </button>
        </Card>
        {showJoin && (
          <ShareCodeCard url={url} title={trip.name} qrAlt={t('sync.joinQrAlt', { name: trip.name })} help={t('sync.joinScan')} tooLong={t('sync.joinTooLong')} />
        )}

        <SendExpensesCard trip={trip} />

        <Card className="space-y-1 text-sm text-slate-600">
          <p>{t('sync.receiveHelp')}</p>
          <p>{t('sync.limits')}</p>
        </Card>
      </div>
    </>
  )
}
