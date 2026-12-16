// Packing and to-do checklist (proposal F7.4, both modes): trip calendar, add your own item (on top),
// groups, edit, tick, delete.
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router-dom'
import { BackHeader } from '../../components/BackHeader'
import { Card } from '../../components/Card'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../components/formStyles'
import {
  addItem, checklistProgress, defaultChecklist, editItem, groupItems, groupsFor, removeItem, toggleItem,
} from '../../core/checklist'
import type { ChecklistItem } from '../../data/tripSchema'
import { useSettingsStore } from '../../store/settingsStore'
import { newId, useActiveTrip, useTripStore } from '../../store/tripStore'
import { AddItemForm } from './AddItemForm'
import { ChecklistRow } from './ChecklistRow'
import { TripCalendar } from './TripCalendar'

export default function ChecklistPage() {
  const { t } = useTranslation()
  const trip = useActiveTrip()
  const setChecklist = useTripStore((s) => s.setChecklist)
  const mode = useSettingsStore((s) => s.mode) ?? 'visitor'

  if (!trip) return <Navigate to="/plan" replace />

  const items = trip.checklist
  const save = (next: ChecklistItem[]) => setChecklist(trip.id, next)
  const textOf = (i: ChecklistItem) => (i.textKey ? t(`checklist.items.${i.textKey}`) : (i.customText ?? ''))

  return (
    <>
      <BackHeader title={t('checklist.title')} subtitle={trip.name} to="/plan" />
      <div className="space-y-4 px-4 pb-6">
        <TripCalendar trip={trip} />
        {items === undefined ? (
          <Card className="space-y-3">
            <p className="text-slate-700">{t('checklist.startHelp')}</p>
            <button type="button" className={`${PRIMARY_BUTTON} w-full`} onClick={() => save(defaultChecklist(mode, newId))}>
              {t('checklist.useSuggested')}
            </button>
            <button type="button" className={`${SECONDARY_BUTTON} w-full`} onClick={() => save([])}>
              {t('checklist.startEmpty')}
            </button>
          </Card>
        ) : (
          <>
            <ProgressLine items={items} />
            <Card>
              <AddItemForm groups={groupsFor(mode)} onAdd={(group, text) => save(addItem(items, group, text, newId()))} />
            </Card>
            {groupItems(items).map(({ group, items: groupList }) => (
              <Card key={group}>
                <h2 className="font-semibold text-slate-900">{t(`checklist.groups.${group}`)}</h2>
                <ul className="divide-y divide-slate-100">
                  {groupList.map((item) => (
                    <ChecklistRow
                      key={item.id}
                      item={item}
                      text={textOf(item)}
                      onToggle={() => save(toggleItem(items, item.id))}
                      onEdit={(text) => save(editItem(items, item.id, text))}
                      onDelete={() => save(removeItem(items, item.id))}
                    />
                  ))}
                </ul>
              </Card>
            ))}
            {items.length === 0 && <p className="text-sm text-slate-600">{t('checklist.empty')}</p>}
          </>
        )}
      </div>
    </>
  )
}

function ProgressLine({ items }: { items: readonly ChecklistItem[] }) {
  const { t } = useTranslation()
  const { done, total, ratio } = checklistProgress(items)
  if (total === 0) return null
  return (
    <div className="space-y-1">
      <p className="text-sm font-semibold text-slate-700">{t('checklist.progress', { done, total })}</p>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label={t('checklist.title')} className="h-2.5 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full bg-emerald-500" style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  )
}
