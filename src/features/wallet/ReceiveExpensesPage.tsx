// Opened from a "Send my expenses" link (#/expenses?d=...) on the treasurer's phone: preview, then merge.
// The code is checked with zod (src/data/expenseSync.ts); merging skips duplicates by expense id,
// takes newer edits and rejects people this trip does not know (src/core/mergeExpenses.ts).
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '../../components/Card'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../components/formStyles'
import { PageHeader } from '../../components/PageHeader'
import { mergeExpenses, type MergeResult } from '../../core/mergeExpenses'
import { formatKrw } from '../../core/money'
import { decodeExpenses, groupKeyOf } from '../../data/expenseSync'
import { useTripStore } from '../../store/tripStore'

export default function ReceiveExpensesPage() {
  const { t, i18n } = useTranslation()
  const [params] = useSearchParams()
  const code = params.get('d') ?? ''
  const received = useMemo(() => decodeExpenses(code), [code])
  const { trips, setExpenses, setActiveTrip } = useTripStore()
  const [done, setDone] = useState<Omit<MergeResult, 'expenses'> | null>(null)
  const trip = received.ok ? Object.values(trips).find((tr) => groupKeyOf(tr) === received.groupKey) : undefined

  const merge = () => {
    if (!received.ok || !trip) return
    const { expenses, ...counts } = mergeExpenses(trip.expenses ?? [], received.expenses, received.senderTravelers, trip.travelers)
    setExpenses(trip.id, expenses)
    setActiveTrip(trip.id)
    setDone(counts)
  }

  const problem = !received.ok ? t(`share.errors.${received.error}`) : !trip ? t('sync.noTrip') : null
  const total = received.ok ? received.expenses.reduce((sum, e) => sum + e.amount, 0) : 0

  return (
    <>
      <PageHeader title={t('sync.receiveTitle')} subtitle={trip?.name} />
      <div className="space-y-4 px-4 pb-6">
        <Card className="space-y-3">
          {problem || !received.ok ? (
            <p role="alert" className="text-red-700">{problem}</p>
          ) : done ? (
            <div role="status" className="space-y-1">
              <p className="text-lg font-bold text-slate-900">{t('sync.added', { count: done.added })}</p>
              {done.updated > 0 && <p className="text-sm text-slate-700">{t('sync.updated', { count: done.updated })}</p>}
              {done.duplicates > 0 && <p className="text-sm text-slate-700">{t('sync.duplicates', { count: done.duplicates })}</p>}
              {done.keptLocal > 0 && <p className="text-sm text-slate-700">{t('sync.keptLocal', { count: done.keptLocal })}</p>}
              {done.rejected.length > 0 && (
                <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{t('sync.rejected', { count: done.rejected.length })}</p>
              )}
            </div>
          ) : (
            <>
              <p className="text-slate-800">
                {t('sync.preview', { count: received.expenses.length, name: received.senderName })}
              </p>
              {received.expenses.length > 0 && <p className="text-sm text-slate-600">{t('sync.previewTotal', { amount: formatKrw(total, i18n.language === 'ko' ? 'ko-KR' : 'en-US') })}</p>}
              <button type="button" className={`${PRIMARY_BUTTON} w-full`} disabled={received.expenses.length === 0} onClick={merge}>
                {t('sync.merge')}
              </button>
            </>
          )}
          <Link to={done ? '/wallet' : '/'} className={`${SECONDARY_BUTTON} w-full`}>
            {done ? t('sync.openWallet') : t('common.cancel')}
          </Link>
        </Card>
      </div>
    </>
  )
}
