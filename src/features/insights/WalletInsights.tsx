// Insights shown in the Wallet tab: automatic sentences (F9.5) and spending charts (F9.1).
import type { Place } from '../../data/placeSchema'
import type { Trip } from '../../data/tripSchema'
import { useMoneyText } from '../wallet/useMoneyText'
import { InsightsCard } from './InsightsCard'
import { SpendingCharts } from './SpendingCharts'
import { useTripInsights } from './useTripInsights'

export default function WalletInsights({ trip, places }: { trip: Trip; places: readonly Place[] }) {
  const insights = useTripInsights(trip, places)
  const money = useMoneyText(trip)
  return (
    <>
      <InsightsCard insights={insights.sentences} money={money} />
      <SpendingCharts insights={insights} money={money} />
    </>
  )
}
