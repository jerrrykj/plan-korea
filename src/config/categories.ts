// No violet (design system). One color per place category, reused for map markers, list dots and (later) charts (proposal 6.4).
import type { Category } from '../data/vocabulary'

export const CATEGORY_COLORS: Readonly<Record<Category, string>> = {
  restaurant: '#e0365a',
  cafe: '#9c6644',
  dessert: '#d6336c',
  bar: '#151826',
  sight: '#0b8f79',
  shopping: '#e5a100',
  activity: '#2d5be3',
}
