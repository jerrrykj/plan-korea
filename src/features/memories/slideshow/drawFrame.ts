// Draws one frame of the memories slideshow on a canvas: the photo or clip filling the frame with a
// slow zoom, and the place name in the middle. Used by the player and by the video export alike.
import { coverCrop } from '../../../core/slideshow'

export const FRAME = { width: 720, height: 1280 } as const
const FONT = 'Pretendard, "Apple SD Gothic Neo", system-ui, sans-serif'
const FADE = 0.12

export interface FrameText {
  title: string
  subtitle?: string
}

export interface FrameMedia {
  source: CanvasImageSource
  width: number
  height: number
}

/** Splits text into lines that fit `maxWidth` (by words; Korean without spaces breaks by character). */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.includes(' ') ? text.split(' ') : [...text]
  const joiner = text.includes(' ') ? ' ' : ''
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line}${joiner}${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else line = next
  }
  if (line) lines.push(line)
  return lines.slice(0, 3)
}

function drawText(ctx: CanvasRenderingContext2D, text: FrameText, w: number, h: number) {
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `800 64px ${FONT}`
  const lines = wrap(ctx, text.title, w - 120)
  const lineH = 78
  const blockH = lines.length * lineH + (text.subtitle ? 60 : 0)
  const top = h / 2 - blockH / 2

  const band = ctx.createLinearGradient(0, top - 120, 0, top + blockH + 120)
  band.addColorStop(0, 'rgba(0,0,0,0)')
  band.addColorStop(0.5, 'rgba(0,0,0,0.45)')
  band.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = band
  ctx.fillRect(0, top - 120, w, blockH + 240)

  ctx.shadowColor = 'rgba(0,0,0,0.6)'
  ctx.shadowBlur = 16
  ctx.fillStyle = '#ffffff'
  lines.forEach((l, i) => ctx.fillText(l, w / 2, top + lineH / 2 + i * lineH))
  if (text.subtitle) {
    ctx.font = `600 34px ${FONT}`
    ctx.fillStyle = 'rgba(255,255,255,0.88)'
    ctx.fillText(text.subtitle, w / 2, top + lines.length * lineH + 30)
  }
  ctx.shadowBlur = 0
}

/** One frame. `progress` (0..1) drives the slow zoom and the fade in and out. */
export function drawFrame(ctx: CanvasRenderingContext2D, media: FrameMedia | null, text: FrameText, progress: number) {
  const { width: w, height: h } = ctx.canvas
  ctx.globalAlpha = 1
  ctx.fillStyle = '#111827'
  ctx.fillRect(0, 0, w, h)
  const alpha = Math.min(1, progress / FADE, (1 - progress) / FADE)
  ctx.globalAlpha = Math.max(0, alpha)
  if (media) {
    const c = coverCrop(media.width, media.height, w, h, 1 + 0.08 * progress)
    ctx.drawImage(media.source, c.sx, c.sy, c.sw, c.sh, 0, 0, w, h)
  } else {
    const bg = ctx.createLinearGradient(0, 0, w, h)
    bg.addColorStop(0, '#1f5f57')
    bg.addColorStop(1, '#0f172a')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
  }
  drawText(ctx, text, w, h)
  ctx.globalAlpha = 1
}
