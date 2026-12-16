import { describe, expect, it } from 'vitest'
import en from '../../src/i18n/en.json'
import ko from '../../src/i18n/ko.json'
import { existsSync } from 'node:fs'
import { APP_GROUPS, USEFUL_APPS } from '../../src/config/usefulApps'

describe('useful apps', () => {
  it('has unique ids, web links and a known group', () => {
    expect(new Set(USEFUL_APPS.map((a) => a.id)).size).toBe(USEFUL_APPS.length)
    for (const a of USEFUL_APPS) {
      expect(a.url).toMatch(/^https?:\/\//)
      expect(APP_GROUPS).toContain(a.group)
      expect(existsSync(`public/icons/apps/${a.icon}`), a.icon).toBe(true)
    }
  })
  it('describes every app and group in English and Korean', () => {
    for (const dict of [en, ko] as unknown as { apps: { what: Record<string, string>; tip: Record<string, string>; group: Record<string, string> } }[]) {
      for (const a of USEFUL_APPS) {
        expect(dict.apps.what[a.id], a.id).toBeTruthy()
        expect(dict.apps.tip[a.id], a.id).toBeTruthy()
      }
      for (const g of APP_GROUPS) expect(dict.apps.group[g], g).toBeTruthy()
    }
  })
})
