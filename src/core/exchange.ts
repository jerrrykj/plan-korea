// Pure maths for the money exchange page. Rates are written as exchange booths show them:
// KRW for 1 unit of the home currency (for example 1 USD = 1,380 KRW).

/** KRW received for `amount` of home currency at `krwPerUnit`. Invalid input gives 0. */
export function toKrw(amount: number, krwPerUnit: number): number {
  if (!(amount > 0) || !(krwPerUnit > 0)) return 0
  return Math.floor(amount * krwPerUnit)
}

/**
 * The trip stores the rate the other way round (1 KRW = x home, for showing prices at home).
 * Turns it into KRW per unit, rounded to 2 decimals; undefined when there is no usable rate.
 */
export function krwPerUnitFromTripRate(homePerKrw: number | undefined): number | undefined {
  if (homePerKrw === undefined || !(homePerKrw > 0)) return undefined
  return Math.round((1 / homePerKrw) * 100) / 100
}

/** Extra KRW you get at booth B compared with booth A for the same amount (negative: A is better). */
export function boothDifference(amount: number, rateA: number, rateB: number): number {
  return toKrw(amount, rateB) - toKrw(amount, rateA)
}
