// "Insights" (F9.5): short automatic sentences about the trip. Hidden when there is nothing to say.
import { useTranslation } from 'react-i18next'
import { Card } from '../../components/Card'
import type { Insight } from '../../core/insights'

export function InsightsCard({ insights, money }: { insights: readonly Insight[]; money: (n: number) => string }) {
  const { t } = useTranslation()
  if (insights.length === 0) return null

  const text = (i: Insight): string => {
    switch (i.id) {
      case 'overBudgetDay':
        return t('insights.sentences.overBudgetDay', { day: i.day, pct: i.percent, category: t(`wallet.categories.${i.category}`) })
      case 'topCategory':
        return t('insights.sentences.topCategory', { pct: i.percent, category: t(`wallet.categories.${i.category}`) })
      case 'tripBudget':
        return t('insights.sentences.tripBudget', { pct: i.percent })
      case 'topPayer':
        return t('insights.sentences.topPayer', { name: i.name, amount: money(i.amount) })
      case 'planB':
        return t('insights.sentences.planB', { count: i.total, accepted: i.accepted })
      case 'travelSaving':
        return t('insights.sentences.travelSaving', { day: i.day, minutes: i.minutes })
    }
  }

  return (
    <Card className="space-y-2">
      <h2 className="font-semibold text-slate-900">{t('insights.title')}</h2>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
        {insights.map((i) => (
          <li key={i.id}>{text(i)}</li>
        ))}
      </ul>
    </Card>
  )
}
