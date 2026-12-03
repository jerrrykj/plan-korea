// One checklist item: tick box, text (tap Edit to change it) and Delete.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { INPUT_CLASS } from '../../components/formStyles'
import { MAX_CHECKLIST_TEXT, type ChecklistItem } from '../../data/tripSchema'

interface Props {
  item: ChecklistItem
  text: string
  onToggle: () => void
  onEdit: (text: string) => void
  onDelete: () => void
}

const SMALL_BUTTON = 'min-h-11 shrink-0 rounded-xl px-2 text-sm font-medium'

export function ChecklistRow({ item, text, onToggle, onEdit, onDelete }: Props) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState<string | null>(null)

  if (draft !== null) {
    return (
      <li className="flex items-center gap-2 py-1.5">
        <input
          className={INPUT_CLASS}
          value={draft}
          maxLength={MAX_CHECKLIST_TEXT}
          aria-label={t('checklist.editLabel')}
          autoFocus
          onFocus={(e) => e.target.select()}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              onEdit(draft)
              setDraft(null)
            }
            if (e.key === 'Escape') setDraft(null)
          }}
        />
        <button
          type="button"
          className={`${SMALL_BUTTON} text-accent`}
          onClick={() => {
            onEdit(draft)
            setDraft(null)
          }}
        >
          {t('common.save')}
        </button>
        <button type="button" className={`${SMALL_BUTTON} text-slate-600`} onClick={() => setDraft(null)}>
          {t('common.cancel')}
        </button>
      </li>
    )
  }

  return (
    <li className="flex items-center gap-2 py-1">
      <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3">
        <input type="checkbox" className="h-5 w-5 shrink-0 accent-accent" checked={item.done} onChange={onToggle} />
        <span className={item.done ? 'text-slate-400 line-through' : 'text-slate-800'}>{text}</span>
      </label>
      <button type="button" className={`${SMALL_BUTTON} text-slate-600`} onClick={() => setDraft(text)} aria-label={t('checklist.editItem', { text })}>
        {t('checklist.edit')}
      </button>
      <button type="button" className={`${SMALL_BUTTON} text-red-700`} onClick={onDelete} aria-label={t('checklist.deleteItem', { text })}>
        {t('checklist.delete')}
      </button>
    </li>
  )
}
