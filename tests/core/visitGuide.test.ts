import { describe, expect, it } from 'vitest'
import {
  buildGuideOverride,
  guideDraft,
  nearbyEats,
  resolveGuide,
  stripSuggested,
  tiktokSearchUrl,
  type SuggestedGuide,
} from '../../src/core/visitGuide'
import { placeAt } from './planFixtures'

const suggested: SuggestedGuide = {
  placeIds: ['P1'],
  todo: { en: 'Rent a hanbok', ko: '한복 대여' },
  wear: { en: 'Sneakers', ko: '' },
}

describe('resolveGuide', () => {
  it('shows the suggestion in the UI language, Korean falling back to English', () => {
    const g = resolveGuide(suggested, undefined, 'ko')
    expect(g.fields).toEqual({ todo: '한복 대여', wear: 'Sneakers' })
    expect(g).toMatchObject({ edited: false, suggested: true })
  })

  it("puts the user's text over the suggestion, field by field", () => {
    const g = resolveGuide(suggested, { wear: 'Hanbok', photo: 'Gate walk' }, 'en')
    expect(g.fields).toEqual({ todo: 'Rent a hanbok', wear: 'Hanbok', photo: 'Gate walk' })
    expect(g.edited).toBe(true)
  })

  it('works for a place with no suggestion', () => {
    expect(resolveGuide(undefined, undefined, 'en')).toEqual({ fields: {}, edited: false, suggested: false })
  })
})

describe('editing a guide', () => {
  it('trims the text and drops empty fields; all empty means back to the suggestion', () => {
    expect(buildGuideOverride({ todo: '  Walk  ', photo: ' ', wear: '' })).toEqual({ todo: 'Walk' })
    expect(buildGuideOverride({ todo: '', photo: '  ' })).toBeUndefined()
    expect(buildGuideOverride({ todo: 'x'.repeat(400) })?.todo).toHaveLength(300)
  })

  it('starts the editor from what is shown', () => {
    expect(guideDraft(resolveGuide(suggested, undefined, 'en'))).toEqual({ todo: 'Rent a hanbok', photo: '', wear: 'Sneakers', eat: '' })
  })

  it('does not store fields that equal the suggestion', () => {
    expect(stripSuggested({ todo: 'Rent a hanbok', wear: 'Hanbok' }, suggested, 'en')).toEqual({ wear: 'Hanbok' })
    expect(stripSuggested({ todo: 'Rent a hanbok' }, suggested, 'en')).toBeUndefined()
  })
})

describe('nearbyEats', () => {
  const sight = placeAt('S', 0)
  it('lists places to eat within a short walk, nearest first, with walking minutes', () => {
    const near = placeAt('R1', 150, 0, { category: 'restaurant' })
    const nearer = placeAt('C1', 80, 0, { category: 'cafe' })
    const far = placeAt('R2', 2000, 0, { category: 'restaurant' })
    const shop = placeAt('X', 50, 0, { category: 'shopping' })
    const eats = nearbyEats(sight, [sight, near, nearer, far, shop])
    expect(eats.map((e) => e.place.id)).toEqual(['C1', 'R1'])
    expect(eats[0]?.walkMinutes).toBe(1)
  })

  it('prefers a checked place over a closer public one in the same 200 m band', () => {
    const pub = placeAt('PUB', 60, 0, { category: 'restaurant', source: 'public' })
    const cur = placeAt('CUR', 150, 0, { category: 'restaurant' })
    expect(nearbyEats(sight, [pub, cur]).map((e) => e.place.id)).toEqual(['CUR', 'PUB'])
  })

  it('gives at most three', () => {
    const many = [1, 2, 3, 4, 5].map((i) => placeAt(`R${i}`, i * 30, 0, { category: 'restaurant' }))
    expect(nearbyEats(sight, many)).toHaveLength(3)
  })
})

it('links to a TikTok search by the Korean name only', () => {
  expect(tiktokSearchUrl({ nameKo: '경복궁' })).toBe('https://www.tiktok.com/search?q=%EA%B2%BD%EB%B3%B5%EA%B6%81')
})
