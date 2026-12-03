// Day 1 … N tabs of the itinerary (proposal 6.2 "Plan: day tabs").
import { useTranslation } from 'react-i18next'
import { dayWeekday } from '../../core/optimizer'

interface DayTabsProps {
  startDate: string
  totalDays: number
  selected: number
  today: number | null
  onSelect: (day: number) => void
}

export function DayTabs({ startDate, totalDays, selected, today, onSelect }: DayTabsProps) {
  const { t } = useTranslation()
  return (
    <div role="tablist" aria-label={t('itinerary.title')} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      {Array.from({ length: totalDays }, (_, i) => i + 1).map((day) => {
        const active = day === selected
        return (
          <button
            key={day}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(day)}
            className={`min-h-11 shrink-0 rounded-xl border px-3 text-sm font-semibold ${
              active ? 'border-accent bg-accent text-white' : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            {t('itinerary.dayTab', { n: day, weekday: t(`days.${dayWeekday(startDate, day)}`) })}
            {day === today && <span className="ml-1 font-normal">· {t('itinerary.today')}</span>}
          </button>
        )
      })}
    </div>
  )
}
