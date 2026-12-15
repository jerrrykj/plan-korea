// Plays the slideshow on a canvas in real time (title card, then one slide per place). The player
// calls it as is; the video export records the same canvas while it runs.
import { positionAt, totalSeconds, type Slide } from '../../../core/slideshow'
import { drawFrame, type FrameText } from './drawFrame'
import type { LoadedMedia } from './loadSlideMedia'

export interface ShowInput {
  canvas: HTMLCanvasElement
  slides: readonly Slide[]
  media: ReadonlyMap<string, LoadedMedia>
  titleCard: FrameText
  slideText: (slide: Slide) => FrameText
  onProgress?: (fraction: number) => void
  signal?: AbortSignal
}

/** Resolves when the show ends (or is stopped through the signal). */
export function runShow({ canvas, slides, media, titleCard, slideText, onProgress, signal }: ShowInput): Promise<void> {
  const ctx = canvas.getContext('2d')
  if (!ctx) return Promise.resolve()
  const total = totalSeconds(slides)
  const start = performance.now()
  let current = -2
  return new Promise((resolve) => {
    const tick = () => {
      if (signal?.aborted) return finish()
      const t = (performance.now() - start) / 1000
      const pos = positionAt(slides, t)
      if (pos.index !== current) {
        // Pause the clip that ended; start the next one from the beginning.
        const prev = slides[current]
        const prevMedia = prev ? media.get(prev.mediaId) : undefined
        if (prevMedia?.kind === 'video') prevMedia.source.pause()
        current = pos.index
        const next = slides[current]
        const nextMedia = next ? media.get(next.mediaId) : undefined
        if (pos.index >= 0 && nextMedia?.kind === 'video') {
          nextMedia.source.currentTime = 0
          void nextMedia.source.play().catch(() => undefined)
        }
      }
      if (pos.index < 0) drawFrame(ctx, null, titleCard, pos.progress)
      else {
        const slide = slides[pos.index]!
        const m = media.get(slide.mediaId)
        drawFrame(ctx, m ? { source: m.source, width: m.width, height: m.height } : null, slideText(slide), pos.progress)
      }
      onProgress?.(Math.min(1, t / total))
      if (pos.done) return finish()
      requestAnimationFrame(tick)
    }
    const finish = () => {
      for (const m of media.values()) if (m.kind === 'video') m.source.pause()
      resolve()
    }
    requestAnimationFrame(tick)
  })
}
