// Every category and tag in the data vocabulary needs a label in both languages.
import { describe, expect, it } from 'vitest'
import en from '../../src/i18n/en.json'
import ko from '../../src/i18n/ko.json'
import { CATEGORIES, CUISINES, DIETARY, TAGS } from '../../src/data/vocabulary'

describe('vocabulary labels', () => {
  it('has a label for every category', () => {
    for (const c of CATEGORIES) {
      expect(en.category[c], c).toBeTruthy()
      expect(ko.category[c], c).toBeTruthy()
    }
  })

  it('has a label for every tag', () => {
    for (const tag of TAGS) {
      expect(en.tags[tag], tag).toBeTruthy()
      expect(ko.tags[tag], tag).toBeTruthy()
    }
  })

  it('has a label for every cuisine and dietary option', () => {
    for (const c of CUISINES) {
      expect(en.cuisine[c], c).toBeTruthy()
      expect(ko.cuisine[c], c).toBeTruthy()
    }
    for (const d of DIETARY) {
      expect(en.dietary[d], d).toBeTruthy()
      expect(ko.dietary[d], d).toBeTruthy()
    }
  })
})
