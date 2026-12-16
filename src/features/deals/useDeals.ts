// Deals list (public/data/deals.json), loaded once per page load and shared by Home and the Deals page.
import { useEffect, useState } from 'react'
import { loadDeals, type Deal } from '../../data/dealSchema'

let cache: Promise<Deal[]> | null = null

export function useDeals(): { deals: Deal[]; error: boolean } {
  const [state, setState] = useState<{ deals: Deal[]; error: boolean }>({ deals: [], error: false })
  useEffect(() => {
    let alive = true
    cache ??= loadDeals()
    cache.then(
      (deals) => alive && setState({ deals, error: false }),
      (error: unknown) => {
        console.error(error)
        cache = null
        if (alive) setState({ deals: [], error: true })
      },
    )
    return () => {
      alive = false
    }
  }, [])
  return state
}
