import { describe, expect, it } from 'vitest'
import places from '../../public/data/places.seoul.json'
import { loadPlaces } from '../../src/data/loadPlaces'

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
