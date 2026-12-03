import { describe, expect, it } from 'vitest'
import { backupFileName, buildBackup, parseBackup, type BackupData } from '../../src/data/backup'
import type { Trip } from '../../src/data/tripSchema'

const trip: Trip = {
  id: 'trip-1',
  name: 'Seoul',
  city: 'Seoul',
  startDate: '2026-12-10',
  endDate: '2026-12-13',
  travelers: [{ id: 't1', name: 'Minh' }],
  dailyBudgetPerPerson: 50000,
  homeCurrency: 'USD',
  status: 'DRAFT',
  createdAt: '2026-12-03T00:00:00.000Z',
}
const data: BackupData = { trips: { [trip.id]: trip }, activeTripId: trip.id }
const now = new Date('2026-12-03T05:00:00Z')
const fileText = (value: unknown) => JSON.stringify(value)

describe('backup', () => {
  it('names the file plankorea-export-YYYYMMDD.json', () => {
    expect(backupFileName('2026-12-03')).toBe('plankorea-export-20261203.json')
  })

  it('round-trips: export then import gives the same data', () => {
    expect(parseBackup(fileText(buildBackup(data, now)))).toEqual({ ok: true, data })
  })

  it('accepts an export with no trips', () => {
    expect(parseBackup(fileText(buildBackup({ trips: {}, activeTripId: null }, now))).ok).toBe(true)
  })

  it('rejects text that is not JSON', () => {
    expect(parseBackup('hello')).toEqual({ ok: false, error: 'notJson' })
  })

  it('rejects JSON from another app', () => {
    expect(parseBackup(fileText({ some: 'thing' }))).toEqual({ ok: false, error: 'notPlanKorea' })
    expect(parseBackup('[]')).toEqual({ ok: false, error: 'notPlanKorea' })
  })

  it('rejects a file from a newer version (8.1 "Data")', () => {
    const file = { ...buildBackup(data, now), schemaVersion: 2 }
    expect(parseBackup(fileText(file))).toEqual({ ok: false, error: 'newerVersion' })
  })

  it('rejects wrong data and says where the problem is', () => {
    const broken = buildBackup({ trips: { [trip.id]: { ...trip, endDate: 'soon' } }, activeTripId: trip.id }, now)
    const result = parseBackup(fileText(broken))
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.error).toBe('invalidData')
    expect(result.details).toContain('endDate')
  })

  it('rejects an active trip id that does not exist', () => {
    const file = buildBackup({ trips: data.trips, activeTripId: 'missing' }, now)
    expect(parseBackup(fileText(file))).toMatchObject({ ok: false, error: 'invalidData' })
  })
})
