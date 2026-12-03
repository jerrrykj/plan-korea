// Auto-plan button with the result badge: travel time saved, meals added, approximate route (F4.6).
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PRIMARY_BUTTON } from '../../components/formStyles'
import type { AutoPlanResult } from '../../core/optimizer'

interface AutoPlanBarProps {
  hasHotel: boolean
  hasStops: boolean
  result: AutoPlanResult | null
  onRun: () => void
}

export function AutoPlanBar({ hasHotel, hasStops, result, onRun }: AutoPlanBarProps) {
  const { t } = useTranslation()
  if (!hasHotel) {
    return (
      <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
        {t('itinerary.needHotel')}{' '}
        <Link to="/plan/edit" className="font-semibold underline">
          {t('trip.edit')}
        </Link>
      </p>
    )
  }
  const meals = result?.days.reduce((sum, d) => sum + d.mealsAdded, 0) ?? 0
  return (
    <div className="space-y-2">
      <button type="button" onClick={onRun} disabled={!hasStops} className={`${PRIMARY_BUTTON} w-full`}>
        {t('itinerary.autoPlan')}
      </button>
      {!result && <p className="text-xs text-slate-500">{t('itinerary.autoPlanHelp')}</p>}
      {result && (
        <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
          {result.savedMinutes > 0 ? t('itinerary.saved', { minutes: result.savedMinutes }) : t('itinerary.noSaving')}
          {meals > 0 && ` · ${t('itinerary.mealsAdded', { count: meals })}`}
          {result.days.some((d) => d.approximate) && ` · ${t('itinerary.approximate')}`}
        </p>
      )}
    </div>
  )
}
