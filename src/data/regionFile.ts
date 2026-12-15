// Public place data for one province (Tier B), written by scripts/fetch-public-data.ts
// to public/data/regions/<region>.json (proposal F2.11, 5.7).
import { z } from 'zod'
import { PlaceListSchema } from './placeSchema.ts'

export const RegionFileSchema = z.object({
  region: z.string().min(1),
  /** Day the data was downloaded; shown on each public place. */
  snapshot: z.iso.date(),
  places: PlaceListSchema,
})

export type RegionFile = z.infer<typeof RegionFileSchema>
