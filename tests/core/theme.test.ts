import { describe, expect, it } from 'vitest'
import { isNight, isThemePreference, resolveTheme } from '../../src/core/theme'

const at = (hour: number, minute = 0) => new Date(2026, 11, 16, hour, minute)

describe('theme', () => {
  it('treats 6:00 to 17:59 as day', () => {
    expect(isNight(at(6))).toBe(false)
    expect(isNight(at(12))).toBe(false)
    expect(isNight(at(17, 59))).toBe(false)
  })

  it('treats 18:00 to 5:59 as night', () => {
    expect(isNight(at(18))).toBe(true)
    expect(isNight(at(23, 30))).toBe(true)
    expect(isNight(at(0))).toBe(true)
    expect(isNight(at(5, 59))).toBe(true)
  })

  it('auto follows the clock', () => {
    expect(resolveTheme('auto', at(9))).toBe('light')
    expect(resolveTheme('auto', at(21))).toBe('dark')
  })

  it('a fixed choice ignores the clock', () => {
    expect(resolveTheme('light', at(23))).toBe('light')
    expect(resolveTheme('dark', at(10))).toBe('dark')
  })

  it('recognises valid preferences only', () => {
    expect(isThemePreference('auto')).toBe(true)
    expect(isThemePreference('sepia')).toBe(false)
    expect(isThemePreference(undefined)).toBe(false)
  })
})
