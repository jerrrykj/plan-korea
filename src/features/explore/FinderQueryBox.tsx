// Typed Restaurant Finder request ("quiet cafe for 4 open at 9pm under 15000") next to the Filters button.
// The words are turned into filter values by src/core/finderQuery.ts; nothing is sent anywhere.
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { FinderFilters } from '../../core/filters'
import { parseFinderQuery } from '../../core/finderQuery'

interface FinderQueryBoxProps {
  activeCount: number
  onApply: (patch: Partial<FinderFilters>) => void
  onOpenFilters: () => void
}

export function FinderQueryBox({ activeCount, onApply, onOpenFilters }: FinderQueryBoxProps) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const [note, setNote] = useState<'applied' | 'unknown' | null>(null)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    const { patch, understood } = parseFinderQuery(text)
    if (understood) onApply(patch)
    setNote(understood ? 'applied' : 'unknown')
  }
  return (
    <div className="space-y-1">
      <div className="flex gap-2">
        <form onSubmit={submit} className="flex min-w-0 flex-1 overflow-hidden rounded-2xl border border-edge/90 bg-surface/80">
          <input
            type="search"
            enterKeyHint="search"
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setNote(null)
            }}
            placeholder={t('finder.queryPlaceholder')}
            aria-label={t('finder.queryLabel')}
            className="min-h-12 min-w-0 flex-1 bg-transparent px-3 text-sm text-slate-900 outline-none placeholder:text-slate-500"
          />
          <button type="submit" className="min-h-12 shrink-0 px-3 text-sm font-semibold text-accent" disabled={!text.trim()}>
            {t('finder.queryApply')}
          </button>
        </form>
        <button
          type="button"
          onClick={onOpenFilters}
          className={`min-h-12 shrink-0 rounded-2xl px-4 text-sm font-semibold ${activeCount > 0 ? 'bg-slate-900 text-slate-50' : 'border border-edge/90 bg-surface/80 text-slate-800'}`}
        >
          {activeCount > 0 ? t('finder.filtersCount', { count: activeCount }) : t('finder.filters')}
        </button>
      </div>
      {note && (
        <p className={`text-xs ${note === 'applied' ? 'text-emerald-700' : 'text-amber-800'}`} aria-live="polite">
          {note === 'applied' ? t('finder.queryApplied') : t('finder.queryUnknown')}
        </p>
      )}
    </div>
  )
}
