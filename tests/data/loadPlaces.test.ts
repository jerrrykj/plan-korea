import { describe, expect, it } from 'vitest'
import places from '../../public/data/places.seoul.json'
import { loadPlaces, loadPublicPlaces } from '../../src/data/loadPlaces'
import type { Place } from '../../src/data/placeSchema'

const fakeFetch = (body: unknown, status = 200) =>
  (async () => new Response(JSON.stringify(body), { status })) as typeof fetch

describe('loadPlaces', () => {
  it('returns validated places', async () => {
    expect(await loadPlaces(fakeFetch(places))).toHaveLength(places.length)
  })

  it('rejects an HTTP error', async () => {
    await expect(loadPlaces(fakeFetch({}, 404))).rejects.toThrow('HTTP 404')
  })

  it('rejects invalid data', async () => {
    await expect(loadPlaces(fakeFetch([{ id: 'bad' }]))).rejects.toThrow()
  })
})

describe('loadPublicPlaces', () => {
  const curated = places as Place[]
  const pub = (id: string, nameEn: string, lat: number, lng: number) => ({
    id, source: 'public', nameEn, nameKo: nameEn, category: 'sight', lat, lng, hours: {}, visitMinutes: 90, tags: [],
  })
  const jsonFetch = (body: unknown) =>
    (async () => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } })) as typeof fetch

  it('returns the public places without duplicates of curated places', async () => {
    const c = curated[0]!
    const file = { region: 'seoul', snapshot: '2026-12-15', places: [pub('KT-1001', 'Far Palace', 37.58, 126.97), pub('KT-1002', c.nameEn, c.lat, c.lng)] }
    const result = await loadPublicPlaces('seoul', curated, jsonFetch(file))
    expect(result).toEqual({ snapshot: '2026-12-15', places: [file.places[0]] })
  })

  it('returns null when the region file is missing or broken', async () => {
    expect(await loadPublicPlaces('busan', curated, fakeFetch({}, 404))).toBeNull()
    expect(await loadPublicPlaces('seoul', curated, jsonFetch({ region: 'seoul' }))).toBeNull()
  })
})
