// Ticket info by place id, loaded once per page load.
import { indexTickets } from '../../core/tickets'
import { loadTickets } from '../../data/ticketSchema'
import { cachedIndexHook } from '../../hooks/cachedIndex'

export const useTickets = cachedIndexHook(() => loadTickets().then(indexTickets))
