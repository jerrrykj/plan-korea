// Saves stored photos as JPEG files (videos keep their own format) (F12.7 "download the photos of one place or one day").
import { getPhotoBlob } from './photoStorage'

export async function downloadPhotos(ids: readonly string[], baseName: string): Promise<void> {
  for (const [i, id] of ids.entries()) {
    const blob = await getPhotoBlob(id)
    if (!blob) continue
    const url = URL.createObjectURL(blob)
    const ext = extensionFor(blob.type)
    const link = document.createElement('a')
    link.href = url
    link.download = ids.length > 1 ? `${baseName}-${String(i + 1).padStart(2, '0')}.${ext}` : `${baseName}.${ext}`
    document.body.appendChild(link)
    link.click()
    link.remove()
    // Give the browser a moment before the next file and before releasing the URL.
    await new Promise((resolve) => setTimeout(resolve, 250))
    URL.revokeObjectURL(url)
  }
}

/** "plankorea-day-2" / "plankorea-gyeongbokgung": safe file name part. */
export function fileBaseName(label: string): string {
  const slug = label.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return `plankorea-${slug || 'photos'}`
}

/** File extension for a stored blob: jpg for photos, the video's own type otherwise. */
export function extensionFor(type: string): string {
  if (type === 'video/quicktime') return 'mov'
  if (type.startsWith('video/')) return type.slice(6).split(';')[0] || 'mp4'
  return 'jpg'
}
