// Photo import (F12.4, F12.6): read EXIF GPS and camera time, resize to 1080 px JPEG, store the bytes,
// and return metadata matched to a trip place. Files the browser cannot decode (e.g. some HEIC) are skipped.
import exifr from 'exifr'
import { assignPhoto, fitWithin } from '../../core/photos'
import type { LatLng } from '../../core/geo'
import type { ItineraryStop, PhotoMeta } from '../../data/tripSchema'
import { savePhotoBlob } from './photoStorage'

const JPEG_QUALITY = 0.8
const pad = (n: number) => String(n).padStart(2, '0')

/** EXIF times are camera clock times; exifr returns them as local Date values, so read local parts. */
function cameraTime(date: unknown): string | undefined {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return undefined
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

async function readClues(file: File): Promise<{ lat?: number; lng?: number; takenAt?: string }> {
  const clues: { lat?: number; lng?: number; takenAt?: string } = {}
  try {
    const gps = await exifr.gps(file)
    if (gps && Number.isFinite(gps.latitude) && Number.isFinite(gps.longitude)) {
      clues.lat = gps.latitude
      clues.lng = gps.longitude
    }
  } catch {
    // No GPS: the photo goes to the Unassigned tray.
  }
  try {
    const exif = (await exifr.parse(file, ['DateTimeOriginal', 'CreateDate'])) as { DateTimeOriginal?: unknown; CreateDate?: unknown } | undefined
    const takenAt = cameraTime(exif?.DateTimeOriginal ?? exif?.CreateDate)
    if (takenAt) clues.takenAt = takenAt
  } catch {
    // No time: the day is chosen by hand.
  }
  return clues
}

async function resize(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const size = fitWithin(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = size.width
  canvas.height = size.height
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, size.width, size.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY))
  if (!blob) throw new Error('Could not encode the photo')
  return { blob, ...size }
}

export interface ImportContext {
  stops: readonly ItineraryStop[]
  placeLocations: ReadonlyMap<string, LatLng>
  startDate: string
  totalDays: number
  newId: () => string
  now: () => Date
}

export async function importPhotos(files: readonly File[], ctx: ImportContext): Promise<{ photos: PhotoMeta[]; failed: number }> {
  const photos: PhotoMeta[] = []
  let failed = 0
  for (const file of files) {
    try {
      const [clues, image] = await Promise.all([readClues(file), resize(file)])
      const id = ctx.newId()
      await savePhotoBlob(id, image.blob)
      photos.push({
        id,
        ...assignPhoto(clues, ctx.stops, ctx.placeLocations, ctx.startDate, ctx.totalDays),
        ...clues,
        width: image.width,
        height: image.height,
        bytes: image.blob.size,
        favorite: false,
        addedAt: ctx.now().toISOString(),
      })
    } catch (error) {
      console.error(error)
      failed += 1
    }
  }
  return { photos, failed }
}
