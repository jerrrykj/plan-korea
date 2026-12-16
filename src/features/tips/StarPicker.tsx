// 0-5 stars as big tap targets; tapping the current value clears it.
import { useTranslation } from 'react-i18next'
import { StarIcon } from '../../components/icons'

export function StarPicker({ value, onChange }: { value: number; onChange: (stars: number) => void }) {
  const { t } = useTranslation()
  return (
    <div role="group" aria-label={t('tips.stars')} className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-pressed={n <= value}
          aria-label={t('tips.starN', { count: n })}
          onClick={() => onChange(n === value ? 0 : n)}
          className="flex h-11 w-11 items-center justify-center rounded-full text-sun hover:bg-sun-soft"
        >
          <StarIcon filled={n <= value} className="h-7 w-7" />
        </button>
      ))}
    </div>
  )
}

export function Stars({ count }: { count: number }) {
  if (count <= 0) return null
  return (
    <span className="inline-flex text-sun" role="img" aria-label={`${count}/5`}>
      {Array.from({ length: count }, (_, i) => (
        <StarIcon key={i} filled className="h-4 w-4" />
      ))}
    </span>
  )
}
