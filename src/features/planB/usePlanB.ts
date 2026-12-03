// Plan B session state for the selected place (proposal 4.3 "Plan B session"):
// IDLE -> REASON_SELECTED -> CANDIDATES_SHOWN. The state belongs to one place id, so
// selecting another place starts a fresh session without any effect hook.
import { useMemo, useState } from 'react'
import { DEFAULT_LIMIT, recommendPlanB, type PlanBReason, type PlanBResult } from '../../core/recommender'
import type { TasteWeights } from '../../core/taste'
import type { Place } from '../../data/placeSchema'

const MORE_LIMIT = 6
const NONE: readonly string[] = []
const NO_TASTE: TasteWeights = {}

interface Session {
  /** Place id or stop id this session belongs to. */
  placeId: string
  open: boolean
  reason: PlanBReason | null
  limit: number
}

export interface PlanBState {
  open: boolean
  reason: PlanBReason | null
  result: PlanBResult | null
  canShowMore: boolean
  toggle: () => void
  choose: (reason: PlanBReason) => void
  showMore: () => void
}

interface PlanBInput {
  place: Place | undefined
  /** Session key; defaults to the place id (a stop id in the itinerary). */
  sessionKey?: string
  /** Places never suggested (e.g. everything already on that day, 8.1). */
  excludeIds?: readonly string[]
  places: readonly Place[]
  weekday: number
  minutes: number
  budgetPerPerson: number | null
  /** Learned taste profile (M5); empty = no preference. */
  taste?: TasteWeights
}

export function usePlanB({ place, sessionKey, excludeIds = NONE, places, weekday, minutes, budgetPerPerson, taste = NO_TASTE }: PlanBInput): PlanBState {
  const [stored, setStored] = useState<Session | null>(null)
  const key = sessionKey ?? place?.id
  const session: Session | null = key !== undefined && stored?.placeId === key ? stored : null

  const reason = session?.reason ?? null
  const limit = session?.limit ?? DEFAULT_LIMIT

  const result = useMemo(() => {
    if (!place || !reason) return null
    return recommendPlanB(
      place,
      places,
      reason,
      // The user is standing at the original place.
      { origin: place, weekday, minutes, budgetPerPerson, taste, excludeIds },
      { limit },
    )
  }, [place, places, reason, limit, weekday, minutes, budgetPerPerson, excludeIds, taste])

  const update = (patch: Partial<Session>) => {
    if (key === undefined) return
    const base: Session = session ?? { placeId: key, open: false, reason: null, limit: DEFAULT_LIMIT }
    setStored({ ...base, ...patch })
  }

  return {
    open: session?.open ?? false,
    reason,
    result,
    canShowMore: result !== null && limit === DEFAULT_LIMIT && result.candidates.length === DEFAULT_LIMIT,
    toggle: () => update({ open: !session?.open, reason: null, limit: DEFAULT_LIMIT }),
    choose: (reason) => update({ open: true, reason, limit: DEFAULT_LIMIT }),
    showMore: () => update({ limit: MORE_LIMIT }),
  }
}
