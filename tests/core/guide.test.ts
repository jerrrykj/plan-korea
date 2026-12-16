import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { currentStages, guideByStage, sourceCheck } from '../../src/core/guide'
import { GuideListSchema, type GuideItem } from '../../src/data/guideSchema'

const item = (id: string, stage: GuideItem['stage'], lastChecked?: string): GuideItem => ({
  id, stage, en: { title: 't', body: 'b' }, ko: { title: 't', body: 'b' }, sources: [{ label: 'x', url: 'https://x.go.kr/' }],
  ...(lastChecked ? { lastChecked } : {}),
})

describe('arrival guide (F7.1, F7.3)', () => {
  it('highlights the stage for where the user is in the trip', () => {
    expect(currentStages(null)).toEqual(['BEFORE_FLIGHT'])
    expect(currentStages({ phase: 'before', daysToGo: 5, totalDays: 4 })).toEqual(['BEFORE_FLIGHT'])
    expect(currentStages({ phase: 'during', day: 1, totalDays: 4 })).toEqual(['AIRPORT', 'DAY_1'])
    expect(currentStages({ phase: 'during', day: 2, totalDays: 4 })).toEqual(['DURING'])
    expect(currentStages({ phase: 'during', day: 4, totalDays: 4 })).toEqual(['BEFORE_RETURN'])
    expect(currentStages({ phase: 'during', day: 1, totalDays: 1 })).toEqual(['AIRPORT', 'DAY_1', 'BEFORE_RETURN'])
    expect(currentStages({ phase: 'after', totalDays: 4 })).toEqual([])
  })
  it('groups items by stage in trip order', () => {
    expect(guideByStage([item('b', 'DURING'), item('a', 'BEFORE_FLIGHT')]).map((g) => g.stage)).toEqual(['BEFORE_FLIGHT', 'DURING'])
  })
  it('says whether a source was checked and is recent', () => {
    expect(sourceCheck(item('a', 'DAY_1'), '2026-12-03')).toBe('unchecked')
    expect(sourceCheck(item('a', 'DAY_1', '2026-11-30'), '2026-12-03')).toBe('ok')
    expect(sourceCheck(item('a', 'DAY_1', '2026-01-01'), '2026-12-03')).toBe('stale')
  })
})

describe('guide.json', () => {
  const items = GuideListSchema.parse(JSON.parse(readFileSync('public/data/guide.json', 'utf8')))
  const en = JSON.parse(readFileSync('src/i18n/en.json', 'utf8')) as { checklist: { items: object } }
  const ko = JSON.parse(readFileSync('src/i18n/ko.json', 'utf8')) as { checklist: { items: object } }
  it('is valid and every item has an https source', () => {
    expect(items.length).toBeGreaterThan(0)
    expect(items.every((i) => i.sources.every((s) => s.url.startsWith('https://')))).toBe(true)
  })
  it('covers the F7.2 topics that need a source', () => {
    for (const id of ['entry', 'sim', 'transitCard', 'airportToCity', 'apps', 'money', 'taxRefund', 'etiquette', 'waste']) {
      expect(items.some((i) => i.id === id), id).toBe(true)
    }
  })
  it('states prices and limits only when the source was read (F7.3)', () => {
    const priced = items.filter((i) => /₩|\bwon\b|\$|원\b|USD|달러/i.test(`${i.en.body} ${i.ko.body}`))
    for (const i of priced) expect(i.lastChecked, i.id).toBeDefined()
  })

  it('links steps to checklist items that exist in both languages', () => {
    for (const i of items.filter((x) => x.checklist)) {
      expect(en.checklist.items, i.id).toHaveProperty(i.checklist!.textKey)
      expect(ko.checklist.items, i.id).toHaveProperty(i.checklist!.textKey)
    }
  })
})
