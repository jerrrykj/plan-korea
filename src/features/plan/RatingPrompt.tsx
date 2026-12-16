// 1–5 star rating for a visited stop (proposal F5.1). Skippable with "Not now"; tapping again changes it.
import { useTranslation } from 'react-i18next'
import type { Stars } from '../../core/taste'
import { StarIcon } from '../../components/icons'

const STARS: Stars[] = [1, 2, 3, 4, 5]

interface RatingPromptProps {
  value: Stars | undefined
  onRate: (stars: Stars) => void
  onSkip?: () => void
}

export function RatingPrompt({ value, onRate, onSkip }: RatingPromptProps) {
  const { t } = useTranslation()
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <span className="text-sm text-slate-700">{value ? t('rating.yours') : t('rating.ask')}</span>
      <div role="radiogroup" aria-label={t('rating.ask')} className="flex">
        {STARS.map((n) => {
          const filled = value !== undefined && n <= value
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={value === n}
              aria-label={t('rating.stars', { count: n })}
              onClick={() => onRate(n)}
              className={`flex h-10 w-9 items-center justify-center ${filled ? 'text-sun' : 'text-slate-300'}`}
            >
              <StarIcon filled={filled} className="h-7 w-7" />
            </button>
          )
        })}
      </div>
      {!value && onSkip && (
        <button type="button" onClick={onSkip} className="min-h-10 text-sm text-slate-500 underline">
          {t('rating.notNow')}
        </button>
      )}
    </div>
  )
}
