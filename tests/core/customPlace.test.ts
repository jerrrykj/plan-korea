import { describe, expect, it } from 'vitest'
import { buildCustomPlace, hoursFromCustom, nextUserId, parseCoordinates, type CustomPlaceDraft } from '../../src/core/customPlace'

const draft = (extra: Partial<CustomPlaceDraft> = {}): CustomPlaceDraft => ({
  nameEn: 'Grandma Kimbap',
  nameKo: '할머니김밥',
  category: 'restaurant',
  point: { lat: 37.5563, lng: 126.9236 },
  tags: ['cozy'],
  hours: { open: '09:00', close: '21:00', closedDays: [0] },
  ...extra,
})

describe('parseCoordinates', () => {
  it('reads two numbers in common formats', () => {
    expect(parseCoordinates('37.5563, 126.9236')).toEqual({ lat: 37.5563, lng: 126.9236 })
    expect(parseCoordinates(' 33.4996 126.5312 ')).toEqual({ lat: 33.4996, lng: 126.5312 })
  })
  it('rejects anything else', () => {
    expect(parseCoordinates('')).toBeNull()
    expect(parseCoordinates('Hongdae')).toBeNull()
    expect(parseCoordinates('1, 2, 3')).toBeNull()
  })
})

describe('nextUserId', () => {
  it('counts up from the highest user id', () => {
    expect(nextUserId([])).toBe('US-001')
    expect(nextUserId(['US-001', 'US-007', 'SC-099'])).toBe('US-008')
  })
})

describe('hoursFromCustom', () => {
  it('opens every day except the closed ones; null = unknown', () => {
    const h = hoursFromCustom({ open: '10:00', close: '18:00', closedDays: [1] })
    expect(h['1']).toEqual([])
    expect(h['3']).toEqual([{ open: '10:00', close: '18:00' }])
    expect(hoursFromCustom(null)).toEqual({})
  })
})

describe('buildCustomPlace (F2.3)', () => {
  it('builds a valid user place', () => {
    const r = buildCustomPlace(draft(), ['US-001'])
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.place).toMatchObject({ id: 'US-002', source: 'user', category: 'restaurant', visitMinutes: 60, lat: 37.5563 })
    expect(r.place.hours['0']).toEqual([])
  })

  it('keeps a personal note in both languages', () => {
    const r = buildCustomPlace(draft({ note: '  Ask for the spicy one ' }), [])
    expect(r.ok && [r.place.noteEn, r.place.noteKo]).toEqual(['Ask for the spicy one', 'Ask for the spicy one'])
    const none = buildCustomPlace(draft({ note: ' ' }), [])
    expect(none.ok && 'noteEn' in none.place).toBe(false)
  })

  it('copies one name into the other when only one is given', () => {
    const r = buildCustomPlace(draft({ nameEn: '' }), [])
    expect(r.ok && r.place.nameEn).toBe('할머니김밥')
  })

  it('lists every problem', () => {
    const r = buildCustomPlace(draft({ nameEn: ' ', nameKo: '', point: null, hours: { open: '18:00', close: '09:00', closedDays: [] } }), [])
    expect(r).toEqual({ ok: false, problems: ['name', 'point', 'hours'] })
    expect(buildCustomPlace(draft({ point: { lat: 35.68, lng: 139.76 } }), [])).toEqual({ ok: false, problems: ['outsideKorea'] })
  })
})
