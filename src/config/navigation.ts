// Bottom navigation: Home + 4 main features (proposal 6.1).
import type { QuickActionId } from './modeFeatures'

export type TabId = 'home' | 'plan' | 'explore' | 'wallet' | 'memories'

export interface TabConfig {
  id: TabId
  path: string
}

export const TABS: readonly TabConfig[] = [
  { id: 'home', path: '/' },
  { id: 'plan', path: '/plan' },
  { id: 'explore', path: '/explore' },
  { id: 'wallet', path: '/wallet' },
  { id: 'memories', path: '/memories' },
]

export const SETTINGS_PATH = '/settings'

/** Where a Home quick action leads. Actions without a screen yet are not listed (shown as plain tiles). */
export const QUICK_ACTION_PATH: Readonly<Partial<Record<QuickActionId, string>>> = {
  nearbyFood: '/explore',
  addExpense: '/wallet?add=1',
  checklist: '/plan/checklist',
  phrases: '/phrases',
  taxiCard: '/taxi',
  emergency: '/emergency',
  addPhotos: '/memories',
  arrivalGuide: '/guide',
  exchange: '/exchange',
}
