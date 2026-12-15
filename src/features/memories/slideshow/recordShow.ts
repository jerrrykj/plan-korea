// Records the slideshow canvas into a video file with the browser's MediaRecorder (no upload,
// no server). It runs in real time, so a 40-second show takes 40 seconds to save.
import { runShow, type ShowInput } from './runShow'

const TYPES = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'] as const

/** First video format this browser can record, or null when recording is not supported. */
export function recordingType(): string | null {
  if (typeof MediaRecorder === 'undefined' || typeof HTMLCanvasElement.prototype.captureStream !== 'function') return null
  return TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? null
}

export async function recordShow(input: ShowInput): Promise<Blob> {
  const type = recordingType()
  if (!type) throw new Error('Video recording is not supported in this browser')
  const stream = input.canvas.captureStream(30)
  const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 5_000_000 })
  const chunks: Blob[] = []
  recorder.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data)
  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve()
  })
  recorder.start(500)
  await runShow(input)
  recorder.stop()
  await stopped
  stream.getTracks().forEach((t) => t.stop())
  return new Blob(chunks, { type: type.split(';')[0] })
}
