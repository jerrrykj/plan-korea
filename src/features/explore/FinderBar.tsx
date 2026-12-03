// Top of the Restaurant Finder: party size stepper and max price per person slider (F2.7).
import { useTranslation } from 'react-i18next'
import { PRICE_SLIDER } from '../../config/finder'
import { MAX_PARTY, MIN_PARTY, clampPartySize } from '../../core/filters'
import { formatKrw } from '../../core/money'

interface FinderBarProps {
  partySize: number
  maxPrice: number | null
  onPartySize: (n: number) => void
  onMaxPrice: (price: number | null) => void
}

const STEP_BUTTON =
  'flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-xl text-slate-700 disabled:opacity-30'

export function FinderBar({ partySize, maxPrice, onPartySize, onMaxPrice }: FinderBarProps) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'ko' ? 'ko-KR' : 'en-US'
  const sliderValue = maxPrice ?? PRICE_SLIDER.max

  return (
    <div className="flex items-center gap-3">
      <div className="flex shrink-0 items-center gap-1" role="group" aria-label={t('finder.partySize')}>
        <button
          type="button"
          className={STEP_BUTTON}
          onClick={() => onPartySize(clampPartySize(partySize - 1))}
          disabled={partySize <= MIN_PARTY}
          aria-label={t('finder.fewerPeople')}
        >
          −
        </button>
        <span className="w-[4.5rem] whitespace-nowrap text-center text-sm font-semibold text-slate-900" aria-live="polite">
          {t('finder.people', { count: partySize })}
        </span>
        <button
          type="button"
          className={STEP_BUTTON}
          onClick={() => onPartySize(clampPartySize(partySize + 1))}
          disabled={partySize >= MAX_PARTY}
          aria-label={t('finder.morePeople')}
        >
          +
        </button>
      </div>

      <label className="min-w-0 flex-1">
        <span className="block truncate text-xs font-medium text-slate-600">
          {maxPrice === null ? t('finder.anyPrice') : t('finder.upTo', { price: formatKrw(maxPrice, locale) })}
        </span>
        <input
          type="range"
          min={PRICE_SLIDER.min}
          max={PRICE_SLIDER.max}
          step={PRICE_SLIDER.step}
          value={sliderValue}
          onChange={(e) => {
            const v = Number(e.target.value)
            onMaxPrice(v >= PRICE_SLIDER.max ? null : v)
          }}
          aria-label={t('finder.maxPrice')}
          className="h-8 w-full accent-accent"
        />
      </label>
    </div>
  )
}
