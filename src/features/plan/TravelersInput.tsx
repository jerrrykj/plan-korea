// List of traveler name inputs with add / remove buttons.
import { useTranslation } from 'react-i18next'
import { INPUT_CLASS } from '../../components/formStyles'
import { MAX_TRAVELERS } from '../../core/tripForm'

interface TravelersInputProps {
  travelers: { id?: string; name: string }[]
  invalid: boolean
  /** Travelers with expenses cannot be removed (8.1 "Wallet"). */
  lockedIds?: readonly string[]
  onChange: (travelers: { id?: string; name: string }[]) => void
}

export function TravelersInput({ travelers, invalid, lockedIds = [], onChange }: TravelersInputProps) {
  const { t } = useTranslation()
  const rename = (index: number, name: string) => onChange(travelers.map((tr, i) => (i === index ? { ...tr, name } : tr)))
  const remove = (index: number) => onChange(travelers.filter((_, i) => i !== index))

  return (
    <div className="space-y-2">
      {travelers.map((traveler, i) => (
        <div key={traveler.id ?? `new-${i}`} className="flex gap-2">
          <input
            id={i === 0 ? 'trip-travelers' : undefined}
            className={INPUT_CLASS}
            value={traveler.name}
            onChange={(e) => rename(i, e.target.value)}
            placeholder={t('trip.travelerPlaceholder', { n: i + 1 })}
            aria-label={t('trip.travelerLabel', { n: i + 1 })}
            aria-invalid={invalid}
            aria-describedby={invalid ? 'trip-travelers-error' : undefined}
          />
          {travelers.length > 1 && !(traveler.id && lockedIds.includes(traveler.id)) && (
            <button
              type="button"
              onClick={() => remove(i)}
              aria-label={t('trip.removeTraveler', { name: traveler.name || i + 1 })}
              className="h-11 w-11 shrink-0 rounded-xl border border-slate-300 text-xl text-slate-500 hover:bg-surface/50"
            >
              ×
            </button>
          )}
        </div>
      ))}
      {travelers.length < MAX_TRAVELERS && (
        <button
          type="button"
          onClick={() => onChange([...travelers, { name: '' }])}
          className="min-h-11 text-sm font-semibold text-accent"
        >
          + {t('trip.addTraveler')}
        </button>
      )}
    </div>
  )
}
