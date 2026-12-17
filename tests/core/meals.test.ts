import { describe, expect, it } from 'vitest'
import { insertMeals, type MealContext } from '../../src/core/meals'
import { scheduleDay } from '../../src/core/schedule'
import { HOTEL, placeAt } from './planFixtures'

const sight = (id: string, north: number, minutes = 90) => ({ place: placeAt(id, north, 0, { visitMinutes: minutes }), isMeal: false })
const restaurant = (id: string, north: number, extra = {}) => placeAt(id, north, 0, { category: 'restaurant', ...extra })
const ctx = (restaurants: ReturnType<typeof placeAt>[], extra: Partial<MealContext> = {}): MealContext => ({
  hotel: HOTEL, weekday: 1, restaurants, excludeIds: new Set(), taste: {}, budgetPerPerson: null, ...extra,
})
const make = (place: ReturnType<typeof placeAt>) => ({ place, isMeal: true })
const ids = (items: { place: { id: string } }[]) => items.map((i) => i.place.id)

describe('insertMeals (F4.5)', () => {
  it('leaves an empty day empty', () => {
    expect(insertMeals([], ctx([restaurant('R', 100)]), make)).toEqual([])
  })

  it('adds lunch where the lunch window falls', () => {
    const day = [sight('A', 200), sight('B', 400), sight('C', 600)]
    const result = insertMeals(day, ctx([restaurant('R', 300)]), make)
    expect(ids(result)).toEqual(['A', 'R', 'B', 'C'])
  })

  it('adds dinner only when the day still runs in the evening', () => {
    const short = insertMeals([sight('A', 200)], ctx([restaurant('L', 100), restaurant('D', 300)]), make)
    expect(ids(short)).toEqual(['A', 'L'])
    const long = [sight('A', 200, 120), sight('B', 400, 170), sight('C', 600, 170)]
    expect(insertMeals(long, ctx([restaurant('L', 100), restaurant('D', 300)]), make).filter((i) => i.isMeal)).toHaveLength(2)
  })

  it('keeps a day that already has a meal in the window', () => {
    const day = [sight('A', 200), { place: restaurant('own', 300), isMeal: true }, sight('B', 400)]
    const s = scheduleDay(day, HOTEL, 1)
    expect(s.visits[1]!.start).toBeGreaterThanOrEqual(11 * 60 + 30)
    expect(ids(insertMeals(day, ctx([restaurant('R', 100)]), make))).toEqual(['A', 'own', 'B'])
  })

  it('skips restaurants that are closed, excluded or too far off the route', () => {
    const closed = restaurant('closed', 300, { hours: { 1: [] } })
    const far = restaurant('far', 9000)
    const used = restaurant('used', 300)
    const result = insertMeals([sight('A', 200), sight('B', 400)], ctx([closed, far, used], { excludeIds: new Set(['used']) }), make)
    expect(ids(result)).toEqual(['A', 'B'])
  })

  it('prefers a restaurant within budget', () => {
    const pricey = restaurant('pricey', 300, { pricePerPerson: { min: 50000, max: 80000 } })
    const fine = restaurant('fine', 350, { pricePerPerson: { min: 9000, max: 12000 } })
    const result = insertMeals([sight('A', 200), sight('B', 400)], ctx([pricey, fine], { budgetPerPerson: 20000 }), make)
    expect(ids(result)).toContain('fine')
  })

  it('uses a restaurant with unknown hours only when no checked one fits', () => {
    const unknown = restaurant('unknown', 300, { hours: {} })
    const checked = restaurant('checked', 350)
    const day = [sight('A', 200), sight('B', 400)]
    expect(ids(insertMeals(day, ctx([unknown, checked]), make))).toContain('checked')
    const fallback = insertMeals(day, ctx([unknown]), make)
    expect(ids(fallback)).toContain('unknown')
  })

  it('counts a visit of 3 hours or more in the window as the meal (theme park)', () => {
    const park = sight('park', 300, 240)
    const day = [sight('A', 200, 60), park, sight('B', 400, 60)]
    const s = scheduleDay(day, HOTEL, 1)
    expect(s.visits[1]!.start).toBeLessThanOrEqual(13 * 60 + 30)
    const result = insertMeals(day, ctx([restaurant('R', 350)]), make)
    expect(result.filter((i) => i.isMeal && i.place.id === 'R').length).toBeLessThanOrEqual(1)
    expect(ids(result).slice(0, 3)).toEqual(['A', 'park', 'B'])
  })

  it('counts a food market in the meal window as the meal', () => {
    const market = { place: placeAt('M', 300, 0, { category: 'shopping', nameEn: 'Gwangjang Market', nameKo: '광장시장' }), isMeal: false }
    const day = [sight('A', 200), market, sight('B', 400)]
    const s = scheduleDay(day, HOTEL, 1)
    expect(s.visits[1]!.leave).toBeGreaterThanOrEqual(11 * 60 + 30)
    expect(ids(insertMeals(day, ctx([restaurant('R', 350)]), make))).toEqual(['A', 'M', 'B'])
  })
})

