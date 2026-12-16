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
import { PILL, PILL_TONES } from '../../components/formStyles'

interface TripSummaryProps {
  trip: Trip
  onDelete: () => void
}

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

      <dl className="space-y-1.5 text-sm">
        <div>
          <dt className="sr-only">{t('trip.travelers')}</dt>
          <dd className="flex flex-wrap gap-1.5">
            {trip.travelers.map((tr) => (
              <span key={tr.id} className="rounded-full bg-accent-soft px-3 py-1 font-semibold text-accent">
                {tr.name}
              </span>
            ))}
          </dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="shrink-0 font-semibold text-slate-600">{t('trip.hotel')}</dt>
          <dd className={`min-w-0 truncate ${trip.hotel ? 'text-slate-800' : 'text-amber-800'}`}>
            {trip.hotel ? `${trip.hotel.name}${trip.hotel.addressKo ? ` · ${trip.hotel.addressKo}` : ''}` : t('trip.noHotel')}
          </dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="shrink-0 font-semibold text-slate-600">{t('trip.dailyBudget')}</dt>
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
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-0.5 [scrollbar-width:none]">
          <Link to="/plan/checklist" className={`${PILL} ${PILL_TONES.sun}`}>
            {t('checklist.title')}
          </Link>
          <Link to="/plan/visited" className={`${PILL} ${PILL_TONES.jade}`}>
            {t('visited.open')}
          </Link>
          <Link to="/plan/share" className={`${PILL} ${PILL_TONES.blue}`}>
            {t('share.open')}
          </Link>
          <Link to="/plan/edit" className={`${PILL} ${PILL_TONES.ink}`}>
            {t('trip.edit')}
          </Link>
          {/* Kept apart at the end of the row: the one action that cannot be undone. */}
          <button type="button" className={`${PILL} ${PILL_TONES.red} ml-4`} onClick={() => setConfirming(true)}>
            {t('trip.delete')}
          </button>
        </div>
      )}
    </Card>
  )
}
