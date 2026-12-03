// One color per place category, reused for map markers, list dots and (later) charts (proposal 6.4).
import type { Category } from '../data/vocabulary'

export const CATEGORY_COLORS: Readonly<Record<Category, string>> = {
  restaurant: '#e8590c',
  cafe: '#9c6644',
  dessert: '#d6336c',
  bar: '#7048e8',
  sight: '#2b8a3e',
  shopping: '#f08c00',
  activity: '#1098ad',
}
