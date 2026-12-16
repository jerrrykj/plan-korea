// Place pack file (proposal F2.13): a city's own places (Tier C, with personal notes) as JSON, to
// share with friends. Same checks as the backup import (F10.2): the whole file is read with zod first.
import { z } from 'zod'
import { BACKUP_APP_ID, type ImportError } from './backup'
import { PlaceSchema, type Place } from './placeSchema'

export const PACK_KIND = 'place-pack'
export const PACK_SCHEMA_VERSION = 1

const PackFileSchema = z.object({
  app: z.literal(BACKUP_APP_ID),
  kind: z.literal(PACK_KIND),
  schemaVersion: z.literal(PACK_SCHEMA_VERSION),
  exportedAt: z.iso.datetime(),
  /** Destination slug, or null for "all cities". */
  city: z.string().nullable(),
  places: z.array(PlaceSchema.refine((p) => p.source === 'user', 'only places added by a user can be in a pack')),
})

export type PlacePack = z.infer<typeof PackFileSchema>

export type PackImportResult = { ok: true; pack: PlacePack } | { ok: false; error: ImportError; details?: string }

export function buildPlacePack(places: readonly Place[], city: string | null, now: Date): PlacePack {
  return { app: BACKUP_APP_ID, kind: PACK_KIND, schemaVersion: PACK_SCHEMA_VERSION, exportedAt: now.toISOString(), city, places: [...places] }
}

/** "plankorea-places-seoul-20261216.json" ("all" when every city is in it). */
export function packFileName(city: string | null, today: string): string {
  return `plankorea-places-${city ?? 'all'}-${today.replace(/-/g, '')}.json`
}

export function parsePlacePack(text: string): PackImportResult {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { ok: false, error: 'notJson' }
  }
  const head = (typeof raw === 'object' && raw !== null ? raw : {}) as { app?: unknown; kind?: unknown; schemaVersion?: unknown }
  if (head.app !== BACKUP_APP_ID || head.kind !== PACK_KIND) return { ok: false, error: 'notPlanKorea' }
  if (typeof head.schemaVersion === 'number' && head.schemaVersion > PACK_SCHEMA_VERSION) return { ok: false, error: 'newerVersion' }

  const result = PackFileSchema.safeParse(raw)
  if (!result.success) {
    const first = result.error.issues[0]
    return { ok: false, error: 'invalidData', details: first ? `${first.path.join('.') || 'file'}: ${first.message}` : undefined }
  }
  return { ok: true, pack: result.data }
}
