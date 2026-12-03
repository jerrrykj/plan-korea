// Trend board (proposal M12: F12.1-F12.3, F12.5). Pure, no React. Trends are links only (F12.2).
import type { TrendPlatform, TrendRef, TrendType } from '../data/tripSchema'

const PLATFORM_HOSTS: readonly [TrendPlatform, readonly string[]][] = [
  ['tiktok', ['tiktok.com']],
  ['instagram', ['instagram.com']],
  ['youtube', ['youtube.com', 'youtu.be']],
]

/** Parses a typed link. Only http(s) links are accepted; "www.x.com/..." gets https:// added. */
export function parseTrendUrl(text: string): URL | null {
  const trimmed = text.trim()
  if (trimmed === '') return null
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`)
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.hostname.includes('.') ? url : null
  } catch {
    return null
  }
}

export function detectPlatform(url: URL): TrendPlatform {
  const host = url.hostname.toLowerCase()
  const match = PLATFORM_HOSTS.find(([, hosts]) => hosts.some((h) => host === h || host.endsWith(`.${h}`)))
  return match ? match[0] : 'other'
}

/** "#seoul  cafe, #Cafe" -> ["#seoul", "#cafe"]: lower case, one leading #, no duplicates, at most 20. */
export function parseHashtags(text: string): string[] {
  const tags = text
    .split(/[\s,]+/)
    .map((t) => t.replace(/^#+/, '').toLowerCase())
    .filter((t) => t.length > 0)
    .map((t) => `#${t.slice(0, 59)}`)
  return [...new Set(tags)].slice(0, 20)
}

export interface TrendDraft {
  url: string
  type: TrendType
  note: string
  hashtags: string
}

/** Builds a trend from the form, or returns the error to show ('invalidUrl'). */
export function trendFromDraft(
  draft: TrendDraft,
  placeId: string,
  id: string,
  now: Date,
): { ok: true; value: TrendRef } | { ok: false; error: 'invalidUrl' } {
  const url = parseTrendUrl(draft.url)
  if (!url) return { ok: false, error: 'invalidUrl' }
  const note = draft.note.trim().slice(0, 300)
  return {
    ok: true,
    value: {
      id,
      placeId,
      url: url.href,
      platform: detectPlatform(url),
      type: draft.type,
      ...(note ? { note } : {}),
      hashtags: parseHashtags(draft.hashtags),
      status: 'TO_SHOOT',
      createdAt: now.toISOString(),
    },
  }
}

export function toggleTrendStatus(trends: readonly TrendRef[], id: string): TrendRef[] {
  return trends.map((t) => (t.id === id ? { ...t, status: t.status === 'SHOT' ? 'TO_SHOOT' : 'SHOT' } : t))
}

/** F12.3: trends of a place still to shoot, oldest first. */
export function shotList(trends: readonly TrendRef[], placeId: string): TrendRef[] {
  return trends.filter((t) => t.placeId === placeId && t.status === 'TO_SHOOT').sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

/** Shot-list progress of one place (or all places when placeId is omitted). */
export function trendProgress(trends: readonly TrendRef[], placeId?: string): { shot: number; total: number } {
  const list = placeId === undefined ? trends : trends.filter((t) => t.placeId === placeId)
  return { shot: list.filter((t) => t.status === 'SHOT').length, total: list.length }
}
