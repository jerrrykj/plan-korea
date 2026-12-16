import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DESTINATIONS } from '../../src/config/destinations'
import { DealListSchema } from '../../src/data/dealSchema'

const raw: unknown = JSON.parse(readFileSync(resolve(__dirname, '../../public/data/deals.json'), 'utf8'))

describe('deals.json (F13.1, F13.3)', () => {
  const deals = DealListSchema.parse(raw)

  it('has deals, each with an https official source and a check date', () => {
    expect(deals.length).toBeGreaterThan(0)
    for (const d of deals) expect(d.sourceUrl.startsWith('https://'), d.id).toBe(true)
  })

  it('uses known destination slugs', () => {
    const slugs = new Set(DESTINATIONS.map((d) => d.slug))
    for (const d of deals) if (d.city !== null) expect(slugs.has(d.city), d.id).toBe(true)
  })

  it('rejects a deal that ends before it starts', () => {
    const bad = [{ ...(raw as object[])[0], validFrom: '2027-01-02', validUntil: '2027-01-01' }]
    expect(DealListSchema.safeParse(bad).success).toBe(false)
  })
})
