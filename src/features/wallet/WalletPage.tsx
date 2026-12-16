// Wallet tab (proposal M6, 6.2): budget bars, balances and Settle up, expense list, add/edit form.
// All money math lives in src/core/settlement.ts and src/core/expenseForm.ts.
import { lazy, Suspense, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '../../components/Card'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../components/formStyles'
import { TwoColumn } from '../../components/TwoColumn'
import { PageHeader } from '../../components/PageHeader'
import { isPlanned } from '../../core/itinerary'
import type { Expense } from '../../data/tripSchema'
import { usePlacesStore } from '../../store/placesStore'
import { newId, useActiveTrip, useTripStore } from '../../store/tripStore'
import { useSeoulToday } from '../home/useSeoulToday'
import { BudgetCard } from './BudgetCard'
import { ExpenseForm } from './ExpenseForm'
import { ExpenseList } from './ExpenseList'
import { SettleUpCard } from './SettleUpCard'
import { PlusIcon } from '../../components/icons'

// The chart library is large, so the charts are downloaded only when the Wallet list is shown.
const WalletInsights = lazy(() => import('../insights/WalletInsights'))

type View = { kind: 'list' } | { kind: 'form'; expense: Expense | null }

export default function WalletPage() {
  const { t, i18n } = useTranslation()
  const trip = useActiveTrip()
  const { saveExpense, deleteExpense } = useTripStore()
  const { places, load } = usePlacesStore()
  const today = useSeoulToday()
  // "?add=1" (Home quick action "Add expense") opens the form directly.
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState<View>(() => (params.get('add') ? { kind: 'form', expense: null } : { kind: 'list' }))

  useEffect(() => {
    void load()
  }, [load])

  if (!trip) {
    return (
      <>
        <PageHeader title={t('nav.wallet')} />
        <div className="px-4">
          <Card className="space-y-3 text-center">
            <p className="text-slate-700">{t('plan.noTrip')}</p>
            <Link to="/plan/new" className={`${PRIMARY_BUTTON} w-full`}>
              {t('home.createTrip')}
            </Link>
          </Card>
        </div>
      </>
    )
  }

  const nameOf = (id: string) => {
    const p = places.find((x) => x.id === id)
    return p ? (i18n.language === 'ko' ? p.nameKo : p.nameEn) : null
  }
  // Places of the trip (planned or visited) can be linked to an expense.
  const stops = trip.stops ?? []
  const placeOptions = [...new Set(stops.map((s) => s.placeId))]
    .filter((id) => isPlanned(stops, id))
    .flatMap((id) => {
      const name = nameOf(id)
      return name ? [{ id, name }] : []
    })
  const defaultDate = today < trip.startDate ? trip.startDate : today > trip.endDate ? trip.endDate : today
  const backToList = () => {
    setView({ kind: 'list' })
    if (params.has('add')) setParams({}, { replace: true })
  }

  return (
    <>
      <PageHeader title={t('nav.wallet')} subtitle={trip.name} />
      <div className="space-y-4 px-4 pb-6">
        {view.kind === 'form' ? (
          <div className="lg:mx-auto lg:max-w-2xl">
          <ExpenseForm
            key={view.expense?.id ?? 'new'}
            trip={trip}
            expense={view.expense}
            defaultDate={defaultDate}
            places={placeOptions}
            newId={newId}
            onSave={(e) => {
              saveExpense(trip.id, e)
              backToList()
            }}
            onDelete={(id) => {
              deleteExpense(trip.id, id)
              backToList()
            }}
            onCancel={backToList}
          />
          </div>
        ) : (
          <TwoColumn
            className="space-y-4"
            parts={[
              {
                key: 'add',
                node: (
                  <button type="button" className={`${PRIMARY_BUTTON} w-full`} onClick={() => setView({ kind: 'form', expense: null })}>
                    <PlusIcon className="h-5 w-5" />
                    {t('wallet.add')}
                  </button>
                ),
              },
              {
                key: 'sync',
                node: (
                  <Link to="/wallet/sync" className={`${SECONDARY_BUTTON} w-full`}>
                    {t('sync.open')}
                  </Link>
                ),
              },
              { key: 'budget', side: true, node: <BudgetCard trip={trip} today={today} /> },
              { key: 'settle', side: true, node: <SettleUpCard trip={trip} /> },
              {
                key: 'insights',
                side: true,
                node: (
                  <Suspense fallback={null}>
                    <WalletInsights trip={trip} places={places} />
                  </Suspense>
                ),
              },
              {
                key: 'list',
                node: (
                  <section className="space-y-2">
                    <h2 className="text-lg font-bold text-slate-900">{t('wallet.expenses')}</h2>
                    <ExpenseList trip={trip} placeName={nameOf} onEdit={(expense) => setView({ kind: 'form', expense })} />
                  </section>
                ),
              },
            ]}
          />
        )}
      </div>
    </>
  )
}
