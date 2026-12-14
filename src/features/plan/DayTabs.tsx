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
    <div role="tablist" aria-label={t('itinerary.title')} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
      {Array.from({ length: totalDays }, (_, i) => i + 1).map((day) => {
        const active = day === selected
        return (
          <button
            key={day}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(day)}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold ${
              active ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
            }`}
          >
            {t('itinerary.dayTab', { n: day, weekday: t(`days.${dayWeekday(startDate, day)}`) })}
            {day === today && <span className={`ml-1.5 font-medium ${active ? 'text-[#ff9b87]' : 'text-brand-red'}`}>● {t('itinerary.today')}</span>}
          </button>
        )
      })}
    </div>
  )
}
