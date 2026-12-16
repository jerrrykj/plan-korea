// One-line explanation for a Plan B candidate (F3.5): "91% similar · 5 min walk · cheaper · open until 22:00".
import type { TFunction } from 'i18next'
import { minutesToTime } from '../../core/hours'
import { formatKrw } from '../../core/money'
import type { PlanBCandidate } from '../../core/recommender'

export function planBExplanation(c: PlanBCandidate, t: TFunction, language: string): string {
  const parts = [
    t('planB.similar', { pct: Math.round(c.similarity * 100) }),
    t('finder.walkMinutes', { minutes: c.walkMinutes }),
  ]
  if (c.price) parts.push(t(`planB.price.${c.price}`))
  parts.push(c.closesAt === null ? t('planB.hoursUnknown') : t('planB.openUntil', { time: minutesToTime(c.closesAt) }))
  if (c.overBudgetBy !== null) {
    parts.push(t('planB.overBudget', { amount: formatKrw(c.overBudgetBy, language === 'ko' ? 'ko-KR' : 'en-US') }))
  }
  return parts.join(' · ')
}
