// KRW formatting (pure). Amounts are integer KRW (proposal section 4).

export function formatKrw(amount: number, locale: string): string {
  return `₩${Math.round(amount).toLocaleString(locale)}`
}

/** "₩12,000–18,000", or a single amount when min = max. */
export function formatKrwRange(range: { min: number; max: number }, locale: string): string {
  if (range.min === range.max) return formatKrw(range.min, locale)
  return `${formatKrw(range.min, locale)}–${Math.round(range.max).toLocaleString(locale)}`
}

/**
 * F6.3: a KRW amount in the home currency with the manually entered rate (1 KRW = rate x home).
 * Returns null when there is no rate. Uses the browser's currency formatting, e.g. "$32.50".
 */
export function formatHome(amountKrw: number, rate: number | undefined, currency: string, locale: string): string | null {
  if (rate === undefined || !(rate > 0)) return null
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 2 }).format(amountKrw * rate)
  } catch {
    // Unknown currency code: plain number + code.
    return `${(amountKrw * rate).toFixed(2)} ${currency}`
  }
}
