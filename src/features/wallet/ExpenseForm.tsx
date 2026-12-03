// Add or edit an expense (F6.1). Checking happens in src/core/expenseForm.ts; errors show after "Save".
import { useMemo, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Chip } from '../../components/Chip'
import { ConfirmPanel } from '../../components/ConfirmPanel'
import { FormField } from '../../components/FormField'
import { INPUT_CLASS, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../components/formStyles'
import { draftFromExpense, emptyExpenseDraft, validateExpenseDraft, type ExpenseDraft, type ExpenseField } from '../../core/expenseForm'
import { formatKrw } from '../../core/money'
import { EXPENSE_CATEGORIES, MAX_EXPENSE_KRW, type Expense, type Trip } from '../../data/tripSchema'
import { SplitFields } from './SplitFields'

interface ExpenseFormProps {
  trip: Trip
  /** Present when editing. */
  expense: Expense | null
  defaultDate: string
  places: { id: string; name: string }[]
  newId: () => string
  onSave: (expense: Expense) => void
  onDelete: (id: string) => void
  onCancel: () => void
}

export function ExpenseForm({ trip, expense, defaultDate, places, newId, onSave, onDelete, onCancel }: ExpenseFormProps) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'ko' ? 'ko-KR' : 'en-US'
  const [draft, setDraft] = useState<ExpenseDraft>(() => (expense ? draftFromExpense(expense) : emptyExpenseDraft(trip.travelers, defaultDate, trip.sync?.meId)))
  const [id] = useState(() => expense?.id ?? newId())
  const [submitted, setSubmitted] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const result = useMemo(() => validateExpenseDraft(draft, trip.travelers, id), [draft, trip.travelers, id])
  const errors = submitted && !result.ok ? result.errors : {}
  const update = (patch: Partial<ExpenseDraft>) => setDraft((d) => ({ ...d, ...patch }))

  const errorText = (field: ExpenseField) => {
    const code = errors[field]
    if (!code) return undefined
    if (code === 'sharesMismatch' && !result.ok && result.difference !== null) {
      const key = result.difference > 0 ? 'wallet.errors.sharesOver' : 'wallet.errors.sharesUnder'
      return t(key, { amount: formatKrw(Math.abs(result.difference), locale) })
    }
    return t(`wallet.errors.${code}`, { max: formatKrw(MAX_EXPENSE_KRW, locale) })
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (result.ok) onSave(result.value)
  }

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-4">
      <h2 className="text-lg font-bold text-slate-900">{expense ? t('wallet.editTitle') : t('wallet.addTitle')}</h2>

      <FormField id="expense-amount" label={t('wallet.amount')} error={errorText('amount')}>
        <input
          id="expense-amount"
          inputMode="numeric"
          className={INPUT_CLASS}
          value={draft.amount}
          placeholder="12000"
          onChange={(e) => update({ amount: e.target.value })}
          aria-invalid={!!errors.amount}
        />
      </FormField>

      <div className="space-y-1">
        <p className="text-sm font-semibold text-slate-800">{t('wallet.category')}</p>
        <div className="flex flex-wrap gap-2">
          {EXPENSE_CATEGORIES.map((c) => (
            <Chip key={c} active={draft.category === c} onClick={() => update({ category: c })}>
              {t(`wallet.categories.${c}`)}
            </Chip>
          ))}
        </div>
      </div>

      <FormField id="expense-payer" label={t('wallet.payer')} error={errorText('payer')}>
        <select id="expense-payer" className={INPUT_CLASS} value={draft.payerId} onChange={(e) => update({ payerId: e.target.value })}>
          {trip.travelers.map((tr) => (
            <option key={tr.id} value={tr.id}>
              {tr.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField id="expense-split" label={t('wallet.participants')} error={errorText('participants') ?? errorText('shares')}>
        <SplitFields draft={draft} travelers={trip.travelers} onChange={update} />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField id="expense-date" label={t('wallet.date')} error={errorText('date')}>
          <input id="expense-date" type="date" className={INPUT_CLASS} value={draft.date} onChange={(e) => update({ date: e.target.value })} />
        </FormField>
        <FormField id="expense-place" label={t('wallet.place')} hint={t('trip.optional')}>
          <select id="expense-place" className={INPUT_CLASS} value={draft.placeId} onChange={(e) => update({ placeId: e.target.value })}>
            <option value="">{t('wallet.noPlace')}</option>
            {places.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField id="expense-note" label={t('wallet.note')} hint={t('trip.optional')}>
        <input id="expense-note" className={INPUT_CLASS} maxLength={200} value={draft.note} placeholder={t('wallet.notePlaceholder')} onChange={(e) => update({ note: e.target.value })} />
      </FormField>

      {submitted && !result.ok && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
          {t('trip.fixErrors')}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button type="button" className={SECONDARY_BUTTON} onClick={onCancel}>
          {t('common.cancel')}
        </button>
        <button type="submit" className={PRIMARY_BUTTON}>
          {t('common.save')}
        </button>
      </div>

      {expense &&
        (confirmingDelete ? (
          <ConfirmPanel
            message={t('wallet.deleteConfirm')}
            confirmLabel={t('wallet.delete')}
            cancelLabel={t('common.cancel')}
            onConfirm={() => onDelete(expense.id)}
            onCancel={() => setConfirmingDelete(false)}
          />
        ) : (
          <button type="button" className="min-h-11 w-full text-sm font-semibold text-red-700" onClick={() => setConfirmingDelete(true)}>
            {t('wallet.delete')}
          </button>
        ))}
    </form>
  )
}
