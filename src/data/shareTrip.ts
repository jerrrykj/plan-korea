// Share one trip as a link or QR code (proposal F10.3, 5.4). The trip is packed, compressed with
// lz-string and put in the link (#/share?d=...). Opening the link checks the data with zod before
// anything is saved. Ratings, Plan B history, the checklist and memories stay private: only the trip, its stops and expenses are shared.
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'
import { TripSchema, type Expense, type ItineraryStop, type Trip } from './tripSchema'

export const SHARE_VERSION = 1
/** Links longer than this do not fit well in a QR code (proposal 5.4): offer the file instead. */
export const MAX_QR_URL_LENGTH = 2000
export const SHARE_PATH = '/share'

export type ShareError = 'corrupt' | 'newerVersion' | 'invalidData'
export type ShareResult = { ok: true; trip: Trip } | { ok: false; error: ShareError }

/**
 * The part of a trip that is shared. Long random ids of travelers, stops and expenses are only
 * used inside one trip, so they are renamed t1, s1, e1, ... to keep the link short enough for a QR code.
 * The trip id stays, so the receiver can tell when they already have this trip.
 */
export function shareableTrip(trip: Trip): Trip {
  const travelerIds = new Map(trip.travelers.map((tr, i) => [tr.id, `t${i + 1}`]))
  const stopIds = new Map((trip.stops ?? []).map((st, i) => [st.id, `s${i + 1}`]))
  const traveler = (id: string) => travelerIds.get(id) ?? id
  const shared: Trip = {
    ...trip,
    travelers: trip.travelers.map((tr) => ({ ...tr, id: traveler(tr.id) })),
    ...(trip.stops
      ? {
          stops: trip.stops.map((st) => {
            const { replacedById, ...rest } = st
            const replacement = replacedById ? stopIds.get(replacedById) : undefined
            return { ...rest, id: stopIds.get(st.id)!, ...(replacement ? { replacedById: replacement } : {}) }
          }),
        }
      : {}),
    ...(trip.expenses
      ? {
          expenses: trip.expenses.map((e, i) => ({
            ...e,
            id: `e${i + 1}`,
            payerId: traveler(e.payerId),
            split: e.split.map((sh) => ({ ...sh, travelerId: traveler(sh.travelerId) })),
          })),
        }
      : {}),
  }
  delete shared.ratings
  delete shared.planBEvents
  delete shared.checklist
  delete shared.trends
  delete shared.photos
  delete shared.sync
  return shared
}

// Packed form: stops and expenses as short arrays instead of objects with repeated key names.
// Stop:    [placeId, day, order, status, flags (1 = locked, 2 = meal), replacedBy stop number or 0]
// Expense: [amount, payerId, category, date, [[travelerId, share], ...], placeId or '', note or '']
type PackedStop = [string, number, number, string, number, number]
type PackedExpense = [number, string, string, string, [string, number][], string, string]

const stopNumber = (id: string) => Number(id.slice(1))

function pack(shared: Trip) {
  const { stops, expenses, ...rest } = shared
  return {
    v: SHARE_VERSION,
    trip: rest,
    s: (stops ?? []).map((st): PackedStop => [
      st.placeId, st.day, st.order, st.status, (st.locked ? 1 : 0) + (st.isMeal ? 2 : 0), st.replacedById ? stopNumber(st.replacedById) : 0,
    ]),
    e: (expenses ?? []).map((e): PackedExpense => [
      e.amount, e.payerId, e.category, e.date, e.split.map((sh) => [sh.travelerId, sh.share]), e.placeId ?? '', e.note ?? '',
    ]),
    hasStops: stops !== undefined,
    hasExpenses: expenses !== undefined,
  }
}

/** Rebuilds the trip from the packed form. Shapes are not trusted here: zod checks the result. */
function unpack(raw: { trip: Record<string, unknown>; s: PackedStop[]; e: PackedExpense[]; hasStops?: boolean; hasExpenses?: boolean }): unknown {
  const stops: ItineraryStop[] = raw.s.map(([placeId, day, order, status, flags, replacedBy], i) => ({
    id: `s${i + 1}`, placeId, day, order, status: status as ItineraryStop['status'],
    locked: (flags & 1) === 1, isMeal: (flags & 2) === 2,
    ...(replacedBy ? { replacedById: `s${replacedBy}` } : {}),
  }))
  const expenses: Expense[] = raw.e.map(([amount, payerId, category, date, split, placeId, note], i) => ({
    id: `e${i + 1}`, amount, payerId, category: category as Expense['category'], date,
    split: split.map(([travelerId, share]) => ({ travelerId, share })),
    ...(placeId ? { placeId } : {}),
    ...(note ? { note } : {}),
  }))
  return { ...raw.trip, ...(raw.hasStops ? { stops } : {}), ...(raw.hasExpenses ? { expenses } : {}) }
}

export function encodeTrip(trip: Trip): string {
  return compressToEncodedURIComponent(JSON.stringify(pack(shareableTrip(trip))))
}

export function decodeTrip(code: string): ShareResult {
  let raw: unknown
  try {
    const json = decompressFromEncodedURIComponent(code)
    if (!json) return { ok: false, error: 'corrupt' }
    raw = JSON.parse(json)
  } catch {
    return { ok: false, error: 'corrupt' }
  }
  const version = (raw as { v?: unknown } | null)?.v
  if (typeof version === 'number' && version > SHARE_VERSION) return { ok: false, error: 'newerVersion' }
  if (version !== SHARE_VERSION) return { ok: false, error: 'invalidData' }
  let trip: unknown
  try {
    trip = unpack(raw as Parameters<typeof unpack>[0])
  } catch {
    return { ok: false, error: 'invalidData' }
  }
  const parsed = TripSchema.safeParse(trip)
  return parsed.success ? { ok: true, trip: parsed.data } : { ok: false, error: 'invalidData' }
}

/** Full link for a code, from the page address without its hash, e.g. "https://x.github.io/plan-korea/". */
export function shareUrl(pageUrl: string, code: string): string {
  return `${pageUrl.split('#')[0]}#${SHARE_PATH}?d=${code}`
}

/** A copy of a trip with a new id, used when the receiver keeps their own version too. */
export function copyOfTrip(trip: Trip, newId: string): Trip {
  return { ...trip, id: newId }
}
