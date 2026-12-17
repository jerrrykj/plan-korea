import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { VisitGuideListSchema } from '../../src/data/visitGuideSchema'

const raw: unknown = JSON.parse(readFileSync(resolve(__dirname, '../../public/data/visit-guides.json'), 'utf8'))

describe('visit-guides.json', () => {
  it('passes the schema', () => {
    expect(VisitGuideListSchema.safeParse(raw).success).toBe(true)
  })

  it('lists each place once and has at least one field per guide', () => {
    const list = VisitGuideListSchema.parse(raw)
    const ids = list.flatMap((g) => g.placeIds)
    expect(new Set(ids).size).toBe(ids.length)
    for (const g of list) expect(g.todo ?? g.photo ?? g.wear ?? g.eat).toBeDefined()
  })

  it('rejects a guide without place ids', () => {
    expect(VisitGuideListSchema.safeParse([{ id: 'x', placeIds: [] }]).success).toBe(false)
  })
})
