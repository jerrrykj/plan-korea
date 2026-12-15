// Loads tickets.json once per page load and shares the place-id index between components.
import { useEffect, useState } from 'react'
import { indexTickets } from '../../core/tickets'
import { loadTickets, type Ticket } from '../../data/ticketSchema'

let cache: Promise<Map<string, Ticket>> | null = null
const EMPTY = new Map<string, Ticket>()

export function useTickets(): Map<string, Ticket> {
  const [index, setIndex] = useState(EMPTY)
  useEffect(() => {
    let alive = true
    cache ??= loadTickets().then(indexTickets)
    cache.then(
      (loaded) => alive && setIndex(loaded),
      (error: unknown) => {
        console.error(error)
        cache = null
      },
    )
    return () => {
      alive = false
    }
  }, [])
  return index
}
