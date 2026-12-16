import { describe, expect, it } from 'vitest'
import { DESTINATIONS } from '../../src/config/destinations'
import { dropDuplicates, normalizeName, pickDestination } from '../../src/core/publicData'

const at = (lat: number, lng: number, nameEn: string, nameKo = nameEn) => ({ lat, lng, nameEn, nameKo })

describe('normalizeName', () => {
  it('keeps letters, digits and Hangul only', () => {
    expect(normalizeName('Jinjin (진진)!')).toBe('jinjin진진')
  })
})

describe('dropDuplicates', () => {
  const curated = [at(37.55, 126.92, 'Jinjin', '진진')]

  it('drops a public place with the same name within 50 m', () => {
    const near = at(37.5502, 126.9201, 'Jinjin Restaurant', '진진')
    expect(dropDuplicates([near], curated)).toEqual([])
  })

  it('keeps a same-name place far away and a different place nearby', () => {
    const far = at(37.6, 127.0, 'Jinjin')
    const other = at(37.5501, 126.92, 'Cafe Layered', '카페 레이어드')
    expect(dropDuplicates([far, other], curated)).toEqual([far, other])
  })

  it('drops a big sight with exactly the same name even when its pin is a few hundred metres away', () => {
    const palace = [at(37.5796, 126.977, 'Gyeongbokgung Palace', '경복궁')]
    const copy = at(37.576031, 126.976722, 'Gyeongbokgung Palace', '경복궁') // about 400 m
    const farCopy = at(37.6, 127.0, 'Gyeongbokgung Palace', '경복궁') // several km: kept
    expect(dropDuplicates([copy, farCopy], palace)).toEqual([farCopy])
  })
})

describe('pickDestination', () => {
  const names = { seoul: ['Seoul', '서울'], busan: ['Busan', '부산'], jeju: ['Jeju', '제주'] }

  it('matches the trip city in English or Korean', () => {
    expect(pickDestination({ city: 'Busan trip' }, DESTINATIONS, names)).toBe('busan')
    expect(pickDestination({ city: '제주도' }, DESTINATIONS, names)).toBe('jeju')
  })

  it('falls back to the destination nearest the hotel, within 60 km', () => {
    expect(pickDestination({ city: 'Korea', hotel: { lat: 35.16, lng: 129.16 } }, DESTINATIONS, names)).toBe('busan')
    expect(pickDestination({ city: 'Korea', hotel: { lat: 36.35, lng: 127.38 } }, DESTINATIONS, names)).toBeNull() // Daejeon
  })

  it('returns null without a trip or a match', () => {
    expect(pickDestination(null, DESTINATIONS, names)).toBeNull()
    expect(pickDestination({ city: 'Somewhere' }, DESTINATIONS, names)).toBeNull()
  })
})
