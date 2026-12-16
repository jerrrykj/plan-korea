import { describe, expect, it } from 'vitest'
import { buildTip, friendTipsFor, mergeFriendTips, removeFriend, removeTip, upsertTip } from '../../src/core/tips'
import { decodeTips, encodeTips, tipsUrl } from '../../src/data/tipShare'

const tip = (placeId: string, text: string, date = '2026-12-16', stars = 4) => ({ placeId, stars, text, date })

describe('buildTip', () => {
  it('trims, clamps stars and stamps the date', () => {
    expect(buildTip('P1', { stars: 7, text: '  Go before 10  ' }, '2026-12-16')).toEqual({ tip: tip('P1', 'Go before 10', '2026-12-16', 5) })
  })
  it('rejects empty and too long text', () => {
    expect(buildTip('P1', { stars: 3, text: '   ' }, '2026-12-16')).toEqual({ problem: 'empty' })
    expect(buildTip('P1', { stars: 3, text: 'x'.repeat(301) }, '2026-12-16')).toEqual({ problem: 'tooLong' })
  })
})

describe('my tips', () => {
  it('keeps one tip per place', () => {
    const list = upsertTip(upsertTip([], tip('P1', 'a')), tip('P1', 'b'))
    expect(list).toEqual([tip('P1', 'b')])
    expect(removeTip(list, 'P1')).toEqual([])
  })
})

describe('friend tips', () => {
  it('adds new tips, replaces newer ones from the same friend, ignores older ones', () => {
    const first = mergeFriendTips([], 'Minji', [tip('P1', 'old', '2026-12-10'), tip('P2', 'x')])
    expect(first).toMatchObject({ added: 2, updated: 0 })
    const second = mergeFriendTips(first.tips, ' minji ', [tip('P1', 'new', '2026-12-16'), tip('P2', 'older', '2026-12-01')])
    expect(second).toMatchObject({ added: 0, updated: 1 })
    expect(friendTipsFor(second.tips, 'P1')[0]).toMatchObject({ text: 'new', from: 'Minji' })
    expect(friendTipsFor(second.tips, 'P2')[0]?.text).toBe('x')
    const other = mergeFriendTips(second.tips, 'Tom', [tip('P1', 'mine', '2026-12-17')])
    expect(friendTipsFor(other.tips, 'P1').map((t) => t.from)).toEqual(['Tom', 'Minji'])
    expect(removeFriend(other.tips, 'MINJI').map((t) => t.from)).toEqual(['Tom'])
  })
})

describe('tip sharing link', () => {
  it('round-trips name and tips, including Korean text', () => {
    const code = encodeTips('Dung', [tip('KT-1', '오전에 가세요, less crowded', '2026-12-16', 0)])
    expect(decodeTips(code)).toEqual({ ok: true, shared: { from: 'Dung', tips: [tip('KT-1', '오전에 가세요, less crowded', '2026-12-16', 0)] } })
    expect(tipsUrl('https://x.io/app/#/explore', code)).toBe(`https://x.io/app/#/tips?d=${code}`)
  })
  it('rejects broken, empty and newer links', () => {
    expect(decodeTips('%%%')).toMatchObject({ ok: false })
    expect(decodeTips(encodeTips('', [tip('P1', 'a')]))).toEqual({ ok: false, error: 'invalidData' })
    expect(decodeTips(encodeTips('A', []))).toEqual({ ok: false, error: 'invalidData' })
    expect(decodeTips(encodeTips('A', [tip('P1', 'a', 'not-a-date')]))).toEqual({ ok: false, error: 'invalidData' })
  })
})
