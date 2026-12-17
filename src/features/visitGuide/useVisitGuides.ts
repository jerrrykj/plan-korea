// Suggested visit guides by place id, loaded once per page load.
import { indexTickets } from '../../core/tickets'
import { loadVisitGuides } from '../../data/visitGuideSchema'
import { cachedIndexHook } from '../../hooks/cachedIndex'

// indexTickets only needs `placeIds`, so it indexes guides the same way.
export const useVisitGuides = cachedIndexHook(() => loadVisitGuides().then(indexTickets))
