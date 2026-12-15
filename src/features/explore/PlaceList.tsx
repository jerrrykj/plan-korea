// Finder results, already filtered and sorted by src/core/filters.ts.
// Shows the first PAGE results and a "Show more" button, so thousands of public places stay fast.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { FinderItem } from '../../core/filters'
import { SECONDARY_BUTTON } from '../../components/formStyles'
import { PlaceCard } from './PlaceCard'

interface PlaceListProps {
  items: FinderItem[]
  partySize: number
  onSelect: (id: string) => void
}

const PAGE = 50

export function PlaceList({ items, partySize, onSelect }: PlaceListProps) {
  const { t } = useTranslation()
  const [limit, setLimit] = useState(PAGE)
  return (
    <>
      <ul className="space-y-2">
        {items.slice(0, limit).map((item) => (
          <li key={item.place.id}>
            <PlaceCard item={item} partySize={partySize} onSelect={onSelect} />
          </li>
        ))}
      </ul>
      {items.length > limit && (
        <button type="button" className={`${SECONDARY_BUTTON} w-full`} onClick={() => setLimit((n) => n + PAGE)}>
          {t('explore.showMore', { count: items.length - limit })}
        </button>
      )}
    </>
  )
}
