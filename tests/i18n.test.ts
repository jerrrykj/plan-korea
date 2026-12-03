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

/** Plural forms differ by language (English: _one/_other, Korean: _other only), so compare base keys. */
const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/
const baseKeys = (obj: Record<string, unknown>) =>
  [...new Set(flattenKeys(obj).map((k) => k.replace(PLURAL_SUFFIX, '')))].sort()

describe('i18n string files', () => {
  it('have the same keys in English and Korean', () => {
    expect(baseKeys(ko)).toEqual(baseKeys(en))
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
