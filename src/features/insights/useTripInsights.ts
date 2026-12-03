// Everything the Insights cards show (proposal M9), computed once per trip change with src/core/insights.
import { useMemo } from 'react'
import {
  insightSentences, planBStats, spendingByCategory, spendingByDay, spendingByTraveler, travelByDay,
} from '../../core/insights'
import { tripLength } from '../../core/tripProgress'
import type { Place } from '../../data/placeSchema'
import type { Trip } from '../../data/tripSchema'

export function useTripInsights(trip: Trip, places: readonly Place[]) {
  return useMemo(() => {
    const expenses = trip.expenses ?? []
    const totalDays = tripLength(trip.startDate, trip.endDate)
    const days = spendingByDay(expenses, trip.startDate, totalDays)
    const planB = planBStats(trip.planBEvents ?? [])
    const travel = trip.hotel ? travelByDay(trip.stops ?? [], places, trip.hotel, trip.startDate, totalDays) : []
    return {
      days,
      byCategory: spendingByCategory(expenses),
      byTraveler: spendingByTraveler(expenses, trip.travelers),
      planB,
      travel,
      sentences: insightSentences({
        days,
        groupDailyBudget: trip.dailyBudgetPerPerson * trip.travelers.length,
        travelers: trip.travelers,
        expenses,
        planB,
        travel,
      }),
    }
  }, [trip, places])
}

export type TripInsights = ReturnType<typeof useTripInsights>
