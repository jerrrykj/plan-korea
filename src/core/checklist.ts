// Packing and to-do checklist (proposal M7 F7.4). Pure, no React: every function returns a new list.
import type { AppMode } from '../config/modeFeatures'
import { CHECKLIST_GROUPS, MAX_CHECKLIST_TEXT, type ChecklistGroup, type ChecklistItem } from '../data/tripSchema'

/**
 * Suggested items per mode, as i18n keys under "checklist.items". Kept general on purpose:
 * entry rules, prices and other facts that change live in the Arrival Guide with a source link (F7.3).
 */
export const DEFAULT_ITEMS: Readonly<Record<AppMode, Partial<Record<ChecklistGroup, readonly string[]>>>> = {
  visitor: {
    BEFORE_FLIGHT: ['entryRules', 'eArrivalCard', 'insurance', 'bookStay', 'installApps', 'offlineCopies'],
    AIRPORT: ['simCard', 'transitCard', 'cashOrCard', 'customsForm'],
    DURING: ['topUpCard', 'logExpenses'],
    BEFORE_RETURN: ['taxRefund', 'settleUp'],
    PACKING: ['passport', 'plugAdapter', 'charger', 'shoes', 'medicine', 'weatherClothes'],
  },
  local: {
    BEFORE_FLIGHT: ['bookStay', 'bookTransport', 'checkWeather'],
    DURING: ['logExpenses'],
    BEFORE_RETURN: ['settleUp'],
    PACKING: ['idCard', 'charger', 'shoes', 'medicine', 'weatherClothes'],
  },
}

/** Groups offered when adding an item. Local trips have no airport arrival step. */
export function groupsFor(mode: AppMode): ChecklistGroup[] {
  return CHECKLIST_GROUPS.filter((g) => mode === 'visitor' || g !== 'AIRPORT')
}

export function defaultChecklist(mode: AppMode, newId: () => string): ChecklistItem[] {
  return CHECKLIST_GROUPS.flatMap((group) =>
    (DEFAULT_ITEMS[mode][group] ?? []).map((textKey) => ({ id: newId(), group, textKey, done: false })),
  )
}

/** Trims the text and limits its length; returns null for empty text. */
export function cleanItemText(text: string): string | null {
  const clean = text.trim().replace(/\s+/g, ' ').slice(0, MAX_CHECKLIST_TEXT)
  return clean === '' ? null : clean
}

export function addItem(items: readonly ChecklistItem[], group: ChecklistGroup, text: string, id: string): ChecklistItem[] {
  const customText = cleanItemText(text)
  return customText ? [...items, { id, group, customText, done: false }] : [...items]
}

/** New text for an item. A built-in item becomes the user's own text. Empty text keeps the old one. */
export function editItem(items: readonly ChecklistItem[], id: string, text: string): ChecklistItem[] {
  const customText = cleanItemText(text)
  if (!customText) return [...items]
  return items.map((i) => (i.id === id ? { id: i.id, group: i.group, done: i.done, customText } : i))
}

export function toggleItem(items: readonly ChecklistItem[], id: string): ChecklistItem[] {
  return items.map((i) => (i.id === id ? { ...i, done: !i.done } : i))
}

export function removeItem(items: readonly ChecklistItem[], id: string): ChecklistItem[] {
  return items.filter((i) => i.id !== id)
}

/** Items per group in the fixed group order; empty groups are left out. */
export function groupItems(items: readonly ChecklistItem[]): { group: ChecklistGroup; items: ChecklistItem[] }[] {
  return CHECKLIST_GROUPS.map((group) => ({ group, items: items.filter((i) => i.group === group) })).filter((g) => g.items.length > 0)
}

/** Preparation progress for the Home hero card (proposal 6.2 item 2). */
export function checklistProgress(items: readonly ChecklistItem[]): { done: number; total: number; ratio: number } {
  const done = items.filter((i) => i.done).length
  return { done, total: items.length, ratio: items.length > 0 ? done / items.length : 0 }
}

/** Arrival Guide link (F7.1 + F7.4): is this built-in item already in the list? */
export function hasTextKey(items: readonly ChecklistItem[], textKey: string): boolean {
  return items.some((i) => i.textKey === textKey)
}

/** Adds a built-in item from the Arrival Guide once; an item already in the list is left alone. */
export function addBuiltInItem(items: readonly ChecklistItem[], group: ChecklistGroup, textKey: string, id: string): ChecklistItem[] {
  return hasTextKey(items, textKey) ? [...items] : [...items, { id, group, textKey, done: false }]
}
