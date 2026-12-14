// Shared Recharts settings so every chart in the app looks the same.
import { THEME } from '../../config/theme'

export const AXIS_TICK = { fontSize: 11, fill: THEME.muted }
export const CHART_HEIGHT = 200
export const ACCENT = THEME.accent
export const MUTED = THEME.line

/** "₩80K" / "8만": short numbers for chart axes. */
export function compactNumber(locale: string): (n: number) => string {
  const format = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 })
  return (n) => format.format(n)
}
