import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DESTINATIONS } from '../../src/config/destinations'
import { HighlightFileSchema, HighlightSchema } from '../../src/data/highlightSchema'

const raw: unknown = JSON.parse(readFileSync(resolve(__dirname, '../../public/data/highlights.json'), 'utf8'))

describe('highlights.json', () => {
  const { entries } = HighlightFileSchema.parse(raw)

  it('takes MICHELIN entries only from guide.michelin.com', () => {
    for (const h of entries.filter((e) => e.michelin !== undefined)) {
      expect(h.sources?.every((s) => s.startsWith('https://guide.michelin.com/')), h.en).toBe(true)
    }
  })

  it('lists each place once and points at places that exist', () => {
    const ids = new Set<string>()
    for (const region of new Set(DESTINATIONS.map((d) => d.region))) {
      const file = JSON.parse(readFileSync(resolve(__dirname, `../../public/data/regions/${region}.json`), 'utf8')) as { places: { id: string }[] }
      for (const p of file.places) ids.add(p.id)
    }
    for (const line of readFileSync(resolve(__dirname, '../../data/places-template.csv'), 'utf8').split('\n')) ids.add(line.split(',')[0] ?? '')
    const all = entries.flatMap((e) => e.placeIds)
    expect(new Set(all).size).toBe(all.length)
    for (const id of all) expect(ids.has(id), id).toBe(true)
  })

  it('rejects a MICHELIN entry without a source and an entry without a label', () => {
    expect(HighlightSchema.safeParse({ placeIds: ['X'], michelin: 1, en: 'a', ko: 'b' }).success).toBe(false)
    expect(HighlightSchema.safeParse({ placeIds: ['X'], en: 'a', ko: 'b' }).success).toBe(false)
  })
})
