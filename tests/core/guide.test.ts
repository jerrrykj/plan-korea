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
  it('is valid and every item has an https source', () => {
    expect(items.length).toBeGreaterThan(0)
    expect(items.every((i) => i.sources.every((s) => s.url.startsWith('https://')))).toBe(true)
  })
  it('covers the F7.2 topics that need a source', () => {
    for (const id of ['entry', 'sim', 'transitCard', 'airportToCity', 'apps', 'money', 'taxRefund', 'etiquette', 'waste']) {
      expect(items.some((i) => i.id === id), id).toBe(true)
    }
  })
  it('states no prices (F7.3)', () => {
    expect(items.some((i) => /₩|\bwon\b|\$|원\b/i.test(`${i.en.body} ${i.ko.body}`))).toBe(false)
  })
})
