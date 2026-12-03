// "Send my expenses": a code with the expenses changed since the last send (or all of them again).
// Making the code moves "last sent" forward; dedupe on the receiving phone makes sending twice harmless.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '../../components/Card'
import { PRIMARY_BUTTON } from '../../components/formStyles'
import { ShareCodeCard } from '../../components/ShareCodeCard'
import { unsentExpenses } from '../../core/mergeExpenses'
import { encodeExpenses, expensesUrl } from '../../data/expenseSync'
import type { Trip } from '../../data/tripSchema'
import { useTripStore } from '../../store/tripStore'

export function SendExpensesCard({ trip }: { trip: Trip }) {
  const { t } = useTranslation()
  const updateSync = useTripStore((s) => s.updateSync)
  const [sent, setSent] = useState<{ url: string; count: number } | null>(null)
  const expenses = trip.expenses ?? []
  const fresh = unsentExpenses(expenses, trip.sync?.lastSentAt)
  const me = trip.travelers.find((tr) => tr.id === trip.sync?.meId)

  const makeCode = (all: boolean) => {
    const list = unsentExpenses(expenses, trip.sync?.lastSentAt, all)
    setSent({ url: expensesUrl(window.location.href, encodeExpenses(trip, list)), count: list.length })
    updateSync(trip.id, { lastSentAt: new Date().toISOString() })
  }

  return (
    <>
      <Card className="space-y-2">
        <h2 className="font-semibold text-slate-900">{t('sync.sendTitle')}</h2>
        {!me ? (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{t('sync.pickMeFirst')}</p>
        ) : (
          <>
            <p className="text-sm text-slate-600">{t('sync.newCount', { count: fresh.length })}</p>
            <button type="button" className={`${PRIMARY_BUTTON} w-full`} disabled={fresh.length === 0} onClick={() => makeCode(false)}>
              {t('sync.sendNew', { count: fresh.length })}
            </button>
            {trip.sync?.lastSentAt && expenses.length > 0 && (
              <button type="button" className="w-full text-sm font-medium text-accent underline" onClick={() => makeCode(true)}>
                {t('sync.sendAll', { count: expenses.length })}
              </button>
            )}
          </>
        )}
      </Card>
      {sent && me && (
        <ShareCodeCard
          url={sent.url}
          title={t('sync.sendShareTitle', { name: me.name })}
          qrAlt={t('sync.sendQrAlt', { count: sent.count })}
          help={t('sync.sendScan', { count: sent.count })}
          tooLong={t('sync.sendTooLong')}
        />
      )}
    </>
  )
}
