// Bottom navigation: Home + 4 main features (proposal 6.1).
import type { QuickActionId } from './modeFeatures'

export type TabId = 'home' | 'plan' | 'explore' | 'wallet' | 'memories'

export interface TabConfig {
  id: TabId
  path: string
  /** Decorative outlined Hangul word in page headers (same in both languages, hidden from screen readers). */
  mark: string
}

export const TABS: readonly TabConfig[] = [
  { id: 'home', path: '/', mark: '오늘' },
  { id: 'plan', path: '/plan', mark: '일정' },
  { id: 'explore', path: '/explore', mark: '탐방' },
  { id: 'wallet', path: '/wallet', mark: '지갑' },
  { id: 'memories', path: '/memories', mark: '추억' },
]

/** Phone bar order: Home sits in the middle as a round button (the desktop rail keeps TABS order). */
export const PHONE_TAB_ORDER: readonly TabId[] = ['plan', 'explore', 'home', 'wallet', 'memories']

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
  deals: '/deals',
}

/** The tab a path belongs to (`/plan/visited` → plan); undefined for screens outside the tabs (settings). */
export function tabForPath(pathname: string): TabConfig | undefined {
  const first = pathname.split('/').filter(Boolean)[0] ?? ''
  return TABS.find((t) => t.path === `/${first}`)
}

/** Tab home screens that use the wide two-column layout on desktop (A, chosen 2026-12-16). */
export const WIDE_PATHS: ReadonlySet<string> = new Set(['/', '/plan', '/wallet', '/memories'])
