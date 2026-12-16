// Place tips shared between friends as a link or QR code (#/tips?d=...), the same way trips are
// shared (lz-string in the link, zod check before anything is saved). Only the sender's name and
// their tips travel; no server is involved.
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'
import { z } from 'zod'

export const TIPS_SHARE_VERSION = 1
export const TIPS_PATH = '/tips'
export const TIP_TEXT_MAX = 300
export const TIP_NAME_MAX = 30

export const TipSchema = z.object({
  placeId: z.string().min(1).max(40),
  /** 0 = no stars given. */
  stars: z.number().int().min(0).max(5),
  text: z.string().trim().min(1).max(TIP_TEXT_MAX),
  /** YYYY-MM-DD of the last change. */
  date: z.iso.date(),
})
export type Tip = z.infer<typeof TipSchema>

const SharedTipsSchema = z.object({
  from: z.string().trim().min(1).max(TIP_NAME_MAX),
  tips: z.array(TipSchema).min(1).max(200),
})
export type SharedTips = z.infer<typeof SharedTipsSchema>

export type TipsShareError = 'corrupt' | 'newerVersion' | 'invalidData'
export type TipsShareResult = { ok: true; shared: SharedTips } | { ok: false; error: TipsShareError }

// Packed: { v, f: from, t: [[placeId, stars, text, date], ...] } (short keys keep the QR small).
type PackedTip = [string, number, string, string]

export function encodeTips(from: string, tips: readonly Tip[]): string {
  const packed = { v: TIPS_SHARE_VERSION, f: from.trim(), t: tips.map((tip): PackedTip => [tip.placeId, tip.stars, tip.text, tip.date]) }
  return compressToEncodedURIComponent(JSON.stringify(packed))
}

export function decodeTips(code: string): TipsShareResult {
  let raw: { v?: unknown; f?: unknown; t?: unknown }
  try {
    const json = decompressFromEncodedURIComponent(code)
    if (!json) return { ok: false, error: 'corrupt' }
    raw = JSON.parse(json)
  } catch {
    return { ok: false, error: 'corrupt' }
  }
  if (typeof raw?.v === 'number' && raw.v > TIPS_SHARE_VERSION) return { ok: false, error: 'newerVersion' }
  if (raw?.v !== TIPS_SHARE_VERSION || !Array.isArray(raw.t)) return { ok: false, error: 'invalidData' }
  const tips = (raw.t as unknown[]).map((row) => {
    const [placeId, stars, text, date] = Array.isArray(row) ? row : []
    return { placeId, stars, text, date }
  })
  const parsed = SharedTipsSchema.safeParse({ from: raw.f, tips })
  return parsed.success ? { ok: true, shared: parsed.data } : { ok: false, error: 'invalidData' }
}

export function tipsUrl(pageUrl: string, code: string): string {
  return `${pageUrl.split('#')[0]}#${TIPS_PATH}?d=${code}`
}
