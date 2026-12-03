// Arrival Guide logic (proposal F7.1, F7.3). Pure, no React.
import type { GuideItem, GuideStage } from '../data/guideSchema'
import { GUIDE_STAGES } from '../data/guideSchema'
import { daysBetween } from './dates'
import type { TripPhase } from './tripProgress'

/** A source older than this should be checked again. */
export const RECHECK_AFTER_DAYS = 180

/**
 * F7.1: stages to highlight for where the user is in the trip.
 * No trip or before it: getting ready. Day 1: arriving. Middle days: during. Last day: going home.
 */
export function currentStages(phase: TripPhase | null): GuideStage[] {
  if (!phase || phase.phase === 'before') return ['BEFORE_FLIGHT']
  if (phase.phase === 'after') return []
  const stages: GuideStage[] = []
  if (phase.day === 1) stages.push('AIRPORT', 'DAY_1')
  if (phase.day > 1 && phase.day < phase.totalDays) stages.push('DURING')
  if (phase.day === phase.totalDays) stages.push('BEFORE_RETURN')
  return stages
}

/** Items grouped by stage, in trip order; empty stages are left out. */
export function guideByStage(items: readonly GuideItem[]): { stage: GuideStage; items: GuideItem[] }[] {
  return GUIDE_STAGES.map((stage) => ({ stage, items: items.filter((i) => i.stage === stage) })).filter((g) => g.items.length > 0)
}

export type SourceCheck = 'unchecked' | 'stale' | 'ok'

/** F7.3: has someone read the source, and recently? */
export function sourceCheck(item: GuideItem, today: string): SourceCheck {
  if (!item.lastChecked) return 'unchecked'
  return daysBetween(item.lastChecked, today) > RECHECK_AFTER_DAYS ? 'stale' : 'ok'
}
