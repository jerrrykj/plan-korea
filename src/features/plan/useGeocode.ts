// Finds the hotel's coordinates from its address on a button press (Nominatim, one query at a time,
// at least 1.1 s apart as its usage policy asks). Pure query/parse logic is in src/core/geocode.ts.
import { useCallback, useRef, useState } from 'react'
import { addressQueries, nominatimUrl, parseNominatim, type GeocodeHit } from '../../core/geocode'

export type GeocodeState =
  | { status: 'idle' }
  | { status: 'searching' }
  | { status: 'found'; hit: GeocodeHit }
  | { status: 'notFound' }
  | { status: 'error' }

const GAP_MS = 1100
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function useGeocode(onFound: (hit: GeocodeHit) => void, language: string) {
  const [state, setState] = useState<GeocodeState>({ status: 'idle' })
  const busy = useRef(false)

  const find = useCallback(
    async (address: string, hotelName: string) => {
      if (busy.current) return
      busy.current = true
      setState({ status: 'searching' })
      try {
        const queries = addressQueries(address, hotelName)
        for (const [i, query] of queries.entries()) {
          if (i > 0) await wait(GAP_MS)
          const response = await fetch(nominatimUrl(query, language))
          if (!response.ok) throw new Error(`Nominatim HTTP ${response.status}`)
          const hit = parseNominatim(await response.json())
          if (hit) {
            onFound(hit)
            setState({ status: 'found', hit })
            return
          }
        }
        setState({ status: 'notFound' })
      } catch (error) {
        console.error(error)
        setState({ status: 'error' })
      } finally {
        busy.current = false
      }
    },
    [onFound, language],
  )

  return { state, find }
}
