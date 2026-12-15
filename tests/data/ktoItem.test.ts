import { describe, expect, it } from 'vitest'
import { ktoItemToPlace, splitTitle } from '../../src/data/ktoItem'
import { PlaceSchema } from '../../src/data/placeSchema'

const item = { contentid: '264316', contenttypeid: '76', title: 'Gyeongbokgung Palace (경복궁)', mapx: '126.9769930325', mapy: '37.5788222356' }

describe('splitTitle', () => {
  it('splits English (Korean) and English / Korean', () => {
    expect(splitTitle('Gyeongbokgung Palace (경복궁)')).toEqual({ nameEn: 'Gyeongbokgung Palace', nameKo: '경복궁' })
    expect(splitTitle('Tosokchon / 토속촌')).toEqual({ nameEn: 'Tosokchon', nameKo: '토속촌' })
  })

  it('uses the English title for both when there is no Korean part', () => {
    expect(splitTitle('N Seoul Tower (Namsan)')).toEqual({ nameEn: 'N Seoul Tower (Namsan)', nameKo: 'N Seoul Tower (Namsan)' })
  })
})

describe('ktoItemToPlace', () => {
  it('builds a valid public place', () => {
    const place = ktoItemToPlace(item)
    expect(place).toMatchObject({ id: 'KT-264316', source: 'public', category: 'sight', nameKo: '경복궁', lat: 37.578822, lng: 126.976993 })
    expect(PlaceSchema.safeParse(place).success).toBe(true)
  })

  it('maps food sub-categories to cuisine or cafe', () => {
    expect(ktoItemToPlace({ ...item, contenttypeid: '82', cat3: 'A05020100' })).toMatchObject({ category: 'restaurant', cuisine: 'korean' })
    expect(ktoItemToPlace({ ...item, contenttypeid: '82', cat3: 'A05020900' })).toMatchObject({ category: 'cafe', cuisine: 'cafe' })
    expect(ktoItemToPlace({ ...item, contenttypeid: '82' })).not.toHaveProperty('cuisine')
  })

  it('skips unused types and records without usable coordinates', () => {
    expect(ktoItemToPlace({ ...item, contenttypeid: '80' })).toBeNull()
    expect(ktoItemToPlace({ ...item, mapx: '0', mapy: '0' })).toBeNull()
    expect(ktoItemToPlace({ ...item, mapy: undefined })).toBeNull()
  })
})
