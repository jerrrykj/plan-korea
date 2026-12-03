// Add your own item to a checklist group.
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { INPUT_CLASS, PRIMARY_BUTTON } from '../../components/formStyles'
import { CHECKLIST_GROUPS, MAX_CHECKLIST_TEXT, type ChecklistGroup } from '../../data/tripSchema'

export function AddItemForm({ groups, onAdd }: { groups: readonly ChecklistGroup[]; onAdd: (group: ChecklistGroup, text: string) => void }) {
  const { t } = useTranslation()
  const [group, setGroup] = useState<ChecklistGroup>('PACKING')
  const [text, setText] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (text.trim() === '') return
    onAdd(group, text)
    setText('')
  }
  return (
    <form onSubmit={submit} className="space-y-2" aria-label={t('checklist.addTitle')}>
      <h2 className="font-semibold text-slate-900">{t('checklist.addTitle')}</h2>
      <select className={INPUT_CLASS} value={group} aria-label={t('checklist.group')} onChange={(e) => setGroup(e.target.value as ChecklistGroup)}>
        {CHECKLIST_GROUPS.filter((g) => groups.includes(g)).map((g) => (
          <option key={g} value={g}>
            {t(`checklist.groups.${g}`)}
          </option>
        ))}
      </select>
      <div className="flex gap-2">
        <input
          className={INPUT_CLASS}
          value={text}
          maxLength={MAX_CHECKLIST_TEXT}
          placeholder={t('checklist.addPlaceholder')}
          aria-label={t('checklist.itemText')}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className={`${PRIMARY_BUTTON} shrink-0`} disabled={text.trim() === ''}>
          {t('checklist.add')}
        </button>
      </div>
    </form>
  )
}
