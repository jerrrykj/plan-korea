// Shared Recharts settings so every chart in the app looks the same.
export const AXIS_TICK = { fontSize: 11, fill: '#64748b' }
export const CHART_HEIGHT = 200
export const ACCENT = '#2f54eb'
export const MUTED = '#adb5bd'

/** "₩80K" / "8만": short numbers for chart axes. */
export function compactNumber(locale: string): (n: number) => string {
  const format = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 })
  return (n) => format.format(n)
}
