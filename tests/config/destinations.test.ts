import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DESTINATIONS } from '../../src/config/destinations'
import { REGIONS } from '../../src/config/regions'
import en from '../../src/i18n/en.json'
import ko from '../../src/i18n/ko.json'

describe('destinations', () => {
  it('has 10 cities, each with a region, a data file and names in both languages', () => {
    expect(DESTINATIONS).toHaveLength(10)
    for (const d of DESTINATIONS) {
      expect(REGIONS.map((r) => r.slug)).toContain(d.region)
      expect(existsSync(resolve(__dirname, `../../public/data/regions/${d.region}.json`))).toBe(true)
      expect((en.destinations as Record<string, string>)[d.slug]).toBeTruthy()
      expect((ko.destinations as Record<string, string>)[d.slug]).toBeTruthy()
    }
  })
})

describe('portable build', () => {
  it('bundles the region file of every destination', () => {
    const source = readFileSync(resolve(__dirname, '../../src/data/staticData.ts'), 'utf8')
    for (const d of DESTINATIONS) expect(source).toContain(`regions/${d.region}.json'`)
  })
})
