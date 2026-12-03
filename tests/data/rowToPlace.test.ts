import { describe, expect, it } from 'vitest'
import { rowToPlace } from '../../src/data/rowToPlace'

const baseRow: Record<string, string> = {
  id: 'SC-001',
  nameKo: '테스트 식당',
  nameEn: 'Test Restaurant',
  category: 'restaurant',
  cuisine: 'korean',
  area: 'Sinchon',
  lat: '37.5559',
  lng: '126.9368',
  addressKo: '서울 서대문구 예시로 1',
  priceMin: '9000',
  priceMax: '13000',
  maxGroupSize: '6',
  soloFriendly: 'TRUE',
  dietary: 'mild',
  englishMenu: 'false',
  reservable: '',
  hours: 'Mon-Sun 11:00-22:00; Tue closed',
  busyHours: '12;13;19',
  visitMinutes: '',
  tags: 'group-friendly;quiet',
  naverUrl: 'https://naver.me/abc',
  noteEn: '',
  noteKo: '',
  verifiedAt: '2026-11-27',
}

function errorsFor(changes: Record<string, string>): string[] {
  const result = rowToPlace({ ...baseRow, ...changes })
  return result.ok ? [] : result.errors
}

describe('rowToPlace', () => {
  it('converts a full row', () => {
    const result = rowToPlace(baseRow)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const p = result.place
    expect(p.source).toBe('curated')
    expect(p.pricePerPerson).toEqual({ min: 9000, max: 13000 })
    expect(p.priceLevel).toBe(2)
    expect(p.soloFriendly).toBe(true)
    expect(p.englishMenu).toBe(false)
    expect(p.reservable).toBeUndefined() // empty cell = unknown
    expect(p.busyHours).toEqual([12, 13, 19])
    expect(p.visitMinutes).toBe(60) // default for restaurants
    expect(p.hours['2']).toEqual([])
    expect(p.sourceUrl).toBe('https://naver.me/abc')
  })

  it('leaves price out when both price cells are empty', () => {
    const result = rowToPlace({ ...baseRow, priceMin: '', priceMax: '' })
    expect(result.ok && result.place.pricePerPerson).toBeUndefined()
  })

  it('reports coordinates outside Korea', () => {
    expect(errorsFor({ lat: '48.85', lng: '2.35' }).join()).toMatch(/lat/)
  })

  it('reports unknown categories and tags', () => {
    expect(errorsFor({ category: 'club' }).join()).toMatch(/category/)
    expect(errorsFor({ tags: 'photo_spot' }).join()).toMatch(/tags/)
  })

  it('reports bad numbers, booleans and hours with the column name', () => {
    expect(errorsFor({ priceMin: 'cheap' })).toContain('priceMin: "cheap" is not a number')
    expect(errorsFor({ englishMenu: 'maybe' })[0]).toMatch(/^englishMenu:/)
    expect(errorsFor({ hours: 'always' })[0]).toMatch(/^hours:/)
  })

  it('reports priceMin larger than priceMax', () => {
    expect(errorsFor({ priceMin: '20000', priceMax: '10000' }).join()).toMatch(/priceMin/)
  })

  it('reports a missing required name', () => {
    expect(errorsFor({ nameEn: '' }).join()).toMatch(/nameEn/)
  })
})

describe('rowToPlace draft rows (data:build --include-unverified)', () => {
  const draftRow = { id: 'YN-001', nameKo: '', nameEn: 'Tuktuk Noodle Thai', category: 'restaurant', lat: '37.56', lng: '126.92', hours: '', sourceUrl: 'https://example.com/src' }

  it('rejects an empty Korean name or empty hours in a normal row', () => {
    expect(rowToPlace(draftRow).ok).toBe(false)
  })

  it('shows nameEn and "hours unknown" for an unverified draft row', () => {
    const result = rowToPlace(draftRow, { draft: true })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.place.nameKo).toBe('Tuktuk Noodle Thai')
    expect(result.place.hours).toEqual({})
    expect(result.place.sourceUrl).toBe('https://example.com/src')
  })
})
