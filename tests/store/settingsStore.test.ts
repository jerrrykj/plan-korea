import { beforeEach, describe, expect, it } from 'vitest'
import { SETTINGS_STORAGE_KEY, useSettingsStore } from '../../src/store/settingsStore'

describe('settingsStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useSettingsStore.setState({ mode: null })
  })

  it('starts with no mode chosen', () => {
    expect(useSettingsStore.getState().mode).toBeNull()
  })

  it('saves the chosen mode to localStorage', () => {
    useSettingsStore.getState().setMode('local')
    const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) ?? '{}')
    expect(saved.state.mode).toBe('local')
  })
})
