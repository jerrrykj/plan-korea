// Save a trend reference to a place (F12.1): link, type, note, hashtags. Only the link is stored (F12.2).
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { FormField } from '../../components/FormField'
import { INPUT_CLASS, PRIMARY_BUTTON } from '../../components/formStyles'
import { trendFromDraft, type TrendDraft } from '../../core/trends'
import { TREND_TYPES, type TrendRef } from '../../data/tripSchema'
import { newId } from '../../store/tripStore'

const EMPTY: TrendDraft = { url: '', type: 'POSE', note: '', hashtags: '' }

export function TrendForm({ placeId, onAdd }: { placeId: string; onAdd: (trend: TrendRef) => void }) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<TrendDraft>(EMPTY)
  const [error, setError] = useState(false)
  const update = (patch: Partial<TrendDraft>) => {
    setDraft((d) => ({ ...d, ...patch }))
    setError(false)
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const result = trendFromDraft(draft, placeId, newId(), new Date())
    if (!result.ok) {
      setError(true)
      return
    }
    onAdd(result.value)
    setDraft(EMPTY)
  }
  return (
    <form noValidate onSubmit={submit} className="space-y-3">
      <h2 className="font-semibold text-slate-900">{t('memories.addTrend')}</h2>
      <FormField id="trend-url" label={t('memories.trendUrl')} error={error ? t('memories.invalidUrl') : undefined}>
        <input
          id="trend-url"
          className={INPUT_CLASS}
          type="url"
          inputMode="url"
          value={draft.url}
          placeholder="https://www.tiktok.com/…"
          aria-invalid={error}
          onChange={(e) => update({ url: e.target.value })}
        />
      </FormField>
      <FormField id="trend-type" label={t('memories.trendTypeLabel')}>
        <select id="trend-type" className={INPUT_CLASS} value={draft.type} onChange={(e) => update({ type: e.target.value as TrendDraft['type'] })}>
          {TREND_TYPES.map((type) => (
            <option key={type} value={type}>
              {t(`memories.trendType.${type}`)}
            </option>
          ))}
        </select>
      </FormField>
      <FormField id="trend-note" label={t('memories.trendNote')}>
        <input id="trend-note" className={INPUT_CLASS} value={draft.note} maxLength={300} placeholder={t('memories.trendNotePlaceholder')} onChange={(e) => update({ note: e.target.value })} />
      </FormField>
      <FormField id="trend-tags" label={t('memories.hashtags')}>
        <input id="trend-tags" className={INPUT_CLASS} value={draft.hashtags} placeholder="#seoul #cafe" onChange={(e) => update({ hashtags: e.target.value })} />
      </FormField>
      <p className="text-xs text-slate-500">{t('memories.linkOnly')}</p>
      <button type="submit" className={`${PRIMARY_BUTTON} w-full`}>
        {t('memories.saveTrend')}
      </button>
    </form>
  )
}
