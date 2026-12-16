import { describe, expect, it } from 'vitest'
import {
  addItem, checklistProgress, cleanItemText, defaultChecklist, editItem, groupItems, groupsFor, removeItem, toggleItem,
} from '../../src/core/checklist'
import { ChecklistItemSchema, MAX_CHECKLIST_TEXT } from '../../src/data/tripSchema'

let n = 0
const newId = () => `c${++n}`

describe('checklist (F7.4)', () => {
  it('suggests valid items per mode; only Visitor gets passport and airport items', () => {
    const visitor = defaultChecklist('visitor', newId)
    const local = defaultChecklist('local', newId)
    expect(visitor.every((i) => ChecklistItemSchema.safeParse(i).success)).toBe(true)
    expect(visitor.some((i) => i.textKey === 'passport')).toBe(true)
    expect(local.some((i) => i.textKey === 'passport' || i.group === 'AIRPORT')).toBe(false)
    expect(new Set(visitor.map((i) => i.id)).size).toBe(visitor.length)
  })
  it('offers the airport group only to visitors', () => {
    expect(groupsFor('visitor')).toContain('AIRPORT')
    expect(groupsFor('local')).not.toContain('AIRPORT')
  })
  it('cleans typed text', () => {
    expect(cleanItemText('  buy   snacks ')).toBe('buy snacks')
    expect(cleanItemText('   ')).toBeNull()
    expect(cleanItemText('x'.repeat(500))).toHaveLength(MAX_CHECKLIST_TEXT)
  })
  it('adds, edits, ticks and removes without changing the input list', () => {
    const start = defaultChecklist('local', newId)
    const added = addItem(start, 'PACKING', ' Umbrella ', 'u')
    expect(added.at(-1)).toEqual({ id: 'u', group: 'PACKING', customText: 'Umbrella', done: false })
    expect(addItem(start, 'PACKING', '  ', 'v')).toHaveLength(start.length)
    expect(start).toHaveLength(added.length - 1)

    const first = start[0]!
    const edited = editItem(start, first.id, 'Book the hotel near Busan station')
    expect(edited[0]).toEqual({ id: first.id, group: first.group, done: false, customText: 'Book the hotel near Busan station' })
    expect(ChecklistItemSchema.safeParse(edited[0]).success).toBe(true)
    expect(editItem(start, first.id, '')[0]).toEqual(first)

    expect(toggleItem(start, first.id)[0]!.done).toBe(true)
    expect(removeItem(start, first.id).some((i) => i.id === first.id)).toBe(false)
  })
  it('groups in a fixed order and skips empty groups', () => {
    const items = addItem(addItem([], 'PACKING', 'a', '1'), 'BEFORE_FLIGHT', 'b', '2')
    expect(groupItems(items).map((g) => g.group)).toEqual(['BEFORE_FLIGHT', 'PACKING'])
  })
  it('measures progress', () => {
    const items = toggleItem(addItem(addItem([], 'PACKING', 'a', '1'), 'PACKING', 'b', '2'), '1')
    expect(checklistProgress(items)).toEqual({ done: 1, total: 2, ratio: 0.5 })
    expect(checklistProgress([])).toEqual({ done: 0, total: 0, ratio: 0 })
  })
})

describe('checklist texts', () => {
  it('has an English and Korean text for every suggested item and group', async () => {
    const { DEFAULT_ITEMS } = await import('../../src/core/checklist')
    const { CHECKLIST_GROUPS } = await import('../../src/data/tripSchema')
    const en = (await import('../../src/i18n/en.json')).default.checklist
    const ko = (await import('../../src/i18n/ko.json')).default.checklist
    const keys = Object.values(DEFAULT_ITEMS).flatMap((byGroup) => Object.values(byGroup).flat())
    for (const key of keys) {
      expect(en.items, key).toHaveProperty(key)
      expect(ko.items, key).toHaveProperty(key)
    }
    for (const g of CHECKLIST_GROUPS) {
      expect(en.groups).toHaveProperty(g)
      expect(ko.groups).toHaveProperty(g)
    }
  })
})

describe('Arrival Guide link', () => {
  it('adds a built-in item once and knows it is there', async () => {
    const { addBuiltInItem, hasTextKey } = await import('../../src/core/checklist')
    const once = addBuiltInItem([], 'PACKING', 'plugAdapter', 'a')
    expect(once).toEqual([{ id: 'a', group: 'PACKING', textKey: 'plugAdapter', done: false }])
    expect(hasTextKey(once, 'plugAdapter')).toBe(true)
    expect(addBuiltInItem(once, 'PACKING', 'plugAdapter', 'b')).toHaveLength(1)
  })
})
