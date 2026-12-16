// Notes on one stop: free text, dress code, a trend or booking link, planned spend (src/core/stopNotes.ts).
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { INPUT_CLASS } from '../../components/formStyles'
import { buildStopNotes, draftFromNotes, type NotesProblem } from '../../core/stopNotes'
import type { StopNotes } from '../../data/tripSchema'

interface StopNotesEditorProps {
  value: StopNotes | undefined
  onSave: (notes: StopNotes | undefined) => void
  onClose: () => void
}

export function StopNotesEditor({ value, onSave, onClose }: StopNotesEditorProps) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState(() => draftFromNotes(value))
  const [problem, setProblem] = useState<NotesProblem | null>(null)
  const field = (key: keyof typeof draft) => ({
    value: draft[key],
    onChange: (e: { target: { value: string } }) => {
      setDraft({ ...draft, [key]: e.target.value })
      setProblem(null)
    },
  })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const r = buildStopNotes(draft)
    if ('problem' in r) return setProblem(r.problem)
    onSave(r.notes)
    onClose()
  }
  const label = 'flex flex-col gap-1 text-sm font-semibold text-slate-800'
  return (
    <form onSubmit={submit} className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-surface/50 p-3">
      <label className={`${label} col-span-2`}>
        {t('stopNotes.text')}
        <textarea className={`${INPUT_CLASS} min-h-16 font-normal`} maxLength={500} placeholder={t('stopNotes.textPlaceholder')} {...field('text')} />
      </label>
      <label className={label}>
        {t('stopNotes.dressCode')}
        <input className={`${INPUT_CLASS} font-normal`} maxLength={80} placeholder={t('stopNotes.dressPlaceholder')} {...field('dressCode')} />
      </label>
      <label className={label}>
        {t('stopNotes.budget')}
        <input className={`${INPUT_CLASS} font-normal`} inputMode="numeric" placeholder="30000" aria-invalid={problem === 'budget'} {...field('budget')} />
      </label>
      <label className={`${label} col-span-2`}>
        {t('stopNotes.link')}
        <input className={`${INPUT_CLASS} font-normal`} type="url" inputMode="url" placeholder={t('stopNotes.linkPlaceholder')} aria-invalid={problem === 'link'} {...field('link')} />
      </label>
      {problem && <p role="alert" className="col-span-2 text-sm text-red-700">{t(`stopNotes.problem.${problem}`)}</p>}
      <button type="submit" className="min-h-11 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-slate-50">{t('stopNotes.save')}</button>
      <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold text-slate-700" onClick={onClose}>{t('stopNotes.cancel')}</button>
    </form>
  )
}
