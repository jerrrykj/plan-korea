import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DESTINATIONS } from '../../src/config/destinations'
import { TicketListSchema } from '../../src/data/ticketSchema'

const raw: unknown = JSON.parse(readFileSync(resolve(__dirname, '../../public/data/tickets.json'), 'utf8'))

describe('tickets.json', () => {
  const tickets = TicketListSchema.parse(raw)

  it('is valid and every entry names a known destination', () => {
    const slugs = new Set(DESTINATIONS.map((d) => d.slug))
    for (const ticket of tickets) expect(slugs.has(ticket.destination), ticket.id).toBe(true)
  })

  it('has places for every season', () => {
    for (const season of ['spring', 'summer', 'autumn', 'winter'] as const) {
      expect(tickets.some((t) => t.seasons?.includes(season)), season).toBe(true)
    }
  })

  it('points every place id at a place that exists in the data files', () => {
    const ids = new Set<string>()
    const regions = new Set(DESTINATIONS.map((d) => d.region))
    for (const region of regions) {
      const file = JSON.parse(readFileSync(resolve(__dirname, `../../public/data/regions/${region}.json`), 'utf8')) as { places: { id: string }[] }
      for (const p of file.places) ids.add(p.id)
    }
    const csvIds = readFileSync(resolve(__dirname, '../../data/places-template.csv'), 'utf8').split('\n').map((l) => l.split(',')[0] ?? '')
    for (const id of csvIds) ids.add(id)
    for (const ticket of tickets) for (const id of ticket.placeIds) expect(ids.has(id), `${ticket.id}: ${id}`).toBe(true)
  })

  it('rejects a price range with min above max', () => {
    const bad = [{ ...tickets[0], adultKrw: { min: 9000, max: 3000 } }]
    expect(TicketListSchema.safeParse(bad).success).toBe(false)
  })
})
