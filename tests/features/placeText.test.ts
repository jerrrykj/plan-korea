import { describe, expect, it } from 'vitest'
import { placeNames } from '../../src/features/explore/placeText'
import type { Place } from '../../src/data/placeSchema'

const place = (nameEn: string, nameKo: string) => ({ nameEn, nameKo }) as Place

describe('placeNames', () => {
  it('puts the UI language first', () => {
    expect(placeNames(place('Jinjin', '진진'), 'en')).toEqual({ primary: 'Jinjin', secondary: '진진' })
    expect(placeNames(place('Jinjin', '진진'), 'ko')).toEqual({ primary: '진진', secondary: 'Jinjin' })
  })

  it('leaves the second name empty when both are the same', () => {
    expect(placeNames(place('이북만두', '이북만두'), 'en')).toEqual({ primary: '이북만두', secondary: '' })
  })
})
