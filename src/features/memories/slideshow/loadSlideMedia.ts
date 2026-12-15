// Loads the photo or clip of every slide from IndexedDB into something the canvas can draw.
import type { Slide } from '../../../core/slideshow'
import { getPhotoBlob } from '../photoStorage'

export type LoadedMedia =
  | { kind: 'photo'; source: ImageBitmap; width: number; height: number }
  | { kind: 'video'; source: HTMLVideoElement; width: number; height: number; url: string }

async function loadVideo(blob: Blob): Promise<LoadedMedia> {
  const url = URL.createObjectURL(blob)
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.src = url
  await new Promise<void>((resolve, reject) => {
    video.onloadeddata = () => resolve()
    video.onerror = () => reject(new Error('Could not load the clip'))
  })
  return { kind: 'video', source: video, width: video.videoWidth || 1, height: video.videoHeight || 1, url }
}

/** Media by id; slides whose file is missing on this device are simply not in the map. */
export async function loadSlideMedia(slides: readonly Slide[]): Promise<Map<string, LoadedMedia>> {
  const out = new Map<string, LoadedMedia>()
  for (const slide of slides) {
    try {
      const blob = await getPhotoBlob(slide.mediaId)
      if (!blob) continue
      if (slide.kind === 'video') out.set(slide.mediaId, await loadVideo(blob))
      else {
        const bitmap = await createImageBitmap(blob)
        out.set(slide.mediaId, { kind: 'photo', source: bitmap, width: bitmap.width, height: bitmap.height })
      }
    } catch (error) {
      console.error(error)
    }
  }
  return out
}

export function releaseSlideMedia(media: Map<string, LoadedMedia>) {
  for (const m of media.values()) {
    if (m.kind === 'photo') m.source.close()
    else {
      m.source.pause()
      URL.revokeObjectURL(m.url)
    }
  }
}
