// Finder results, already filtered and sorted by src/core/filters.ts.
import type { FinderItem } from '../../core/filters'
import { PlaceCard } from './PlaceCard'

interface PlaceListProps {
  items: FinderItem[]
  partySize: number
  onSelect: (id: string) => void
}

export function PlaceList({ items, partySize, onSelect }: PlaceListProps) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.place.id}>
          <PlaceCard item={item} partySize={partySize} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  )
}
