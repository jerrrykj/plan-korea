// No violet (design system). One color per place category, reused for map markers, list dots and (later) charts (proposal 6.4).
import type { Category } from '../data/vocabulary'

export const CATEGORY_COLORS: Readonly<Record<Category, string>> = {
  restaurant: '#d9480f',
  cafe: '#9c6644',
  dessert: '#d6336c',
  bar: '#1f3a5f',
  sight: '#2b8a3e',
  shopping: '#f08c00',
  activity: '#1098ad',
}
