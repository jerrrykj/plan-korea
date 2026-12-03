// Turning sourced candidates into template rows (scripts/geocode-candidates.ts).
import { describe, expect, it } from 'vitest'
import {
  candidateToRow, cleanAddress, convertSourceHours, geocodeQueries, isNearArea, nextPlaceId, type Candidate,
} from '../../src/data/candidates'

describe('convertSourceHours', () => {
  it.each([
    ['11:00-15:00', 'Mon-Sun 11:00-15:00'],
    ['11:30-20:30 (break 15:00-17:30)', 'Mon-Sun 11:30-15:00/17:30-20:30'],
    ['11:00-22:00 (break 15:00-17:00); weekends 11:00-21:00', 'Mon-Fri 11:00-15:00/17:00-22:00; Sat-Sun 11:00-21:00'],
    ['12:00-21:00; closed Tue', 'Mon-Sun 12:00-21:00; Tue closed'],
    ['Mon-Sat 10:00-22:00', 'Mon-Sat 10:00-22:00'],
    ['Mon-Fri 10:00-17:30; Sat-Sun 11:00-18:30', 'Mon-Fri 10:00-17:30; Sat-Sun 11:00-18:30'],
    ['12:00-16:00, 17:00-21:00', 'Mon-Sun 12:00-16:00/17:00-21:00'],
    ['18:00-00:00', 'Mon-Sun 18:00-00:00'],
    ['24/7', 'Mon-Sun 00:00-24:00'],
  ])('converts "%s"', (source, expected) => {
    expect(convertSourceHours(source)).toBe(expected)
  })

  it.each(['', 'varies', '19:00-01:00 (select days)', 'lunch only', '11:00-15:00; ask staff'])(
    'leaves "%s" empty instead of guessing',
    (source) => expect(convertSourceHours(source)).toBeNull(),
  )
})

describe('geocoding queries', () => {
  it('keeps only the street parts of an address', () => {
    expect(cleanAddress('4F, 265 Donggyo-ro (source spells Donggyeo-ro), Mapo-gu, Seoul')).toBe('265 Donggyo-ro, Mapo-gu, Seoul')
    expect(cleanAddress('1F Seongsu Shopping Center, 28 Achasan-ro 7-gil, Seongdong-gu, Seoul')).toBe('28 Achasan-ro 7-gil, Seongdong-gu, Seoul')
    expect(cleanAddress('41-17 Yeonmu-gil, Seongdong-gu, Seoul (exit 4, Seongsu Station)')).toBe('41-17 Yeonmu-gil, Seongdong-gu, Seoul')
  })

  it('tries the address, then the street without house number', () => {
    expect(geocodeQueries({ addressEn: 'B1, 22-7 Seoul Forest 4-gil, Seongdong-gu, Seoul', nameEn: 'X', area: 'Seongsu' })).toEqual([
      '22-7 Seoul Forest 4-gil, Seongdong-gu, Seoul, South Korea',
      'Seoul Forest 4-gil, Seongdong-gu, Seoul, South Korea',
    ])
  })

  it('uses name and area when there is no address', () => {
    expect(geocodeQueries({ addressEn: '', nameEn: 'Mangwon Market', area: 'Mangwon' })).toEqual(['Mangwon Market, Mangwon, Seoul, South Korea'])
  })

  it('rejects a point far from the area', () => {
    expect(isNearArea('Seongsu', { lat: 37.5446, lng: 127.05 })).toBe(true)
    expect(isNearArea('Seongsu', { lat: 37.5563, lng: 126.9236 })).toBe(false)
    expect(isNearArea('Busan', { lat: 35.1, lng: 129 })).toBe(false)
  })
})

describe('template rows', () => {
  it('gives the next free id per area', () => {
    const used = new Set(['HD-001', 'HD-002', 'SC-001'])
    expect(nextPlaceId('Hongdae', used)).toBe('HD-003')
    expect(nextPlaceId('Hongdae', used)).toBe('HD-004')
    expect(nextPlaceId('Seongsu', used)).toBe('SS-001')
    expect(() => nextPlaceId('Nowhere', used)).toThrow('Nowhere')
  })

  const c: Candidate = {
    candidateId: 'C-002', nameKo: '사루카메', nameEn: 'Sarukame Ramen', category: 'restaurant', cuisine: 'noodles', area: 'Yeonnam',
    addressEn: '15 Yeonnam-ro, Mapo-gu, Seoul', hoursFromSource: '11:30-20:30 (break 15:00-17:30)', note: 'Bib Gourmand', source: 'https://example.com/a',
  }

  it('copies the source and leaves price, group size and verifiedAt empty', () => {
    const row = candidateToRow(c, 'YN-001', { lat: 37.56, lng: 126.92 })
    expect(row).toMatchObject({ id: 'YN-001', lat: '37.560000', sourceUrl: 'https://example.com/a', verifiedAt: '', hours: 'Mon-Sun 11:30-15:00/17:30-20:30' })
    expect(row.priceMin).toBeUndefined()
    expect(row.maxGroupSize).toBeUndefined()
  })

  it('keeps only a web link as sourceUrl', () => {
    expect(candidateToRow({ ...c, source: 'well-known landmark - verify on Naver Map' }, 'YN-001', null).sourceUrl).toBe('')
  })

  it('leaves coordinates empty when none were found', () => {
    expect(candidateToRow(c, 'YN-001', null)).toMatchObject({ lat: '', lng: '' })
  })
})
