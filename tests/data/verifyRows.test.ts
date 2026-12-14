// Helpers of the local checking tool (npm run data:verify).
import { describe, expect, it } from 'vitest'
import { applyEdit, checkingOrder, missingFields, parseLatLng, priorityOf, searchQuery } from '../../src/data/verifyRows'

const row = (over: Record<string, string>) => ({ id: 'X-001', nameKo: '', nameEn: 'Place', category: 'sight', area: 'Hongdae', lat: '37.5', lng: '126.9', ...over })

describe('checking order', () => {
  const sample = new Set(['SC-001'])
  const rows = [
    row({ id: 'EXAMPLE-001' }), row({ id: 'YN-001' }), row({ id: 'SS-004', lat: '', lng: '' }), row({ id: 'SC-001' }), row({ id: 'YN-002' }),
  ]

  it('puts sample trip places first, then places without coordinates, keeps CSV order inside and drops EXAMPLE rows', () => {
    expect(checkingOrder(rows, sample).map((r) => r.id)).toEqual(['SC-001', 'SS-004', 'YN-001', 'YN-002'])
    expect(priorityOf(rows[2]!, sample)).toBe('noCoords')
  })
})

describe('missingFields', () => {
  it('asks for prices only where people eat or drink', () => {
    expect(missingFields(row({}))).toEqual(['nameKo', 'addressKo', 'hours', 'naverUrl'])
    expect(missingFields(row({ category: 'cafe', nameKo: '카페', addressKo: '서울', hours: 'Mon-Sun 09:00-18:00', naverUrl: 'https://naver.me/x', priceMin: '5000' }))).toEqual(['priceMax'])
  })
})

describe('form input', () => {
  it('searches by Korean name, else English name and area', () => {
    expect(searchQuery(row({ nameKo: '망원시장' }))).toBe('망원시장')
    expect(searchQuery(row({}))).toBe('Place Hongdae Seoul')
    expect(searchQuery(row({ addressKo: '서울 마포구 연남로 15' }))).toBe('서울 마포구 연남로 15')
  })

  it('reads coordinates pasted from Google Maps', () => {
    expect(parseLatLng('37.55636, 126.92365')).toEqual({ lat: '37.556360', lng: '126.923650' })
    expect(parseLatLng('37.5563 126.9236')).toEqual({ lat: '37.556300', lng: '126.923600' })
    expect(parseLatLng('Hongdae')).toBeNull()
  })

  it('changes only editable columns and trims values', () => {
    const next = applyEdit(row({}), { nameKo: ' 홍대 ', id: 'HACK-1', category: 'bar', noteEn: 'line one\nline two', unknown: 'x', priceMin: 5000 })
    expect(next).toMatchObject({ id: 'X-001', category: 'sight', nameKo: '홍대', noteEn: 'line one line two' })
    expect(next).not.toHaveProperty('unknown')
    expect(next).not.toHaveProperty('priceMin')
  })
})
