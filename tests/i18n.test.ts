// Sample test: every i18n key must exist in BOTH en.json and ko.json (proposal 7.4).
import { describe, expect, it } from 'vitest'
import en from '../src/i18n/en.json'
import ko from '../src/i18n/ko.json'

/** Flattens nested JSON into dot-separated keys, e.g. { app: { name } } -> ["app.name"]. */
function flattenKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key
    return value !== null && typeof value === 'object'
      ? flattenKeys(value as Record<string, unknown>, path)
      : [path]
  })
}

describe('i18n string files', () => {
  it('have the same keys in English and Korean', () => {
    expect(flattenKeys(ko).sort()).toEqual(flattenKeys(en).sort())
  })

  it('have no empty strings', () => {
    for (const file of [en, ko]) {
      for (const key of flattenKeys(file)) {
        const value = key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], file)
        expect(value, key).not.toBe('')
      }
    }
  })
})
