// Where today falls relative to a trip: before (countdown), during (Day X of N) or after (proposal F1.3, 6.2).
import { daysBetween } from './dates'

export type TripPhase =
  | { phase: 'before'; daysToGo: number; totalDays: number }
  | { phase: 'during'; day: number; totalDays: number }
  | { phase: 'after'; totalDays: number }

/** Number of calendar days in a trip, counting both the first and last day. */
export function tripLength(startDate: string, endDate: string): number {
  return daysBetween(startDate, endDate) + 1
}

export function tripPhase(trip: { startDate: string; endDate: string }, today: string): TripPhase {
  const totalDays = tripLength(trip.startDate, trip.endDate)
  const fromStart = daysBetween(trip.startDate, today)
  if (fromStart < 0) return { phase: 'before', daysToGo: -fromStart, totalDays }
  if (fromStart < totalDays) return { phase: 'during', day: fromStart + 1, totalDays }
  return { phase: 'after', totalDays }
}
