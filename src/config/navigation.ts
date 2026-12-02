// Bottom navigation: Home + 4 main features (proposal 6.1).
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
