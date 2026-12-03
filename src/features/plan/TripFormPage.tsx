// Create or edit the active trip (proposal M1, F1.1–F1.2). Checking happens in src/core/tripForm.ts.
// Errors appear after the first "Save" press, then update live as the user fixes them.
import { useMemo, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { FormField } from '../../components/FormField'
import { INPUT_CLASS, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../components/formStyles'
import { PageHeader } from '../../components/PageHeader'
import { draftFromTrip, EMPTY_DRAFT, MAX_TRAVELERS, MAX_TRIP_DAYS, validateTripDraft, type TripDraft, type TripField } from '../../core/tripForm'
import { newId, useActiveTrip, useTripStore } from '../../store/tripStore'
import { HotelFields } from './HotelFields'
import { TravelersInput } from './TravelersInput'

export default function TripFormPage({ mode }: { mode: 'create' | 'edit' }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const activeTrip = useActiveTrip()
  const saveTrip = useTripStore((s) => s.saveTrip)
  const editing = mode === 'edit' && activeTrip !== null
  const [draft, setDraft] = useState<TripDraft>(() => (editing ? draftFromTrip(activeTrip) : EMPTY_DRAFT))
  const [submitted, setSubmitted] = useState(false)

  // Travelers who paid or share an expense must stay (8.1 "Wallet").
  const lockedIds = useMemo(
    () => (editing ? [...new Set((activeTrip.expenses ?? []).flatMap((e) => [e.payerId, ...e.split.map((s) => s.travelerId)]))] : []),
    [editing, activeTrip],
  )
  const result = useMemo(() => validateTripDraft(draft, newId, lockedIds), [draft, lockedIds])
  const errors = submitted && !result.ok ? result.errors : {}
  const update = (patch: Partial<TripDraft>) => setDraft((d) => ({ ...d, ...patch }))

  const errorText = (field: TripField) => {
    const code = errors[field]
    return code ? t(`trip.errors.${code}`, { max: field === 'travelers' ? MAX_TRAVELERS : MAX_TRIP_DAYS }) : undefined
  }
  const invalidProps = (field: TripField) => ({
    'aria-invalid': !!errors[field],
    'aria-describedby': errors[field] ? `trip-${field}-error` : undefined,
  })

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (!result.ok) return
    saveTrip(result.value, editing ? activeTrip.id : undefined)
    navigate('/plan')
  }

  return (
    <>
      <PageHeader title={editing ? t('trip.editTitle') : t('trip.createTitle')} />
      <form noValidate onSubmit={onSubmit} className="space-y-4 px-4 pb-6">
        <FormField id="trip-name" label={t('trip.name')} error={errorText('name')}>
          <input id="trip-name" className={INPUT_CLASS} value={draft.name} placeholder={t('trip.namePlaceholder')} onChange={(e) => update({ name: e.target.value })} {...invalidProps('name')} />
        </FormField>

        <FormField id="trip-city" label={t('trip.city')} error={errorText('city')}>
          <input id="trip-city" className={INPUT_CLASS} value={draft.city} onChange={(e) => update({ city: e.target.value })} {...invalidProps('city')} />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField id="trip-startDate" label={t('trip.startDate')} error={errorText('startDate')}>
            <input id="trip-startDate" type="date" className={INPUT_CLASS} value={draft.startDate} onChange={(e) => update({ startDate: e.target.value })} {...invalidProps('startDate')} />
          </FormField>
          <FormField id="trip-endDate" label={t('trip.endDate')} error={errorText('endDate')}>
            <input id="trip-endDate" type="date" className={INPUT_CLASS} value={draft.endDate} min={draft.startDate || undefined} onChange={(e) => update({ endDate: e.target.value })} {...invalidProps('endDate')} />
          </FormField>
        </div>

        <FormField id="trip-travelers" label={t('trip.travelers')} error={errorText('travelers')} hint={t('trip.travelersHint', { max: MAX_TRAVELERS })}>
          <TravelersInput travelers={draft.travelers} invalid={!!errors.travelers} lockedIds={lockedIds} onChange={(travelers) => update({ travelers })} />
        </FormField>

        <HotelFields draft={draft} error={errors.hotel} onChange={update} />

        <FormField id="trip-dailyBudgetPerPerson" label={t('trip.dailyBudget')} error={errorText('dailyBudgetPerPerson')} hint={t('trip.dailyBudgetHint')}>
          <input id="trip-dailyBudgetPerPerson" inputMode="numeric" className={INPUT_CLASS} value={draft.dailyBudgetPerPerson} placeholder="50000" onChange={(e) => update({ dailyBudgetPerPerson: e.target.value })} {...invalidProps('dailyBudgetPerPerson')} />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField id="trip-homeCurrency" label={t('trip.homeCurrency')} error={errorText('homeCurrency')}>
            <input id="trip-homeCurrency" className={`${INPUT_CLASS} uppercase`} maxLength={3} value={draft.homeCurrency} onChange={(e) => update({ homeCurrency: e.target.value.toUpperCase() })} {...invalidProps('homeCurrency')} />
          </FormField>
          <FormField id="trip-exchangeRate" label={t('trip.exchangeRate', { currency: draft.homeCurrency || '?' })} error={errorText('exchangeRate')} hint={t('trip.optional')}>
            <input id="trip-exchangeRate" inputMode="decimal" className={INPUT_CLASS} value={draft.exchangeRate} onChange={(e) => update({ exchangeRate: e.target.value })} {...invalidProps('exchangeRate')} />
          </FormField>
        </div>

        {submitted && !result.ok && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
            {t('trip.fixErrors')}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button type="button" className={SECONDARY_BUTTON} onClick={() => navigate(-1)}>
            {t('common.cancel')}
          </button>
          <button type="submit" className={PRIMARY_BUTTON}>
            {t('common.save')}
          </button>
        </div>
      </form>
    </>
  )
}
