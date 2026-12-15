import { describe, expect, it } from 'vitest'
import {
  APP_MODES,
  FEATURES,
  QUICK_ACTION_FEATURE,
  enabledFeatures,
  isAppMode,
  isFeatureEnabled,
  languageForMode,
  quickActionsFor,
  type FeatureId,
} from '../../src/config/modeFeatures'

const VISITOR_ONLY: FeatureId[] = ['arrivalGuide', 'phrasebook', 'taxiCard', 'emergency', 'deals', 'exchange']

describe('modeFeatures', () => {
  it('enables every feature in Visitor mode', () => {
    expect(enabledFeatures('visitor')).toEqual(Object.keys(FEATURES))
  })

  it('hides Visitor-only features in Local mode (proposal section 3)', () => {
    for (const f of VISITOR_ONLY) expect(isFeatureEnabled('local', f), f).toBe(false)
  })

  it('keeps all other features in Local mode, including the M7 checklist', () => {
    const local = enabledFeatures('local')
    expect(local).toContain('checklist')
    expect(local).toHaveLength(Object.keys(FEATURES).length - VISITOR_ONLY.length)
  })

  it('every feature is available in at least one mode', () => {
    for (const rule of Object.values(FEATURES)) expect(rule.modes.length).toBeGreaterThan(0)
  })

  it('returns the quick actions from proposal 6.2 in order', () => {
    expect(quickActionsFor('visitor')).toEqual([
      'taxiCard', 'phrases', 'emergency', 'arrivalGuide', 'exchange', 'checklist',
    ])
    expect(quickActionsFor('local')).toEqual(['nearbyFood', 'addExpense', 'addPhotos', 'checklist'])
  })

  it('never shows a quick action whose feature is off in that mode', () => {
    for (const mode of APP_MODES) {
      for (const action of quickActionsFor(mode)) {
        expect(isFeatureEnabled(mode, QUICK_ACTION_FEATURE[action])).toBe(true)
      }
    }
  })

  it('maps Visitor to English and Local to Korean', () => {
    expect(languageForMode('visitor')).toBe('en')
    expect(languageForMode('local')).toBe('ko')
  })

  it('recognises only valid mode values', () => {
    expect(isAppMode('visitor')).toBe(true)
    expect(isAppMode('local')).toBe(true)
    expect(isAppMode('tourist')).toBe(false)
    expect(isAppMode(undefined)).toBe(false)
  })
})
