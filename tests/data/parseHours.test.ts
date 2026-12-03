import { describe, expect, it } from 'vitest'
import { parseHours } from '../../src/data/parseHours'

const range = (open: string, close: string) => [{ open, close }]

describe('parseHours', () => {
  it('expands Mon-Sun to all 7 days (0 = Sunday)', () => {
    const h = parseHours('Mon-Sun 09:00-16:00')
    expect(Object.keys(h)).toHaveLength(7)
    expect(h['0']).toEqual(range('09:00', '16:00'))
  })

  it('lets a later segment override earlier days', () => {
    const h = parseHours('Mon-Sun 11:00-22:00; Tue closed')
    expect(h['2']).toEqual([])
    expect(h['3']).toEqual(range('11:00', '22:00'))
  })

  it('leaves days that are not mentioned as unknown', () => {
    expect(parseHours('Mon 09:00-18:00')['2']).toBeUndefined()
  })

  it('writes a close after midnight as 24:00+', () => {
    expect(parseHours('Fri 18:00-02:00')['5']).toEqual(range('18:00', '26:00'))
  })

  it('wraps day ranges around the week', () => {
    expect(Object.keys(parseHours('Fri-Mon 10:00-20:00')).sort()).toEqual(['0', '1', '5', '6'])
  })

  it('supports a break time with "/"', () => {
    expect(parseHours('Mon 11:00-15:00/17:00-22:00')['1']).toEqual([
      { open: '11:00', close: '15:00' },
      { open: '17:00', close: '22:00' },
    ])
  })

  it('rejects bad input with a readable message', () => {
    expect(() => parseHours('')).toThrow('hours is empty')
    expect(() => parseHours('Funday 09:00-18:00')).toThrow('unknown day')
    expect(() => parseHours('Mon 9am-6pm')).toThrow('HH:mm')
    expect(() => parseHours('Mon 25:00-26:00')).toThrow('not a valid clock time')
  })
})
