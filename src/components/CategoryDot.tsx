// Small colored dot matching the map marker color of a category.
import { CATEGORY_COLORS } from '../config/categories'
import type { Category } from '../data/vocabulary'

export function CategoryDot({ category }: { category: Category }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-3 w-3 shrink-0 rounded-full"
      style={{ backgroundColor: CATEGORY_COLORS[category] }}
    />
  )
}
