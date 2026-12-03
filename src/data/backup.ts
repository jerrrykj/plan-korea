// Export / import of the user's data as a JSON file (proposal F10.2, 5.4, 8.1 "Data").
// Import is all-or-nothing: the whole file is checked with zod before anything is replaced.
import { z } from 'zod'
import { TripSchema, type Trip } from './tripSchema'

export const BACKUP_APP_ID = 'plan-korea'
export const BACKUP_SCHEMA_VERSION = 1

export interface BackupData {
  trips: Record<string, Trip>
  activeTripId: string | null
}

const BackupFileSchema = z
  .object({
    app: z.literal(BACKUP_APP_ID),
    schemaVersion: z.literal(BACKUP_SCHEMA_VERSION),
    exportedAt: z.iso.datetime(),
    data: z.object({
      trips: z.record(z.string(), TripSchema),
      activeTripId: z.string().nullable(),
    }),
  })
  .refine((f) => Object.entries(f.data.trips).every(([key, trip]) => key === trip.id), 'trip keys must match trip ids')
  .refine((f) => f.data.activeTripId === null || f.data.activeTripId in f.data.trips, 'active trip must exist')

/** Readable reasons an import can fail; the UI turns them into sentences. */
export type ImportError = 'notJson' | 'notPlanKorea' | 'newerVersion' | 'invalidData'

export type ImportResult = { ok: true; data: BackupData } | { ok: false; error: ImportError; details?: string }

export function buildBackup(data: BackupData, now: Date) {
  return { app: BACKUP_APP_ID, schemaVersion: BACKUP_SCHEMA_VERSION, exportedAt: now.toISOString(), data }
}

/** "plankorea-export-20261203.json" (proposal 5.4). */
export function backupFileName(today: string): string {
  return `plankorea-export-${today.replace(/-/g, '')}.json`
}

export function parseBackup(text: string): ImportResult {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: 'notJson' }
  }
  if (typeof raw !== 'object' || raw === null || (raw as { app?: unknown }).app !== BACKUP_APP_ID) {
    return { ok: false, error: 'notPlanKorea' }
  }
  const version = (raw as { schemaVersion?: unknown }).schemaVersion
  if (typeof version === 'number' && version > BACKUP_SCHEMA_VERSION) return { ok: false, error: 'newerVersion' }

  const result = BackupFileSchema.safeParse(raw)
  if (!result.success) {
    const first = result.error.issues[0]
    return { ok: false, error: 'invalidData', details: first ? `${first.path.join('.') || 'file'}: ${first.message}` : undefined }
  }
  return { ok: true, data: result.data.data }
}
