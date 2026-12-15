import { describe, expect, it } from 'vitest'
import { addressQueries, nominatimUrl, parseNominatim } from '../../src/core/geocode'

describe('addressQueries', () => {
  it('tries the full address, then the street, then the hotel name', () => {
    expect(addressQueries('서울 중구 세종대로 110', 'Lotte Hotel')).toEqual([
      '서울 중구 세종대로 110',
      '서울 중구 세종대로',
      'Lotte Hotel',
    ])
  })

  it('drops notes in brackets and extra spaces', () => {
    expect(addressQueries('  서울 중구 명동길 14 (명동2가)  ')).toEqual(['서울 중구 명동길 14', '서울 중구 명동길'])
  })

  it('handles numbers with a dash and skips empty parts', () => {
    expect(addressQueries('부산 해운대구 우동 1411-1')).toEqual(['부산 해운대구 우동 1411-1', '부산 해운대구 우동'])
    expect(addressQueries('', '  ')).toEqual([])
    expect(addressQueries('', 'Hotel')).toEqual(['Hotel'])
  })
})

describe('nominatimUrl', () => {
  it('limits the search to Korea and one result', () => {
    const url = new URL(nominatimUrl('서울 중구 세종대로', 'ko'))
    expect(url.searchParams.get('q')).toBe('서울 중구 세종대로')
    expect(url.searchParams.get('countrycodes')).toBe('kr')
    expect(url.searchParams.get('limit')).toBe('1')
    expect(url.searchParams.get('accept-language')).toBe('ko')
  })
})

describe('parseNominatim', () => {
  it('reads the first result', () => {
    expect(parseNominatim([{ lat: '37.56', lon: '126.97', display_name: 'Seoul City Hall' }])).toEqual({
      lat: 37.56,
      lng: 126.97,
      label: 'Seoul City Hall',
    })
  })

  it('returns null for no result or a broken answer', () => {
    expect(parseNominatim([])).toBeNull()
    expect(parseNominatim({ error: 'x' })).toBeNull()
    expect(parseNominatim([{ lat: 'abc', lon: '1' }])).toBeNull()
  })
})
