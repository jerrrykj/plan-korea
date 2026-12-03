// Who shares the expense and how: everyone equally, or custom amounts per person (F6.1, 8.1 "Wallet").
import { useTranslation } from 'react-i18next'
import { Chip } from '../../components/Chip'
import { INPUT_CLASS } from '../../components/formStyles'
import type { ExpenseDraft, SplitMode } from '../../core/expenseForm'
import type { Traveler } from '../../data/tripSchema'

interface SplitFieldsProps {
  draft: ExpenseDraft
  travelers: readonly Traveler[]
  onChange: (patch: Partial<ExpenseDraft>) => void
}

export function SplitFields({ draft, travelers, onChange }: SplitFieldsProps) {
  const { t } = useTranslation()
  const toggle = (id: string) =>
    onChange({
      participantIds: draft.participantIds.includes(id) ? draft.participantIds.filter((p) => p !== id) : [...draft.participantIds, id],
    })
  const setMode = (splitMode: SplitMode) => onChange({ splitMode })

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2" role="group" aria-label={t('wallet.participants')}>
        {travelers.map((tr) => (
          <Chip key={tr.id} active={draft.participantIds.includes(tr.id)} onClick={() => toggle(tr.id)}>
            {tr.name}
          </Chip>
        ))}
      </div>
      <div className="flex gap-2" role="group" aria-label={t('wallet.splitMode')}>
        <Chip active={draft.splitMode === 'equal'} onClick={() => setMode('equal')}>
          {t('wallet.splitEqual')}
        </Chip>
        <Chip active={draft.splitMode === 'custom'} onClick={() => setMode('custom')}>
          {t('wallet.splitCustom')}
        </Chip>
      </div>
      {draft.splitMode === 'custom' && (
        <div className="space-y-2">
          {travelers
            .filter((tr) => draft.participantIds.includes(tr.id))
            .map((tr) => (
              <label key={tr.id} className="flex items-center gap-3 text-sm text-slate-800">
                <span className="w-24 shrink-0 truncate">{tr.name}</span>
                <input
                  inputMode="numeric"
                  className={INPUT_CLASS}
                  value={draft.customShares[tr.id] ?? ''}
                  placeholder="0"
                  onChange={(e) => onChange({ customShares: { ...draft.customShares, [tr.id]: e.target.value } })}
                />
              </label>
            ))}
        </div>
      )}
    </div>
  )
}
