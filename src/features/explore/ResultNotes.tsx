// Notes under the result count: places hidden for missing data (F2.12), party relaxed (8.1), no results.
import { useTranslation } from 'react-i18next'
import type { FinderResult, MissingInfo } from '../../core/filters'

interface ResultNotesProps {
  result: FinderResult
  partySize: number
  canClear: boolean
  onClear: () => void
}

export function ResultNotes({ result, partySize, canClear, onClear }: ResultNotesProps) {
  const { t } = useTranslation()
  const hidden = Object.entries(result.hiddenByMissing) as [MissingInfo, number][]

  return (
    <div className="space-y-1">
      {result.partyRelaxedTo !== null && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {t('finder.partyRelaxed', { count: partySize, largest: result.partyRelaxedTo })}
        </p>
      )}
      {hidden.map(([reason, count]) => (
        <p key={reason} className="text-xs text-slate-500">
          {t('finder.hiddenMissing', { count, reason: t(`finder.missing.${reason}`) })}
        </p>
      ))}
      {result.items.length === 0 && (
        <div className="py-4 text-center">
          <p className="text-sm text-slate-600">{t('finder.noResults')}</p>
          {canClear && (
            <button type="button" onClick={onClear} className="mt-2 min-h-11 rounded-xl px-4 text-sm font-semibold text-accent">
              {t('finder.clearFilters')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
