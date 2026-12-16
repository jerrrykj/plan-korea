// Light / dark theme choice. "auto" follows the clock: light in the day, dark at night.

export type ThemePreference = 'auto' | 'light' | 'dark'
export type Theme = 'light' | 'dark'

export const THEME_PREFERENCES: readonly ThemePreference[] = ['auto', 'light', 'dark']

/** Day runs from DAY_START_HOUR:00 up to (not including) NIGHT_START_HOUR:00 local time. */
export const DAY_START_HOUR = 6
export const NIGHT_START_HOUR = 18

export function isNight(date: Date): boolean {
  const hour = date.getHours()
  return hour < DAY_START_HOUR || hour >= NIGHT_START_HOUR
}

export function resolveTheme(preference: ThemePreference, now: Date): Theme {
  if (preference === 'light' || preference === 'dark') return preference
  return isNight(now) ? 'dark' : 'light'
}

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === 'string' && (THEME_PREFERENCES as readonly string[]).includes(value)
}
