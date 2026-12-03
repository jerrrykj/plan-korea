import { describe, expect, it } from 'vitest'
import { detectPlatform, parseHashtags, parseTrendUrl, shotList, toggleTrendStatus, trendFromDraft, trendProgress } from '../../src/core/trends'
import { TrendRefSchema, type TrendRef } from '../../src/data/tripSchema'

const now = new Date('2026-12-03T01:00:00Z')
const draft = { url: 'https://www.tiktok.com/@someone/video/123', type: 'POSE' as const, note: ' Golden hour ', hashtags: '#seoul cafe' }

describe('trend links (F12.1, F12.2)', () => {
  it('accepts only http(s) links, adding https:// when missing', () => {
    expect(parseTrendUrl('youtu.be/abc')?.href).toBe('https://youtu.be/abc')
    expect(parseTrendUrl('javascript:alert(1)')).toBeNull()
    expect(parseTrendUrl('ftp://x.com/a')).toBeNull()
    expect(parseTrendUrl('not a link')).toBeNull()
    expect(parseTrendUrl('')).toBeNull()
  })
  it('detects the platform from the host', () => {
    expect(detectPlatform(new URL('https://vt.tiktok.com/x'))).toBe('tiktok')
    expect(detectPlatform(new URL('https://www.instagram.com/reel/x'))).toBe('instagram')
    expect(detectPlatform(new URL('https://youtube.com/shorts/x'))).toBe('youtube')
    expect(detectPlatform(new URL('https://notyoutube.com/x'))).toBe('other')
  })
  it('cleans hashtags', () => {
    expect(parseHashtags('#Seoul  cafe, ##cafe #seoul')).toEqual(['#seoul', '#cafe'])
    expect(parseHashtags('')).toEqual([])
  })
  it('builds a valid TO_SHOOT trend from the form', () => {
    const result = trendFromDraft(draft, 'P1', 't1', now)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value).toMatchObject({ platform: 'tiktok', note: 'Golden hour', hashtags: ['#seoul', '#cafe'], status: 'TO_SHOOT' })
    expect(TrendRefSchema.safeParse(result.value).success).toBe(true)
    expect(trendFromDraft({ ...draft, url: 'oops' }, 'P1', 't2', now)).toEqual({ ok: false, error: 'invalidUrl' })
  })
})

describe('shot list (F12.3)', () => {
  const trend = (id: string, placeId: string, status: TrendRef['status'], createdAt: string): TrendRef => ({
    id, placeId, url: 'https://x.com/', platform: 'other', type: 'OTHER', hashtags: [], status, createdAt,
  })
  const trends = [trend('b', 'P1', 'TO_SHOOT', '2026-12-02T00:00:00.000Z'), trend('a', 'P1', 'TO_SHOOT', '2026-12-01T00:00:00.000Z'), trend('c', 'P1', 'SHOT', '2026-12-01T00:00:00.000Z'), trend('d', 'P2', 'TO_SHOOT', '2026-12-01T00:00:00.000Z')]
  it('lists what is still to shoot at a place, oldest first', () => {
    expect(shotList(trends, 'P1').map((t) => t.id)).toEqual(['a', 'b'])
  })
  it('toggles the status and counts progress', () => {
    const next = toggleTrendStatus(trends, 'a')
    expect(trendProgress(next, 'P1')).toEqual({ shot: 2, total: 3 })
    expect(trendProgress(next)).toEqual({ shot: 2, total: 4 })
    expect(toggleTrendStatus(next, 'a')[1]!.status).toBe('TO_SHOOT')
  })
})
