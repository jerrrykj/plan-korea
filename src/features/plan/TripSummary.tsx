// Card describing the active trip on the Plan tab, with Edit and Delete (F1.1),
// and links to the packing/to-do checklist (F7.4), the visited list (F10.5) and sharing (F10.3).
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '../../components/Card'
import { ConfirmPanel } from '../../components/ConfirmPanel'
import { formatDateRange } from '../../core/dates'
import { formatKrw } from '../../core/money'
import { tripLength } from '../../core/tripProgress'
import type { Trip } from '../../data/tripSchema'

interface TripSummaryProps {
  trip: Trip
  onDelete: () => void
}


/** Compact tool links inside the trip card (smaller than page-level buttons). */
const TOOL =
  'inline-flex min-h-11 items-center justify-center rounded-2xl bg-slate-900/[0.05] px-3 text-center text-sm font-semibold leading-tight text-slate-800 hover:bg-slate-200'
export function TripSummary({ trip, onDelete }: TripSummaryProps) {
  const { t, i18n } = useTranslation()
  const [confirming, setConfirming] = useState(false)
  const locale = i18n.language === 'ko' ? 'ko-KR' : 'en-US'

  return (
    <Card className="space-y-3">
      <div>
        <h2 className="text-2xl font-extrabold leading-tight text-slate-900">{trip.name}</h2>
        <p className="text-sm text-slate-600">
          {trip.city} · {formatDateRange(trip.startDate, trip.endDate, locale)} · {t('trip.days', { count: tripLength(trip.startDate, trip.endDate) })}
        </p>
      </div>

      <dl className="space-y-2 text-sm">
        <div>
          <dt className="font-semibold text-slate-500">{t('trip.travelers')}</dt>
          <dd className="mt-1 flex flex-wrap gap-1.5">
            {trip.travelers.map((tr) => (
              <span key={tr.id} className="rounded-full bg-accent-soft px-3 py-1 font-semibold text-accent">
                {tr.name}
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-500">{t('trip.hotel')}</dt>
          <dd className={trip.hotel ? 'text-slate-800' : 'text-amber-800'}>
            {trip.hotel ? `${trip.hotel.name}${trip.hotel.addressKo ? ` · ${trip.hotel.addressKo}` : ''}` : t('trip.noHotel')}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-500">{t('trip.dailyBudget')}</dt>
          <dd className="text-slate-800">{t('trip.budgetValue', { amount: formatKrw(trip.dailyBudgetPerPerson, locale) })}</dd>
        </div>
      </dl>

      {confirming ? (
        <ConfirmPanel
          message={t('trip.deleteConfirm', { name: trip.name })}
          confirmLabel={t('trip.deleteYes')}
          cancelLabel={t('common.cancel')}
          onConfirm={onDelete}
          onCancel={() => setConfirming(false)}
        />
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Link to="/plan/checklist" className={TOOL}>
            {t('checklist.title')}
          </Link>
          <Link to="/plan/visited" className={TOOL}>
            {t('visited.open')}
          </Link>
          <Link to="/plan/share" className={TOOL}>
            {t('share.open')}
          </Link>
          <Link to="/plan/edit" className={TOOL}>
            {t('trip.edit')}
          </Link>
          <button
            type="button"
            className="col-span-2 min-h-11 rounded-full text-sm font-semibold text-red-700 hover:bg-red-50"
            onClick={() => setConfirming(true)}
          >
            {t('trip.delete')}
          </button>
        </div>
      )}
    </Card>
  )
}
