import { describe, expect, it } from 'vitest'
import { REGIONS } from '../../src/config/regions'
import { dropDuplicates, nearestRegion, normalizeName } from '../../src/core/publicData'

const at = (lat: number, lng: number, nameEn: string, nameKo = nameEn) => ({ lat, lng, nameEn, nameKo })

describe('nearestRegion', () => {
  it('picks Seoul for a Hongdae hotel and Busan for Haeundae', () => {
    expect(nearestRegion({ lat: 37.5563, lng: 126.9236 }, REGIONS)).toBe('seoul')
    expect(nearestRegion({ lat: 35.1587, lng: 129.1604 }, REGIONS)).toBe('busan')
    expect(nearestRegion({ lat: 33.25, lng: 126.56 }, REGIONS)).toBe('jeju')
    // Gwangju and Jeonnam share one file; either city picks it.
    expect(nearestRegion({ lat: 35.15, lng: 126.85 }, REGIONS)).toBe('gwangju-jeonnam')
    expect(nearestRegion({ lat: 34.81, lng: 126.39 }, REGIONS)).toBe('gwangju-jeonnam')
  })

  it('returns null without regions', () => {
    expect(nearestRegion({ lat: 37, lng: 127 }, [])).toBeNull()
  })
})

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
})
